import { listApprovedCards } from "../approved-store";
import { requestAuthorized, unauthorizedResponse } from "../session";

export async function GET(request: Request) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  return Response.json({ ids: listApprovedCards() });
}
