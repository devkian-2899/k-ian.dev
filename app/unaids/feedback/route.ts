import { TRACKER_CARDS } from "../painted-days";
import { rememberApprovedCard } from "../approved-store";
import { sendTrackerMail, trackerMailOrigin } from "../send-tracker-mail";
import { requestAuthorized, unauthorizedResponse } from "../session";
import { tasksOnDate } from "../tracker/tracker-data";

const MAX_NOTE = 4000;

export const maxDuration = 60;

function feedbackMessage(titles: string[], notes: string[]): string {
  return titles
    .map((title, index) => {
      const name = title.split("\n").join(" ");
      const feedback = notes[index].trim();
      return feedback ? `${name}:\n${feedback}` : `${name}:`;
    })
    .join("\n\n");
}

export async function POST(request: Request) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  const origin = trackerMailOrigin(request.url);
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

  const message = feedbackMessage(
    tasks.map((task) => task.name),
    notes,
  );
  const result = await sendTrackerMail(origin, `Feedback for ${label}`, message);
  if (!result.ok) {
    return Response.json({ ok: false, activation: result.activation === true }, { status: result.status });
  }
  rememberApprovedCard(card.id);
  return Response.json({ ok: true, id: card.id });
}
