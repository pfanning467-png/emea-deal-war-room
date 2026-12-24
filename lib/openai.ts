export const str = (description: string) => ({ type: "string", description });
export const pick = (values: readonly string[]) => ({ type: "string", enum: values });
export const obj = (properties: Record<string, unknown>) => ({
  type: "object",
  properties,
  required: Object.keys(properties),
  additionalProperties: false,
});

interface StructuredCall {
  key: string;
  name: string;
  schema: object;
  instructions: string;
  content: Record<string, string>[];
  timeoutMs: number;
  effort?: "low";
}

interface OpenAIResponse {
  status: string;
  output: { type: string; content?: { type: string; text?: string }[] }[];
}

export async function callStructured<T>({ key, name, schema, instructions, content, timeoutMs, effort }: StructuredCall): Promise<T> {
  const res = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(timeoutMs),
    body: JSON.stringify({
      model: process.env.OPENAI_MODEL || "gpt-5.6-terra",
      store: false,
      max_output_tokens: 6000,
      ...(effort && { reasoning: { effort } }),
      instructions,
      input: [{ role: "user", content }],
      text: { format: { type: "json_schema", name, strict: true, schema } },
    }),
  });
  if (!res.ok) throw new Error(`OpenAI returned ${res.status}`);

  const data = (await res.json()) as OpenAIResponse;
  const output = data.output.flatMap((item) => item.content ?? []).find((part) => part.type === "output_text")?.text;
  if (data.status !== "completed" || !output) throw new Error("The model refused or returned an incomplete answer");
  return JSON.parse(output) as T;
}

const WINDOW_MS = 10 * 60_000;
const hits = new Map<string, number[]>();

/** Best effort, per server instance. The real ceiling is the spend limit on the OpenAI project. */
export function overLimit(request: Request, route: string, max: number): boolean {
  const now = Date.now();
  for (const [key, times] of hits) if (now - times[times.length - 1] > WINDOW_MS) hits.delete(key);
  const id = `${route}:${request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local"}`;
  const recent = (hits.get(id) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= max) return true;
  hits.set(id, [...recent, now]);
  return false;
}

export const reject = (error: string, status = 400) => Response.json({ error }, { status });
