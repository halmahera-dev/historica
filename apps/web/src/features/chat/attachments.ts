import type { MessageContent } from "eve/client";

async function toDataUrl(file: File, mediaType: string): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return `data:${mediaType};base64,${btoa(binary)}`;
}

/** A question and its files as one message for the agent. */
export async function toMessage(text: string, files: readonly File[]): Promise<MessageContent> {
  if (files.length === 0) return text;

  const parts = await Promise.all(
    files.map(async (file) => {
      const mediaType = file.type || "application/octet-stream";
      return {
        type: "file" as const,
        data: await toDataUrl(file, mediaType),
        mediaType,
        filename: file.name,
      };
    }),
  );
  return [{ type: "text", text }, ...parts];
}
