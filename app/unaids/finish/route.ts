import { isClientActionCard, TRACKER_CARDS } from "../painted-days";
import { listApprovedCards, rememberApprovedCard } from "../approved-store";
import { requestAuthorized, unauthorizedResponse } from "../session";
import { tasksOnDate } from "../tracker/tracker-data";

/** The browser sends the finish email. This route only stores that the client finished the card. */
export async function POST(request: Request) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  let label = "";
  try {
    const body = (await request.json()) as { label?: unknown };
    label = typeof body.label === "string" ? body.label : "";
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const card = TRACKER_CARDS.find((item) => item.label === label);
  if (!card || !isClientActionCard(card)) return Response.json({ ok: false }, { status: 400 });

  const approved = new Set(listApprovedCards());
  const waiting = card.taskDates
    .flatMap((date) => tasksOnDate(date))
    .some(
      (task) =>
        Boolean(task.approves) &&
        !approved.has(task.approves ?? "") &&
        !TRACKER_CARDS.some((item) => item.id === task.approves && item.approved === true),
    );
  if (waiting) return Response.json({ ok: false }, { status: 400 });

  rememberApprovedCard(card.id);
  return Response.json({ ok: true, id: card.id });
}
