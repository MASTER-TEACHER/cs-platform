import "server-only";
import { recordUsage } from "@/lib/marking/usage";

/*
 * ONE AI CONNECTION FOR CS MASTER (Claude or OpenAI)
 *
 * Every AI feature outside the Marking Centre calls aiGenerate(). It picks the
 * provider, the model for the feature, and falls back to the other provider if
 * the first one fails (model retired, out of credit, down, key rejected).
 *
 * Vercel settings:
 *   AI_PROVIDER       anthropic | openai. Not set: Claude when ANTHROPIC_API_KEY
 *                     exists, otherwise OpenAI.
 *   AI_FALLBACK       on (default) | off. On: if the chosen provider fails, try the
 *                     other one once (only if its key is set).
 *   Per-feature model (optional, used only when it belongs to the provider in use,
 *   so a "gpt-..." value is ignored while Claude is selected and vice versa):
 *     AI_ASSISTANT_MODEL / OPENAI_ASSISTANT_MODEL        CS Master Copilot chat
 *     AI_EXAM_QUESTION_MODEL / OPENAI_EXAM_QUESTION_MODEL exam question writer
 *     AI_QUIZ_MODEL                                       quiz generator
 *     AI_TEACHER_RESOURCE_MODEL                           teacher resource builder
 *     AI_NEA_COACH_MODEL / OPENAI_NEA_COACH_MODEL         NEA coach
 *     AI_TUTOR_MODEL / OPENAI_STUDENT_TUTOR_MODEL         student tutor
 *     AI_MARKING_MODEL / OPENAI_MARKING_MODEL             quiz / lesson answer marking
 *
 * The Marking Centre and the Lesson Library keep their own settings
 * (MARKING_CENTRE_*_MODEL, LESSON_BUILDER_MODEL): set those to a Claude model to
 * switch them.
 */

export type AiTask = "assistant" | "examQuestions" | "quiz" | "teacherResource" | "neaCoach" | "tutor" | "marking";
export type AiProvider = "anthropic" | "openai";

type TaskConfig = { env: string[]; openai: string; anthropic: string; maxTokens: number; timeoutMs: number };

const TASKS: Record<AiTask, TaskConfig> = {
  assistant: { env: ["AI_ASSISTANT_MODEL", "OPENAI_ASSISTANT_MODEL"], openai: "gpt-5.6", anthropic: "claude-sonnet-5-5", maxTokens: 8000, timeoutMs: 120000 },
  examQuestions: { env: ["AI_EXAM_QUESTION_MODEL", "OPENAI_EXAM_QUESTION_MODEL"], openai: "gpt-5.6", anthropic: "claude-sonnet-5-5", maxTokens: 32000, timeoutMs: 280000 },
  quiz: { env: ["AI_QUIZ_MODEL"], openai: "gpt-5.6", anthropic: "claude-sonnet-5-5", maxTokens: 16000, timeoutMs: 180000 },
  teacherResource: { env: ["AI_TEACHER_RESOURCE_MODEL"], openai: "gpt-5.6", anthropic: "claude-sonnet-5-5", maxTokens: 16000, timeoutMs: 180000 },
  neaCoach: { env: ["AI_NEA_COACH_MODEL", "OPENAI_NEA_COACH_MODEL"], openai: "gpt-5.6", anthropic: "claude-sonnet-5-5", maxTokens: 4000, timeoutMs: 120000 },
  tutor: { env: ["AI_TUTOR_MODEL", "OPENAI_STUDENT_TUTOR_MODEL"], openai: "gpt-4.1-mini", anthropic: "claude-haiku-5-5", maxTokens: 4000, timeoutMs: 90000 },
  marking: { env: ["AI_MARKING_MODEL", "OPENAI_MARKING_MODEL"], openai: "gpt-4.1-mini", anthropic: "claude-sonnet-5-5", maxTokens: 8000, timeoutMs: 120000 },
};

export type AiMessage = { role: "user" | "assistant"; content: string };

export type AiRequest = {
  task: AiTask;
  system: string;
  messages: AiMessage[];
  /** "object": any JSON object. Or a JSON Schema the reply must match. */
  json?: "object" | { name: string; schema: Record<string, unknown> };
  /** OpenAI non-reasoning models only; Claude uses its default. */
  temperature?: number;
  maxTokens?: number;
};

export type AiResult = { text: string; provider: AiProvider; model: string; complete: boolean };

/**
 * Error shaped like the OpenAI SDK's (status, code, type, message) so existing
 * quota / rate-limit checks in the routes keep working for both providers.
 */
export class AiError extends Error {
  status?: number;
  code?: string;
  type?: string;
  provider?: AiProvider;
  constructor(message: string, init: { status?: number; code?: string; type?: string; provider?: AiProvider } = {}) {
    super(message);
    this.name = "AiError";
    Object.assign(this, init);
  }
}

const keyFor = (p: AiProvider) => (p === "anthropic" ? process.env.ANTHROPIC_API_KEY : process.env.OPENAI_API_KEY)?.trim() || "";
const providerOfModel = (model: string): AiProvider => (/^claude/i.test(model) ? "anthropic" : "openai");

/** Providers to try, in order. Empty when no key is configured. */
export function aiProviders(): AiProvider[] {
  const setting = process.env.AI_PROVIDER?.trim().toLowerCase();
  const preferred: AiProvider =
    setting === "openai" ? "openai" : setting === "anthropic" || setting === "claude" ? "anthropic" : keyFor("anthropic") ? "anthropic" : "openai";
  const other: AiProvider = preferred === "anthropic" ? "openai" : "anthropic";
  const fallbackOn = process.env.AI_FALLBACK?.trim().toLowerCase() !== "off";
  return [preferred, ...(fallbackOn ? [other] : [])].filter((p) => keyFor(p));
}

/** True when at least one provider key is set (routes use this instead of checking OPENAI_API_KEY). */
export function aiConfigured(): boolean {
  return aiProviders().length > 0;
}

/** The model a task uses with a provider: a matching per-feature setting, else the default. */
export function modelFor(task: AiTask, provider: AiProvider): string {
  const config = TASKS[task];
  for (const name of config.env) {
    const value = process.env[name]?.trim();
    if (value && providerOfModel(value) === provider) return value;
  }
  return config[provider];
}

/** Pull the JSON object out of a reply (strips ``` fences or text around it). */
export function extractJsonText(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") && trimmed.endsWith("}")) return trimmed;
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  return start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
}

const isReasoningOpenAI = (model: string) => /^(gpt-5|o\d)/i.test(model);

async function callOpenAI(request: AiRequest, model: string, signal: AbortSignal): Promise<AiResult> {
  const body: Record<string, unknown> = {
    model,
    messages: [{ role: "system", content: request.system }, ...request.messages],
  };
  if (request.temperature !== undefined && !isReasoningOpenAI(model)) body.temperature = request.temperature;
  if (request.maxTokens) body.max_completion_tokens = request.maxTokens;
  if (request.json === "object") body.response_format = { type: "json_object" };
  else if (request.json) body.response_format = { type: "json_schema", json_schema: { name: request.json.name, strict: true, schema: request.json.schema } };

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    signal,
    headers: { Authorization: `Bearer ${keyFor("openai")}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw await providerError("openai", response);
  const data = (await response.json()) as {
    choices?: { finish_reason?: string; message?: { content?: string | null; refusal?: string | null } }[];
    usage?: Parameters<typeof recordUsage>[1];
  };
  recordUsage(model, data.usage);
  const choice = data.choices?.[0];
  const text = choice?.message?.content ?? "";
  return { text: request.json ? extractJsonText(text) : text.trim(), provider: "openai", model, complete: choice?.finish_reason === "stop" };
}

function jsonInstruction(json: AiRequest["json"]): string {
  if (!json) return "";
  if (json === "object") return "\n\nReturn one JSON object only, with no other text and no markdown fences.";
  return `\n\nReturn one JSON object only, with no other text and no markdown fences. It must match this JSON Schema exactly: include every required property, use the stated types and enum values, and add no other properties.\n${JSON.stringify(json.schema)}`;
}

async function callAnthropic(request: AiRequest, model: string, maxTokens: number, signal: AbortSignal): Promise<AiResult> {
  // Claude needs the conversation to start with the user.
  const messages = [...request.messages];
  while (messages.length && messages[0].role !== "user") messages.shift();
  if (!messages.length) messages.push({ role: "user", content: "Continue." });

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    signal,
    headers: { "x-api-key": keyFor("anthropic"), "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      // The instructions repeat on every call: cache them (cached reads cost about 10%).
      system: [{ type: "text", text: request.system + jsonInstruction(request.json), cache_control: { type: "ephemeral" } }],
      messages,
    }),
  });
  if (!response.ok) throw await providerError("anthropic", response);
  const data = (await response.json()) as { stop_reason?: string; content?: { type: string; text?: string }[]; usage?: Parameters<typeof recordUsage>[1] };
  recordUsage(model, data.usage);
  if (data.stop_reason === "refusal") throw new AiError("The AI declined this request.", { status: 400, code: "refusal", provider: "anthropic" });
  const text = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("\n");
  return { text: request.json ? extractJsonText(text) : text.trim(), provider: "anthropic", model, complete: data.stop_reason === "end_turn" || data.stop_reason === "stop_sequence" };
}

async function providerError(provider: AiProvider, response: Response): Promise<AiError> {
  let detail = "";
  try { detail = (await response.text()).slice(0, 400); } catch { /* ignore */ }
  let code: string | undefined;
  let type: string | undefined;
  let message = `${provider} returned HTTP ${response.status}`;
  try {
    const parsed = JSON.parse(detail) as { error?: { code?: string; type?: string; message?: string } };
    code = parsed.error?.code ?? undefined;
    type = parsed.error?.type ?? undefined;
    if (parsed.error?.message) message = parsed.error.message;
  } catch { /* not JSON */ }
  // Same word for "out of credit" on both providers, so the routes' quota checks work.
  if (/credit balance|insufficient_quota|billing/i.test(`${code ?? ""} ${type ?? ""} ${message}`)) code = "insufficient_quota";
  // Never log prompts or student work: status and provider message only.
  console.error(`[AI] ${provider} HTTP ${response.status}:`, message.slice(0, 200));
  return new AiError(message, { status: response.status, code, type, provider });
}

/**
 * Generate text (or JSON text) for a feature. Tries the chosen provider, then
 * the other one if the first fails for a provider reason. Throws AiError when
 * no key is set or every provider failed (the last error is thrown).
 */
export async function aiGenerate(request: AiRequest): Promise<AiResult> {
  const providers = aiProviders();
  if (!providers.length) throw new AiError("No AI provider is configured.", { status: 503, code: "no_api_key" });
  const config = TASKS[request.task];
  let lastError: unknown;

  for (const provider of providers) {
    const model = modelFor(request.task, provider);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), config.timeoutMs);
    try {
      return provider === "anthropic"
        ? await callAnthropic(request, model, request.maxTokens ?? config.maxTokens, controller.signal)
        : await callOpenAI(request, model, controller.signal);
    } catch (error) {
      lastError =
        error instanceof AiError
          ? error
          : new AiError(error instanceof Error && error.name === "AbortError" ? "The AI request timed out." : "The AI service could not be reached.", {
              status: error instanceof Error && error.name === "AbortError" ? 504 : 502,
              provider,
            });
      // A refusal would be the same elsewhere; anything else may work on the other provider.
      if (error instanceof AiError && error.code === "refusal") throw error;
      if (providers.length > 1 && provider === providers[0]) console.error(`[AI] ${provider} failed for ${request.task}; trying the other provider.`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastError;
}
