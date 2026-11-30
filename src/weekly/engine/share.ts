import { validateWeek, type ValidationResult } from "./validate";
import type { Week } from "./types";

/**
 * A published week travels inside the class link itself (compressed, base64url), so there is
 * no server and nothing about the child is ever sent anywhere.
 */
const toB64url = (bytes: Uint8Array) => {
  let s = "";
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};
const fromB64url = (s: string): Uint8Array<ArrayBuffer> => {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(b, (c) => c.charCodeAt(0));
};

async function pipe(bytes: Uint8Array<ArrayBuffer>, stream: CompressionStream | DecompressionStream): Promise<Uint8Array<ArrayBuffer>> {
  const out = new Response(new Blob([bytes]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

export async function encodeWeek(week: Week): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(week));
  return toB64url(await pipe(json, new CompressionStream("deflate-raw")));
}

export async function decodeWeek(code: string): Promise<ValidationResult> {
  try {
    const json = new TextDecoder().decode(await pipe(fromB64url(code), new DecompressionStream("deflate-raw")));
    return validateWeek(JSON.parse(json), { requireApproval: true });
  } catch {
    return { ok: false, errors: ["link: this class link is broken or incomplete"] };
  }
}
