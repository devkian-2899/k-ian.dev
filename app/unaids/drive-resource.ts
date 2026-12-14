import { readFile } from "node:fs/promises";
import path from "node:path";

/** Public Google Drive files. Other resources still come from the project until they are added here. */
const DRIVE_FILES: Record<string, { id: string; type: string }> = {
  "pdf/d141.pdf": { id: "1_EgeDXLlgU-rOk1SYHxQsQylw1_VpysJ", type: "application/pdf" },
  "photo/d174.png": { id: "1A3ZByYcp8NbGxWw8ml0KwM6DYOqtfcIE", type: "image/png" },
};

function contentType(fileName: string): string {
  return fileName.endsWith(".png") ? "image/png" : "application/pdf";
}

function inlineFile(fileName: string, body: BodyInit, type: string): Response {
  return new Response(body, {
    headers: {
      "Content-Type": type,
      "Content-Disposition": `inline; filename="${fileName}"`,
      "Cache-Control": "private, max-age=300",
    },
  });
}

export async function driveResource(kind: "pdf" | "photo", fileName: string): Promise<Response> {
  const mapped = DRIVE_FILES[`${kind}/${fileName}`];
  if (mapped) {
    const upstream = await fetch(
      `https://drive.usercontent.google.com/download?id=${mapped.id}&export=download&confirm=t`,
      { cache: "no-store" },
    );
    if (!upstream.ok || !upstream.body) return new Response(null, { status: 502 });
    return inlineFile(fileName, upstream.body, mapped.type);
  }

  try {
    const local = await readFile(path.join(process.cwd(), "public", "unaids", "resources", kind, fileName));
    return inlineFile(fileName, local, contentType(fileName));
  } catch {
    return new Response(null, { status: 404 });
  }
}
