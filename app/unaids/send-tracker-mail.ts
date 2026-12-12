const TRACKER_INBOX = "ian.khant.k.work@gmail.com";

/** FormSubmit has confirmed this website. The public host is rejected until that same form is used. */
const CONFIRMED_ORIGIN = "http://localhost:3000";

/** FormSubmit activates one website at a time. Live traffic reuses the confirmed form. */
export function trackerMailOrigin(requestUrl: string): string {
  const origin = new URL(requestUrl).origin;
  if (origin.startsWith("http://localhost") || origin.startsWith("http://127.0.0.1")) return origin;
  return CONFIRMED_ORIGIN;
}

export type TrackerMailResult = { ok: true } | { ok: false; activation?: boolean; status: number };

/** Sends tracker mail through the same inbox used by approval and feedback. */
export async function sendTrackerMail(origin: string, subject: string, message: string): Promise<TrackerMailResult> {
  let sent: Response;
  try {
    sent = await fetch(`https://formsubmit.co/ajax/${TRACKER_INBOX}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Origin: origin,
        Referer: `${origin}/unaids/tracker`,
      },
      body: JSON.stringify({
        _subject: subject,
        _template: "box",
        _captcha: "false",
        message,
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch (error) {
    console.error("[tracker-mail] request failed", error);
    return { ok: false, status: 502 };
  }

  const detail = (await sent.text()).slice(0, 500);
  let payload: { success?: unknown; message?: unknown } | null = null;
  try {
    payload = JSON.parse(detail) as { success?: unknown; message?: unknown };
  } catch {
    payload = null;
  }
  const reply = typeof payload?.message === "string" ? payload.message : "";
  if (/activation/i.test(reply)) {
    return { ok: false, activation: true, status: 409 };
  }
  if (!sent.ok || !payload || (payload.success !== "true" && payload.success !== true)) {
    console.error("[tracker-mail] mail service", sent.status, detail);
    return { ok: false, status: 502 };
  }

  return { ok: true };
}
