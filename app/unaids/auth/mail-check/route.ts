import { sendTrackerMail, trackerMailOrigin } from "../../send-tracker-mail";
import { requestAuthorized, unauthorizedResponse } from "../../session";

export const maxDuration = 60;

/** Temporary live check. Sends a non-approval message and reports the mail result. */
export async function POST(request: Request) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  const origin = trackerMailOrigin(request.url);
  const result = await sendTrackerMail(
    origin,
    "UNAIDS live mail check",
    "Checking the live approval mail route. This is not a tracker approval.",
  );
  if (!result.ok) {
    return Response.json(
      { ok: false, origin, activation: result.activation === true, detail: result.detail },
      { status: result.status },
    );
  }
  return Response.json({ ok: true, origin });
}
