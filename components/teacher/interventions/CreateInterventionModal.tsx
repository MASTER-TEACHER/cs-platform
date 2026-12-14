"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import { captureInterventionBaseline } from "@/services/analytics/interventionImpactService";
import { createIntervention } from "@/services/interventionService";
import { lessonHrefForTopic } from "@/lib/curriculum/lessonLink";
import type { InterventionCandidate } from "@/services/interventionAnalyticsService";
import type { InterventionPriority } from "@/types/intervention";

export default function CreateInterventionModal({
  candidate,
  teacherId,
  teacherName,
  onClose,
  onCreated,
}: {
  candidate: InterventionCandidate | null;
  teacherId: string;
  teacherName: string;
  onClose: () => void;
  onCreated: () => void;
}) {
  const [title, setTitle] = useState("");
  const [topic, setTopic] = useState("");
  const [reason, setReason] = useState("");
  const [priority, setPriority] =
    useState<InterventionPriority>("high");
  const [pathway, setPathway] = useState<
    "lesson" | "quiz" | "exam" | "complete"
  >("complete");
  const [dueDate, setDueDate] = useState("");
  const [lessonHref, setLessonHref] = useState("");
  const [quizId, setQuizId] = useState("");
  const [examId, setExamId] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!candidate) return;

    const date = new Date();
    date.setDate(date.getDate() + 7);

    void Promise.resolve().then(() => {
      setDueDate(date.toISOString().slice(0, 10));
      setTitle(`${candidate.priorityTopic} intervention`);
      setTopic(candidate.priorityTopic);
      setReason(candidate.recommendation);
      setPriority(
        candidate.priority === "low"
          ? "medium"
          : candidate.priority,
      );
      // A real lesson page (the old /learn?search= link did not exist).
      setLessonHref(lessonHrefForTopic(candidate.priorityTopic) ?? "");
    });
  }, [candidate]);

  if (!candidate) return null;

  async function submit() {
    if (!candidate) return;

    if (!teacherId.trim()) {
      toast.error("A teacher account is required.");
      return;
    }

    if (!title.trim() || !topic.trim() || !reason.trim()) {
      toast.error("Add a title, topic and reason.");
      return;
    }

    if (!dueDate) {
      toast.error("Choose a due date.");
      return;
    }

    setSaving(true);

    try {
      const createdResult = (await createIntervention({
        teacherId,
        teacherName,
        studentId: candidate.student.uid,
        studentName: candidate.student.name,
        studentEmail: candidate.student.email,
        classId: candidate.classId,
        className: candidate.className,
        title: title.trim(),
        topic: topic.trim(),
        reason: reason.trim(),
        priority,
        baselineScore: candidate.priorityTopicScore ?? candidate.combinedAverage,
        dueDate: new Date(`${dueDate}T23:59:59`),
        pathway,
        lessonHref: lessonHref.trim(),
        quizAssignmentId: quizId.trim(),
        examAssignmentId: examId.trim(),
        xpPerStep: 25,
      })) as unknown;

      if (
        typeof createdResult === "string" &&
        createdResult.trim()
      ) {
        try {
          await captureInterventionBaseline({
            interventionId: createdResult,
            teacherId,
            studentId: candidate.student.uid,
            topic: topic.trim(),
          });
        } catch (baselineError) {
          console.error(
            "Intervention created but baseline capture failed:",
            baselineError,
          );

          toast.error(
            "Intervention created, but the analytics baseline could not be captured automatically. You can capture it from Review impact.",
          );

          onCreated();
          return;
        }
      } else {
        console.warn(
          "createIntervention did not return an intervention ID. Automatic baseline capture was skipped.",
        );
      }

      toast.success("Intervention created.");
      onCreated();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Intervention could not be created.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white p-6">
        <div className="flex justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase text-teal-600">
              Create intervention
            </p>

            <h2 className="mt-2 text-2xl font-black">
              {candidate.student.name}
            </h2>

            <p className="text-sm text-slate-500">
              Baseline {candidate.combinedAverage}% · {candidate.className}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border px-4 py-2 font-bold"
          >
            Close
          </button>
        </div>

        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <label className="md:col-span-2">
            <span className="text-sm font-bold">Title</span>
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>

          <label>
            <span className="text-sm font-bold">Topic</span>
            <input
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>

          <label>
            <span className="text-sm font-bold">Priority</span>
            <select
              value={priority}
              onChange={(event) =>
                setPriority(
                  event.target.value as InterventionPriority,
                )
              }
              className="mt-2 w-full rounded-xl border px-4 py-3"
            >
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </label>

          <label>
            <span className="text-sm font-bold">Pathway</span>
            <select
              value={pathway}
              onChange={(event) =>
                setPathway(event.target.value as typeof pathway)
              }
              className="mt-2 w-full rounded-xl border px-4 py-3"
            >
              <option value="complete">Complete pathway</option>
              <option value="lesson">Lesson only</option>
              <option value="quiz">Quiz only</option>
              <option value="exam">Exam only</option>
            </select>
          </label>

          <label>
            <span className="text-sm font-bold">Due date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>

          <label className="md:col-span-2">
            <span className="text-sm font-bold">Reason</span>
            <textarea
              rows={4}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              className="mt-2 w-full rounded-xl border px-4 py-3"
            />
          </label>

          {(pathway === "lesson" || pathway === "complete") && (
            <label className="md:col-span-2">
              <span className="text-sm font-bold">Lesson link</span>
              <input
                value={lessonHref}
                onChange={(event) => setLessonHref(event.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3"
              />
            </label>
          )}

          {(pathway === "quiz" || pathway === "complete") && (
            <label>
              <span className="text-sm font-bold">
                Quiz assignment ID (optional)
              </span>
              <input
                value={quizId}
                onChange={(event) => setQuizId(event.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3"
              />
            </label>
          )}

          {(pathway === "exam" || pathway === "complete") && (
            <label>
              <span className="text-sm font-bold">
                Exam assignment ID (optional)
              </span>
              <input
                value={examId}
                onChange={(event) => setExamId(event.target.value)}
                className="mt-2 w-full rounded-xl border px-4 py-3"
              />
            </label>
          )}
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border px-5 py-3 font-bold"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={() => void submit()}
            disabled={saving}
            className="rounded-xl bg-teal-600 px-5 py-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {saving ? "Creating..." : "Create Intervention"}
          </button>
        </div>
      </div>
    </div>
  );
}
