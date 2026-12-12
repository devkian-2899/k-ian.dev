import { TRACKER_CARDS } from "../painted-days";
import { rememberApprovedCard } from "../approved-store";
import { requestAuthorized, unauthorizedResponse } from "../session";
import { tasksOnDate } from "../tracker/tracker-data";

const MAX_NOTE = 4000;

export async function POST(request: Request) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  let label = "";
  let notes: unknown = null;
  try {
    const body = (await request.json()) as { label?: unknown; feedback?: unknown };
    label = typeof body.label === "string" ? body.label : "";
    notes = body.feedback;
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const card = TRACKER_CARDS.find((item) => item.label === label);
  if (!card) return Response.json({ ok: false }, { status: 400 });

  const tasks = card.taskDates.flatMap((date) => tasksOnDate(date));
  if (
    !Array.isArray(notes) ||
    notes.length !== tasks.length ||
    notes.some((note) => typeof note !== "string" || note.length > MAX_NOTE)
  ) {
    return Response.json({ ok: false }, { status: 400 });
  }

  rememberApprovedCard(card.id);
  return Response.json({ ok: true, id: card.id });
}
