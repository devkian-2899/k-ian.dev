import { TRACKER_CARDS } from "../painted-days";
import { rememberApprovedCard } from "../approved-store";
import { requestAuthorized, unauthorizedResponse } from "../session";

/** The browser sends the approval email. This route only stores that the client approved the card. */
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
  if (!card) return Response.json({ ok: false }, { status: 400 });

  rememberApprovedCard(card.id);
  return Response.json({ ok: true, id: card.id });
}
