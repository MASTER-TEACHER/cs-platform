"use client";

// MY LESSONS (students): lessons a teacher has shared with one of your classes.

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Card from "@/components/ui/Card";
import { listLessons, type LessonSummary } from "@/lib/lessons/client";

export default function MyLessonsPage() {
  const [lessons, setLessons] = useState<LessonSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    listLessons()
      .then((data) => setLessons(data.lessons))
      .catch((e) => setError(e instanceof Error ? e.message : "Lessons could not be loaded."))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const terms = search.toLowerCase().split(/\s+/).filter(Boolean);
    return lessons
      .filter((l) => terms.every((t) => `${l.title} ${l.unit} ${l.topic}`.toLowerCase().includes(t)))
      .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)));
  }, [lessons, search]);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl bg-gradient-to-r from-indigo-700 to-blue-600 p-7 text-white">
        <h1 className="text-3xl font-black">My Lessons</h1>
        <p className="mt-2 text-blue-50">Lessons your teacher has shared. Open one to go back over it: try each question first, then tap Reveal to check.</p>
      </section>
      <Card className="rounded-3xl">
        <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search lessons" className="w-full rounded-xl border px-3 py-2 text-sm sm:max-w-sm" />
        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading…</p>
        ) : !filtered.length ? (
          <p className="mt-6 text-sm text-slate-500">{lessons.length ? "No lessons match this search." : "No lessons have been shared with you yet."}</p>
        ) : (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((l) => (
              <Link key={l.id} href={`/lessons/${l.id}`} className="rounded-2xl border border-slate-200 p-5 transition hover:border-indigo-300 hover:shadow">
                <p className="text-xs font-bold text-slate-500">{l.slideCount} slides</p>
                <h2 className="mt-1 text-lg font-black">{l.title}</h2>
                {l.unit && <p className="mt-1 text-sm text-slate-600">{l.unit}</p>}
                <p className="mt-3 text-sm font-black text-indigo-700">Open lesson →</p>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
