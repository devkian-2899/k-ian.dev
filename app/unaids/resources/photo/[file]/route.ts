import { driveResource } from "../../../drive-resource";
import { requestAuthorized, unauthorizedResponse } from "../../../session";

export async function GET(request: Request, context: { params: Promise<{ file: string }> }) {
  if (!requestAuthorized(request)) return unauthorizedResponse();
  const { file } = await context.params;
  return driveResource("photo", file);
}
