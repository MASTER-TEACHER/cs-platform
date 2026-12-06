"use client";

// Share results with students: link each anonymous candidate code to a student in the
// teacher's classes, then release (or withdraw) results to student profiles.

import { useState } from "react";

type Student = { studentId: string; name: string; classes: string[] };
type State = { codes: string[]; links: Record<string, string>; students: Student[]; release: { released: boolean; count: number; stale: boolean; releasedAt: string | null } };
type Props = { examEndpoint: string; getToken: () => Promise<string> };

export default function StudentResultsRelease({ examEndpoint, getToken }: Props) {
  const [state, setState] = useState<State | null>(null);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const url = `${examEndpoint}/student-results`;

  async function call(method: string, body?: unknown) {
    const response = await fetch(url, { method, cache: "no-store", headers: { Authorization: `Bearer ${await getToken()}`, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  }

  async function load() {
    setBusy(true); setError("");
    try {
      const data = await call("GET") as State;
      setState(data); setLinks(data.links);
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to load."); }
    finally { setBusy(false); }
  }

  async function save() {
    setBusy(true); setError(""); setMessage("");
    try {
      const payload = Object.fromEntries(state!.codes.map(c => [c, links[c] ?? ""]));
      await call("PUT", { links: payload });
      setMessage(`Links saved (${Object.values(payload).filter(Boolean).length} of ${state!.codes.length} codes).`);
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save."); }
    finally { setBusy(false); }
  }

  async function act(action: "release" | "withdraw") {
    const prompt = action === "release"
      ? "Release approved results to the linked students? They will see their marks, grade, question feedback, weak topics, next steps and their marked script."
      : "Withdraw these results from all students' profiles? You can release them again later.";
    if (!window.confirm(prompt)) return;
    setBusy(true); setError(""); setMessage("");
    try {
      const data = await call("POST", { action });
      setMessage(action === "release"
        ? `Released to ${data.released} student(s).${data.notReady ? ` ${data.notReady} linked student(s) have no approved script yet and were not released.` : ""}`
        : "Results withdrawn from student profiles.");
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to update."); }
    finally { setBusy(false); }
  }

  const changed = state ? state.codes.some(c => (links[c] ?? "") !== (state.links[c] ?? "")) : false;
  const taken = (code: string) => new Set(Object.entries(links).filter(([c, id]) => c !== code && id).map(([, id]) => id));

  return (
    <div className="space-y-2 rounded border-2 border-indigo-200 p-3">
      <p className="text-sm font-semibold">Share results with students</p>
      <p className="text-xs text-slate-600">
        Link each candidate code to a student in your classes, then release. Students see their marks and grade against their target, feedback for every question, weak topics with next steps and practice links, and their marked script. Nothing is visible to students until you release, and you can withdraw at any time.
      </p>
      {!state
        ? <button type="button" className="rounded border px-3 py-2 text-sm" disabled={busy} onClick={() => void load()}>Link codes to students</button>
        : <>
            {state.students.length === 0 && <p className="text-xs font-semibold text-amber-900">No students found in your classes. Students must join one of your classes first.</p>}
            <div className="max-h-80 overflow-auto rounded border">
              <table className="w-full text-sm">
                <thead className="sticky top-0 bg-slate-100"><tr><th className="p-2 text-left">Code</th><th className="p-2 text-left">Student</th></tr></thead>
                <tbody>
                  {state.codes.map(code => {
                    const used = taken(code);
                    return (
                      <tr key={code} className="border-t">
                        <td className="p-2 font-mono">{code}</td>
                        <td className="p-2">
                          <select className="w-full rounded border p-1" value={links[code] ?? ""} disabled={busy} onChange={e => setLinks(old => ({ ...old, [code]: e.target.value }))}>
                            <option value="">Not linked</option>
                            {state.students.map(s => <option key={s.studentId} value={s.studentId} disabled={used.has(s.studentId)}>{s.name} ({s.classes.join(", ")})</option>)}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="rounded border px-3 py-2 text-sm disabled:opacity-50" disabled={busy || !changed} onClick={() => void save()}>Save links</button>
              <button type="button" className="rounded bg-indigo-700 px-3 py-2 text-sm text-white disabled:opacity-50" disabled={busy || changed} onClick={() => void act("release")}>
                {state.release.released ? "Update released results" : "Release results to students"}
              </button>
              {state.release.released && <button type="button" className="rounded border border-red-300 px-3 py-2 text-sm text-red-800" disabled={busy} onClick={() => void act("withdraw")}>Withdraw from students</button>}
            </div>
            <p className="text-xs">
              {state.release.released
                ? <>Released to <strong>{state.release.count}</strong> student(s){state.release.releasedAt ? ` on ${new Date(state.release.releasedAt).toLocaleString()}` : ""}.{state.release.stale && <strong className="text-amber-900"> Links have changed since: click Update released results.</strong>}</>
                : "Not released: students cannot see these results yet."}
              {" "}Approve more scripts, or change marks, then click Update released results to refresh what students see.
            </p>
          </>}
      {message && <p role="status" className="text-xs text-emerald-900">{message}</p>}
      {error && <p role="alert" className="text-xs text-red-700">{error}</p>}
    </div>
  );
}
