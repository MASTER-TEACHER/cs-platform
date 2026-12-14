"use client";

type Props = {
  search: string;
  onSearchChange: (value: string) => void;
  priority: string;
  onPriorityChange: (value: string) => void;
  resultCount?: number;
  totalCount?: number;
};

export default function InterventionFilters({
  search,
  onSearchChange,
  priority,
  onPriorityChange,
  resultCount,
  totalCount,
}: Props) {
  // Results filter as you type; Enter or the Search button also apply it
  // (the form no longer reloads the page).

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        onSearchChange(search.trim());
      }}
      className="grid gap-4 rounded-3xl border bg-white p-5 md:grid-cols-[1fr_220px]"
    >
      <div>
        <label htmlFor="intervention-search" className="text-sm font-bold">
          Search
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="intervention-search"
            type="search"
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full rounded-xl border px-4 py-3"
            placeholder="Student, class, topic or grade"
            autoComplete="off"
          />
          <button
            type="submit"
            className="rounded-xl bg-teal-600 px-5 text-sm font-black text-white hover:bg-teal-700"
          >
            Search
          </button>
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="rounded-xl border px-4 text-sm font-bold text-slate-600 hover:bg-slate-50"
            >
              Clear
            </button>
          )}
        </div>
        {typeof resultCount === "number" && typeof totalCount === "number" && (search || priority !== "all") && (
          <p className="mt-2 text-xs text-slate-500" aria-live="polite">
            Showing {resultCount} of {totalCount} students
          </p>
        )}
      </div>
      <div>
        <label htmlFor="intervention-priority" className="text-sm font-bold">
          Priority
        </label>
        <select
          id="intervention-priority"
          value={priority}
          onChange={(event) => onPriorityChange(event.target.value)}
          className="mt-2 w-full rounded-xl border px-4 py-3"
        >
          <option value="all">All</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>
      </div>
    </form>
  );
}
