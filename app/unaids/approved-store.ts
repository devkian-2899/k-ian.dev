import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { TRACKER_CARDS } from "./painted-days";

const bundledPath = path.join(process.cwd(), "data", "unaids-approved.json");
const runtimePath = path.join(os.tmpdir(), "unaids-approved.json");

function allowedIds(): Set<string> {
  return new Set(TRACKER_CARDS.map((card) => card.id));
}

function readIds(file: string): string[] | null {
  try {
    const parsed = JSON.parse(readFileSync(file, "utf8")) as unknown;
    const allowed = allowedIds();
    if (!Array.isArray(parsed)) return null;
    return parsed.filter((id): id is string => typeof id === "string" && allowed.has(id));
  } catch {
    return null;
  }
}

/** Approved tracker ids saved by the email routes. An empty list means every card is non-approved. */
export function listApprovedCards(): string[] {
  return readIds(runtimePath) ?? readIds(bundledPath) ?? [];
}

function writeIds(file: string, ids: string[]) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(ids, null, 2)}\n`);
}

/** Persist a tracker after its approval email succeeds. A full disk must not fail the email. */
export function rememberApprovedCard(id: string): string[] {
  if (!allowedIds().has(id)) return listApprovedCards();
  const current = listApprovedCards();
  const next = current.includes(id) ? current : [...current, id];
  for (const file of [bundledPath, runtimePath]) {
    try {
      writeIds(file, next);
      return next;
    } catch (error) {
      console.error("[approved-store] could not save", file, error);
    }
  }
  return next;
}
