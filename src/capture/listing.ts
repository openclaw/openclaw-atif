import { createHash } from "node:crypto";
import {
  type SessionListing,
  type SessionListingRow,
  sessionListingSchema,
} from "../models/bundle-v1.js";
import { compareCodeUnits } from "../ordering.js";
import { stableCompactStringify } from "../stable-json.js";

export function parseSessionListing(value: unknown): SessionListing {
  const listing = sessionListingSchema.parse(value);
  if (listing.hasMore === true) throw new Error("OpenClaw session listing is incomplete");
  return listing;
}

export type ExportableSessionListingRow = SessionListingRow & { sessionId: string };

export function selectRoot(
  listing: SessionListing,
  selection: { sessionKey?: string; sessionId?: string },
): ExportableSessionListingRow {
  if ((selection.sessionKey ? 1 : 0) + (selection.sessionId ? 1 : 0) !== 1) {
    throw new Error("Select exactly one root with sessionKey or sessionId");
  }
  const [match, other] = listing.sessions.filter((row) =>
    selection.sessionKey !== undefined
      ? row.key === selection.sessionKey
      : row.sessionId === selection.sessionId,
  );
  if (other) throw new Error("OpenClaw root session selection is ambiguous");
  if (!match) throw new Error("OpenClaw root session was not found");
  if (typeof match.sessionId !== "string")
    throw new Error("OpenClaw root session has no concrete session ID");
  return match as ExportableSessionListingRow;
}

function fingerprintRow(row: SessionListingRow) {
  return {
    key: row.key,
    sessionId: row.sessionId,
    agentId: row.agentId,
    updatedAt: row.updatedAt,
    lastActivityAt: row.lastActivityAt,
    status: row.status,
    kind: row.kind ?? row.sessionKind,
    parentSessionKey: row.parentSessionKey,
    spawnedBy: row.spawnedBy,
    forkSourceSessionId: row.forkSourceSessionId,
    forkSourceEntryId: row.forkSourceEntryId,
    forkSource: row.forkSource,
    forkedFromParent: row.forkedFromParent,
    archivedAt: row.archivedAt,
    agentHarnessId: row.agentHarnessId,
    acpOwned: row.acpOwned,
    acpRuntime: row.acpRuntime,
    model: row.model,
    modelProvider: row.modelProvider,
  };
}

export function listingFingerprint(rows: readonly SessionListingRow[]): string {
  const canonical = rows
    .map(fingerprintRow)
    .sort((left, right) => compareCodeUnits(left.key, right.key));
  return createHash("sha256").update(stableCompactStringify(canonical)).digest("hex");
}
