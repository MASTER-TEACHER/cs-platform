import "server-only";
import { NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { authenticatedUserError, requireAuthenticatedUser, type AuthenticatedActor } from "@/lib/auth/requireUser";
import { adminDb } from "@/lib/firebaseAdmin";
import { beginScopedUsage } from "@/lib/marking/usage";

/*
 * LOCK AND LIMITS FOR AI FEATURES
 *
 * 1. requireAiUser(): the caller must be signed in (Firebase ID token in the
 *    Authorization header) and, if roles are given, have one of those roles.
 * 2. startAiUsage(): call just before a real AI request (not for demo answers).
 *    - A daily limit per person per feature (resets at midnight UTC).
 *    - A monthly spending cap per person, kept separate from the Marking Centre
 *      budget so generating resources never blocks marking.
 *
 * Vercel settings (all optional):
 *   AI_TEACHER_MONTHLY_BUDGET_USD  per teacher, default 15 (0 = no cap)
 *   AI_STUDENT_MONTHLY_BUDGET_USD  per student, default 2 (0 = no cap)
 *   AI_DAILY_LIMITS_JSON           e.g. {"chat":{"teacher":150},"markAnswer":{"student":80}}
 *
 * Usage counters live in server-only collections (aiDailyUsage,
 * markingCentreUsage); the Firestore rules deny all client access to them.
 */

export type AiFeature = "chat" | "quiz" | "examQuestions" | "teacherResource" | "markAnswer";

const DEFAULT_DAILY_LIMITS: Record<AiFeature, { teacher: number; student: number }> = {
  chat: { teacher: 100, student: 0 },
  quiz: { teacher: 40, student: 0 },
  examQuestions: { teacher: 30, student: 0 },
  teacherResource: { teacher: 40, student: 0 },
  markAnswer: { teacher: 200, student: 60 },
};

const FEATURE_LABEL: Record<AiFeature, string> = {
  chat: "Copilot messages",
  quiz: "AI quizzes",
  examQuestions: "AI exam question sets",
  teacherResource: "AI resources",
  markAnswer: "AI-marked answers",
};

const isStaff = (actor: AuthenticatedActor) => actor.role === "teacher" || actor.role === "admin";

function dailyLimit(feature: AiFeature, actor: AuthenticatedActor): number {
  const kind = isStaff(actor) ? "teacher" : "student";
  try {
    const custom = JSON.parse(process.env.AI_DAILY_LIMITS_JSON || "{}") as Record<string, Partial<Record<"teacher" | "student", number>>>;
    const value = custom[feature]?.[kind];
    if (typeof value === "number" && value >= 0) return value;
  } catch { /* invalid JSON: use defaults */ }
  return DEFAULT_DAILY_LIMITS[feature][kind];
}

function monthlyBudget(actor: AuthenticatedActor): number {
  const raw = isStaff(actor) ? process.env.AI_TEACHER_MONTHLY_BUDGET_USD : process.env.AI_STUDENT_MONTHLY_BUDGET_USD;
  const value = Number(raw?.trim());
  return raw?.trim() && Number.isFinite(value) && value >= 0 ? value : isStaff(actor) ? 15 : 2;
}

const json = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Signed-in user with an allowed role, or the error response to return. */
export async function requireAiUser(request: Request, roles?: ("teacher" | "admin" | "student")[]): Promise<AuthenticatedActor | NextResponse> {
  let actor: AuthenticatedActor;
  try {
    actor = await requireAuthenticatedUser(request);
  } catch (error) {
    const { status, message } = authenticatedUserError(error);
    return json(status, message);
  }
  if (roles && !roles.includes(actor.role as "teacher" | "admin" | "student")) {
    return json(403, "This AI feature isn't available for your account.");
  }
  return actor;
}

/**
 * Starts cost tracking for this request and checks the limits. Returns an
 * error response when a limit is reached, otherwise null.
 *
 * NOT async on purpose: beginScopedUsage must run before the first await so
 * the cost of the AI call that follows is recorded against this person (see
 * lib/marking/usage.ts). Call it as `const blocked = await startAiUsage(...)`.
 */
export function startAiUsage(actor: AuthenticatedActor, feature: AiFeature): Promise<NextResponse | null> {
  const pool = `${actor.uid}_${isStaff(actor) ? "tools" : "student"}`;
  const withinBudget = beginScopedUsage(pool, monthlyBudget(actor)); // first, before any await

  return withinBudget.then(
    async (ok) => {
      if (!ok) {
        return json(429, isStaff(actor)
          ? "You've reached this month's AI allowance for resources and Copilot. It resets on the 1st, or your administrator can raise AI_TEACHER_MONTHLY_BUDGET_USD."
          : "You've used this month's AI marking allowance. Ask your teacher, or try again next month.");
      }
      return takeDailyAllowance(actor, feature);
    },
    (error) => {
      // A counter problem must not lock everyone out; the sign-in check still applies.
      console.error("[AI] budget check failed", error instanceof Error ? error.message : error);
      return takeDailyAllowance(actor, feature);
    },
  );
}

async function takeDailyAllowance(actor: AuthenticatedActor, feature: AiFeature): Promise<NextResponse | null> {
  const limit = dailyLimit(feature, actor);
  if (limit === 0) return json(403, "This AI feature isn't available for your account.");
  const day = new Date().toISOString().slice(0, 10);
  const ref = adminDb.collection("aiDailyUsage").doc(`${actor.uid}_${day}`);
  try {
    const allowed = await adminDb.runTransaction(async (tx) => {
      const snap = await tx.get(ref);
      const used = Number(snap.exists ? snap.get(feature) : 0) || 0;
      if (used >= limit) return false;
      tx.set(ref, { uid: actor.uid, day, [feature]: FieldValue.increment(1), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
      return true;
    });
    return allowed ? null : json(429, `You've reached today's limit of ${limit} ${FEATURE_LABEL[feature]}. It resets at midnight.`);
  } catch (error) {
    console.error("[AI] daily limit check failed", error instanceof Error ? error.message : error);
    return null;
  }
}
