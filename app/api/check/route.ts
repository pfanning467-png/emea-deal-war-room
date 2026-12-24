import { checkLine } from "@/lib/firewall";
import { overLimit, reject } from "@/lib/openai";
import { evaluateLines } from "@/lib/semantic-gate";

export const maxDuration = 30;

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as { line?: unknown } | null;
  const line = typeof body?.line === "string" ? body.line.trim() : "";
  if (!line) return reject("Type a line first.");
  if (line.length > 300) return reject("Keep the line under 300 characters.");

  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json(checkLine(line, "not_run"));
  if (overLimit(request, "check", 20)) return reject("Too many checks from this connection. Try again in ten minutes.", 429);

  const verdicts = await evaluateLines([line], key);
  return Response.json(checkLine(line, verdicts === "unavailable" ? verdicts : verdicts[0]));
}
