import { TRACKER_CARDS } from "../painted-days";
import { rememberApprovedCard } from "../approved-store";
import { sendTrackerMail, trackerMailOrigin } from "../send-tracker-mail";
import { requestAuthorized, unauthorizedResponse } from "../session";

export const maxDuration = 60;

export async function POST(request: Request) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  const origin = trackerMailOrigin(request.url);
  let label = "";
  try {
    const body = (await request.json()) as { label?: unknown };
    label = typeof body.label === "string" ? body.label : "";
  } catch {
    return Response.json({ ok: false }, { status: 400 });
  }

  const card = TRACKER_CARDS.find((item) => item.label === label);
  if (!card) return Response.json({ ok: false }, { status: 400 });

  const sentence = `"${label}" is approved by client.`;
  const result = await sendTrackerMail(origin, sentence, sentence);
  if (!result.ok) {
    return Response.json({ ok: false, activation: result.activation === true }, { status: result.status });
  }
  rememberApprovedCard(card.id);
  return Response.json({ ok: true, id: card.id });
}
