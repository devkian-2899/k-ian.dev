import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { TRACKER_CARDS } from "./painted-days";

const filePath = path.join(process.cwd(), "data", "unaids-approved.json");

function allowedIds(): Set<string> {
  return new Set(TRACKER_CARDS.map((card) => card.id));
}

/** Approved tracker ids saved by the email routes. An empty list means every card is non-approved. */
export function listApprovedCards(): string[] {
  try {
    const parsed = JSON.parse(readFileSync(filePath, "utf8")) as unknown;
    const allowed = allowedIds();
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string" && allowed.has(id));
  } catch {
    return [];
  }
}

/** Persist a tracker after its approval email succeeds. */
export function rememberApprovedCard(id: string): string[] {
  if (!allowedIds().has(id)) return listApprovedCards();
  const current = listApprovedCards();
  const next = current.includes(id) ? current : [...current, id];
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(next, null, 2)}\n`);
  return next;
}
