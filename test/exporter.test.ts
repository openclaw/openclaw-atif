import { mkdtemp, readdir, readFile, stat, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  combineExportErrors,
  convertOpenClawBundles,
  exportOpenClawFamily,
} from "../src/exporter.js";
import { childEvents, rootEvents, writeBundle } from "./helpers.js";

async function fixture(listingOnly = false, relationshipKind = "native-subagent") {
  const root = await mkdtemp(join(tmpdir(), "openclaw-atif-export-"));
  await writeBundle({
    root,
    name: "root",
    sessionId: "root-session",
    sessionKey: "agent:main:main",
    events: rootEvents()
      .filter((item) => !listingOnly || item.type !== "tool.result")
      .map((item, index) => ({ ...item, seq: index + 1 })),
  });
  await writeBundle({
    root,
    name: "child",
    sessionId: "child-session",
    sessionKey: "agent:main:subagent:child",
    events: childEvents(),
  });
  const graph = join(root, "graph.json");
  await writeFile(
    graph,
    JSON.stringify({
      schema: "openclaw-atif-bundle-graph-v1",
      rootKey: "agent:main:main",
      openclawVersion: "2026.8.1",
      nodes: [
        { sessionKey: "agent:main:main", bundleDir: "root" },
        {
          sessionKey: "agent:main:subagent:child",
          bundleDir: "child",
          parentKey: "agent:main:main",
          relationshipKind,
          ...(listingOnly ? {} : { toolCallId: "call-1" }),
        },
      ],
    }),
  );
  return { root, graph, output: join(root, "output") };
}

describe("convertOpenClawBundles", () => {
  it("reports sensitive cleanup failures together with the primary export failure", () => {
    const error = combineExportErrors(new Error("capture failed"), new Error("cleanup failed"));
    expect(error).toBeInstanceOf(AggregateError);
    expect(error?.message).toContain("capture failed");
    expect(error?.message).toContain("cleanup failed");
    expect((error as AggregateError).errors).toHaveLength(2);
  });
  it("cleans failed staging by default", async () => {
    const root = await mkdtemp(join(tmpdir(), "openclaw-atif-cleanup-"));
    vi.stubEnv("TMPDIR", root);
    vi.stubEnv("TEMP", root);
    vi.stubEnv("TMP", root);
    try {
      await expect(
        exportOpenClawFamily({
          executable: join(root, "missing-openclaw-executable"),
          sessionKey: "agent:main:main",
          output: join(root, "unused-output"),
        }),
      ).rejects.toThrow();
      expect(await readdir(root)).toEqual([]);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("writes a complete owner-only atomic export", async () => {
    const value = await fixture();
    const result = await convertOpenClawBundles({
      graph: value.graph,
      bundleRoot: value.root,
      output: value.output,
    });
    expect(result.status).toBe("complete");
    expect((await stat(value.output)).mode & 0o777).toBe(0o700);
    expect((await stat(join(value.output, "trajectory.json"))).mode & 0o777).toBe(0o600);
    expect((await stat(join(value.output, "receipt.json"))).mode & 0o777).toBe(0o600);
    const receipt = JSON.parse(
      await readFile(join(value.output, "receipt.json"), "utf8"),
    ) as Record<string, unknown>;
    expect(receipt.status).toBe("complete");
  });

  it("returns idempotent writes for identical output", async () => {
    const value = await fixture();
    await convertOpenClawBundles({
      graph: value.graph,
      bundleRoot: value.root,
      output: value.output,
    });
    const second = await convertOpenClawBundles({
      graph: value.graph,
      bundleRoot: value.root,
      output: value.output,
    });
    expect(second.writes.every((write) => write.idempotent)).toBe(true);
  });

  it("writes a visible child beside the root trajectory", async () => {
    const value = await fixture(false, "visible-child");
    const result = await convertOpenClawBundles({
      graph: value.graph,
      bundleRoot: value.root,
      output: value.output,
    });
    expect(result.status).toBe("partial");
    const child = result.receipt.nodes.find((node) => node.sessionKey.endsWith(":child"));
    expect(child?.trajectoryFile).toMatch(/^openclaw-[0-9a-f]{32}\.json$/u);
    const fileName = child?.trajectoryFile;
    if (!fileName) throw new Error("Missing sibling trajectory");
    expect(result.receipt.relationships[0]?.trajectoryFile).toBe(fileName);
    expect((await stat(join(value.output, fileName))).mode & 0o777).toBe(0o600);
    const sibling = JSON.parse(await readFile(join(value.output, fileName), "utf8")) as {
      schema_version?: string;
      subagent_trajectories?: unknown;
    };
    expect(sibling.schema_version).toBe("ATIF-v1.8");
    expect(sibling.subagent_trajectories).toBeUndefined();
    expect((await readdir(value.output)).sort()).toEqual(
      ["receipt.json", fileName, "trajectory.json"].sort(),
    );
    const second = await convertOpenClawBundles({
      graph: value.graph,
      bundleRoot: value.root,
      output: value.output,
    });
    expect(second.writes.every((write) => write.idempotent)).toBe(true);
  });

  it("writes partial output with unresolved relationship evidence", async () => {
    const value = await fixture(true);
    const result = await convertOpenClawBundles({
      graph: value.graph,
      bundleRoot: value.root,
      output: value.output,
    });
    expect(result.status).toBe("partial");
    expect(result.receipt.relationships[0]?.referenceStatus).toBe("unresolved");
  });

  it("rejects partial output in strict mode before commit", async () => {
    const value = await fixture(true);
    await expect(
      convertOpenClawBundles({
        graph: value.graph,
        bundleRoot: value.root,
        output: value.output,
        requireComplete: true,
      }),
    ).rejects.toThrow("partial");
    await expect(stat(value.output)).rejects.toThrow();
  });
});
