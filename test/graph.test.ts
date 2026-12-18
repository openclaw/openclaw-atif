import { mkdtemp, realpath, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { loadCapturedFamilyFromGraph, parseBundleGraph } from "../src/capture/graph.js";
import { writeReplayGraph } from "../src/capture/replay.js";
import type { BundleGraphManifest } from "../src/models/family.js";
import { childEvents, event, rootEvents, writeBundle } from "./helpers.js";

describe("bundle graph", () => {
  it("rejects malformed graph fields", () => {
    expect(() => parseBundleGraph(null)).toThrow("schema");
    expect(() => parseBundleGraph({ schema: "wrong" })).toThrow("schema");
    expect(() => parseBundleGraph({ schema: "openclaw-atif-bundle-graph-v1", nodes: [] })).toThrow(
      "identity",
    );
    expect(() =>
      parseBundleGraph({
        schema: "openclaw-atif-bundle-graph-v1",
        rootKey: "root",
        openclawVersion: "test",
        nodes: [{ sessionKey: "root", bundleDir: "bundle", relationshipKind: "bad" }],
      }),
    ).toThrow("relationshipKind");
  });

  it("rejects absolute and escaping bundle paths", async () => {
    const root = await mkdtemp(join(tmpdir(), "openclaw-atif-graph-"));
    const outside = await mkdtemp(join(tmpdir(), "openclaw-atif-outside-"));
    await writeBundle({
      root: outside,
      name: "bundle",
      sessionId: "s",
      sessionKey: "root",
      events: childEvents("s"),
    });
    for (const bundleDir of [join(outside, "bundle"), "../outside"]) {
      const graph = join(root, `graph-${bundleDir.includes("/") ? "path" : "relative"}.json`);
      await writeFile(
        graph,
        JSON.stringify({
          schema: "openclaw-atif-bundle-graph-v1",
          rootKey: "root",
          openclawVersion: "test",
          nodes: [{ sessionKey: "root", bundleDir }],
        }),
      );
      await expect(loadCapturedFamilyFromGraph(graph, root)).rejects.toThrow();
    }
  });

  it.each([".", "..bundle"])("accepts contained bundle path %s", async (bundleDir) => {
    const root = await mkdtemp(join(tmpdir(), "openclaw-atif-graph-"));
    const bundle = await writeBundle({
      root,
      name: bundleDir === "." ? "bundle" : bundleDir,
      sessionId: "session",
      sessionKey: "root",
      events: childEvents("session"),
    });
    const graphPath = join(bundle, "graph.json");
    await writeFile(
      graphPath,
      JSON.stringify({
        schema: "openclaw-atif-bundle-graph-v1",
        rootKey: "root",
        openclawVersion: "test",
        nodes: [{ sessionKey: "root", bundleDir }],
      }),
    );
    expect(
      (await loadCapturedFamilyFromGraph(graphPath, bundleDir === "." ? bundle : root)).nodes.size,
    ).toBe(1);
  });

  it("derives exact spawn evidence and rejects caller-supplied evidence that is not proven", async () => {
    const root = await mkdtemp(join(tmpdir(), "openclaw-atif-graph-"));
    await writeBundle({
      root,
      name: "root",
      sessionId: "root-session",
      sessionKey: "root",
      events: rootEvents("root-session", "child"),
    });
    await writeBundle({
      root,
      name: "child",
      sessionId: "child-session",
      sessionKey: "child",
      events: childEvents("child-session"),
    });
    const graphPath = join(root, "graph.json");
    const graph: BundleGraphManifest = {
      schema: "openclaw-atif-bundle-graph-v1",
      rootKey: "root",
      openclawVersion: "test",
      nodes: [
        { sessionKey: "root", bundleDir: "root" },
        {
          sessionKey: "child",
          bundleDir: "child",
          parentKey: "root",
          relationshipKind: "native-subagent",
        },
      ],
    };
    await writeFile(graphPath, JSON.stringify(graph));
    const family = await loadCapturedFamilyFromGraph(graphPath, root);
    expect(family.relationships[0]?.spawn?.toolCallId).toBe("call-1");

    const childNode = graph.nodes[1];
    if (!childNode) throw new Error("test graph child is missing");
    graph.nodes[1] = { ...childNode, toolCallId: "bogus" };
    await writeFile(graphPath, JSON.stringify(graph));
    await expect(loadCapturedFamilyFromGraph(graphPath, root)).rejects.toThrow("not proven");
  });

  it("keeps ambiguous sibling spawns separate on replay", async ({ onTestFinished }) => {
    const root = await mkdtemp(join(tmpdir(), "openclaw-atif-graph-"));
    onTestFinished(() => rm(root, { recursive: true, force: true }));
    const events = ["a", "b", "a"].flatMap((childSessionKey, index) => {
      const toolCallId = `call-${String(index)}`;
      const source = "transcript" as const;
      const sessionId = "parent";
      return [
        event({
          seq: 2 * index + 1,
          source,
          sessionId,
          type: "tool.call",
          data: { name: "sessions_spawn", toolCallId },
        }),
        event({
          seq: 2 * index + 2,
          source,
          sessionId,
          type: "tool.result",
          data: { message: { toolCallId, details: { childSessionKey, runId: "child-run" } } },
        }),
      ];
    });
    await writeBundle({ root, name: "parent", sessionId: "parent", sessionKey: "parent", events });
    for (const key of ["a", "b"]) {
      await writeBundle({
        root,
        name: key,
        sessionId: key,
        sessionKey: key,
        events: childEvents(key),
      });
    }
    const graph = {
      schema: "openclaw-atif-bundle-graph-v1",
      rootKey: "parent",
      openclawVersion: "test",
      nodes: [
        { sessionKey: "parent", bundleDir: "parent" },
        { sessionKey: "a", bundleDir: "a", parentKey: "parent" },
        { sessionKey: "b", bundleDir: "b", parentKey: "parent" },
      ],
    };
    const path = join(root, "input.json");
    await writeFile(path, JSON.stringify(graph));
    const family = await loadCapturedFamilyFromGraph(path, root);
    expect(family.relationships.map((edge) => edge.spawn?.toolCallId)).toEqual([
      undefined,
      "call-1",
    ]);
    await writeReplayGraph(family, await realpath(root));
    const replay = await loadCapturedFamilyFromGraph(join(root, "graph.json"), root);
    expect(replay.relationships).toEqual(family.relationships);
  });

  it("rejects duplicate nodes, missing parents, wrong roots, and disconnected cycles", async () => {
    const root = await mkdtemp(join(tmpdir(), "openclaw-atif-graph-"));
    await writeBundle({
      root,
      name: "bundle",
      sessionId: "s",
      sessionKey: "root",
      events: childEvents("s"),
    });
    await writeBundle({
      root,
      name: "cycle-a",
      sessionId: "cycle-a",
      sessionKey: "cycle-a",
      events: childEvents("cycle-a"),
    });
    await writeBundle({
      root,
      name: "cycle-b",
      sessionId: "cycle-b",
      sessionKey: "cycle-b",
      events: childEvents("cycle-b"),
    });
    const cases = [
      {
        rootKey: "root",
        nodes: [
          { sessionKey: "root", bundleDir: "bundle" },
          { sessionKey: "root", bundleDir: "bundle" },
        ],
      },
      {
        rootKey: "root",
        nodes: [{ sessionKey: "root", bundleDir: "bundle", parentKey: "missing" }],
      },
      { rootKey: "missing", nodes: [{ sessionKey: "root", bundleDir: "bundle" }] },
      {
        rootKey: "root",
        nodes: [
          { sessionKey: "root", bundleDir: "bundle" },
          { sessionKey: "cycle-a", bundleDir: "cycle-a", parentKey: "cycle-b" },
          { sessionKey: "cycle-b", bundleDir: "cycle-b", parentKey: "cycle-a" },
        ],
      },
    ];
    for (const [index, value] of cases.entries()) {
      const graph = join(root, `graph-${String(index)}.json`);
      await writeFile(
        graph,
        JSON.stringify({
          schema: "openclaw-atif-bundle-graph-v1",
          openclawVersion: "test",
          ...value,
        }),
      );
      await expect(loadCapturedFamilyFromGraph(graph, root)).rejects.toThrow();
    }
  });
});
