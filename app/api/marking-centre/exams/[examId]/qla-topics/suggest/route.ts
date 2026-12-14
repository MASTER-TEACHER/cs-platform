import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth/requireUser";
import { centreCollection, centreError, requireCentreTeacher } from "@/lib/marking/centre";
import { beginUsage } from "@/lib/marking/usage";
import { topicsFor } from "@/lib/marking/studentResults";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;
const headers = { "Cache-Control": "private, no-store" };
type Context = { params: Promise<{ examId: string }> };

// AI TOPIC SUGGESTIONS
// Suggests an OCR specification topic for every question that has none yet. Nothing is
// saved here: the teacher reviews the suggestions in topic mapping and saves them.

export async function POST(request: Request, context: Context) {
  try {
    const actor = await requireAuthenticatedUser(request);
    requireCentreTeacher(actor);
    const { examId } = await context.params;
    if (!/^[\w-]{1,128}$/.test(examId)) throw new Error("CENTRE_NOT_FOUND");
    const ref = centreCollection.doc(examId);
    const exam = await ref.get();
    if (!exam.exists || exam.data()?.ownerId !== actor.uid) throw new Error("CENTRE_NOT_FOUND");
    await beginUsage(actor.uid); // respects the monthly AI budget
    const data = exam.data() ?? {};
    const existing = (data.qlaTopicMappings && typeof data.qlaTopicMappings === "object" ? data.qlaTopicMappings : {}) as Record<string, string>;
    const topicList = topicsFor(String(data.qualificationLevel ?? ""), `${data.title ?? ""} ${data.subject ?? ""}`);
    const papers = (Array.isArray(data.papers) ? data.papers : []) as { id: string }[];
    const { suggestQuestionTopics } = await import("@/lib/marking/autoStructure");
    const suggestions: Record<string, string> = {};
    await Promise.all(papers.map(async paper => {
      const structure = (await ref.collection("paperStructures").doc(paper.id).get()).data() ?? {};
      const headings = (structure.questionHeadings ?? {}) as Record<string, string>;
      const todo = ((structure.questions ?? []) as { id: string; criteria?: string }[])
        .filter(q => !existing[`${paper.id}::${q.id}`])
        .map(q => ({ id: q.id, heading: headings[q.id], criteria: q.criteria }));
      if (!todo.length) return;
      const found = await suggestQuestionTopics(typeof structure.questionText === "string" ? structure.questionText : "", todo, topicList);
      for (const [id, topic] of Object.entries(found)) suggestions[`${paper.id}::${id}`] = topic;
    }));
    return NextResponse.json({ suggestions, topicList }, { headers });
  } catch (error) {
    const result = centreError(error);
    return NextResponse.json({ error: result.error }, { status: result.status, headers });
  }
}
