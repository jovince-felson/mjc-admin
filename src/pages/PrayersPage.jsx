import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import { Button, ErrorNote, Empty, Loading, PageHeader, Pill } from "../components/ui";
import { formatDate } from "../formatDate";
import { useAdmin, useApi } from "../hooks";

const FILTERS = [
  { id: "", label: "All" },
  { id: "new", label: "New" },
  { id: "praying", label: "Praying" },
  { id: "done", label: "Done" },
];

export default function PrayersPage() {
  const { notify, setNewCount } = useAdmin();
  const [query, setQuery] = useSearchParams(); // the dashboard links to one status
  const status = FILTERS.some((f) => f.id === query.get("status")) ? query.get("status") : "";
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi(`/prayers?status=${status}&page=${page}`);

  useEffect(() => setPage(1), [status]);

  useEffect(() => {
    if (!data) return;
    setNewCount(data.newCount);
    if (page > data.pages) setPage(data.pages); // the last entry of the last page was removed
  }, [data, page, setNewCount]);

  const act = async (path, options) => {
    try {
      await api(path, options);
    } catch (e) {
      notify(e.message, true);
    }
    reload();
  };

  return (
    <>
      <PageHeader title="Prayer requests" help="Sent from the website. Only admins can see these." />
      <div className="mb-5 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            aria-pressed={status === f.id}
            onClick={() => setQuery(f.id ? { status: f.id } : {})}
            className={`min-h-10 rounded-full px-5 text-sm font-medium ${status === f.id ? "bg-brand text-white" : "bg-white text-muted hover:text-brand"}`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="py-6">
          <ErrorNote error={error} />
        </div>
      )}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && (
        <Empty>{status ? "No requests with this status." : "No prayer requests yet. They appear here when somebody fills in the form on the website."}</Empty>
      )}
      <div className="flex flex-col gap-4">
        {data?.items.map((prayer) => (
          <article key={prayer._id} className="card p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
              <h2 className="text-lg font-semibold wrap-anywhere">
                {prayer.name}
              </h2>
              {prayer.status === "new" && <Pill tone="solid">New</Pill>}
              {prayer.phone && (
                <a href={`tel:${prayer.phone.replace(/[^\d+]/g, "")}`} className="font-medium text-brand underline underline-offset-4">
                  {prayer.phone}
                </a>
              )}
              {prayer.private && <Pill>Private, do not share</Pill>}
              <span className="text-sm text-muted sm:ml-auto">{formatDate(prayer.createdAt)}</span>
            </div>
            {prayer.need && <p className="mt-1 text-muted">For: {prayer.need}</p>}
            <p className="mt-2 max-w-[70ch] leading-relaxed wrap-anywhere whitespace-pre-wrap">{prayer.request}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label className="text-muted">
                Status{" "}
                <select
                  value={prayer.status}
                  onChange={(e) => act(`/prayers/${prayer._id}`, { method: "PATCH", body: { status: e.target.value } })}
                  className="ml-1 min-h-10 rounded-full border border-box bg-white px-3 text-ink"
                >
                  {FILTERS.slice(1).map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label}
                    </option>
                  ))}
                </select>
              </label>
              <Button
                variant="danger"
                onClick={() => window.confirm(`Delete the request from ${prayer.name}? This cannot be undone.`) && act(`/prayers/${prayer._id}`, { method: "DELETE" })}
              >
                Delete
              </Button>
            </div>
          </article>
        ))}
      </div>
      {data?.pages > 1 && (
        <div className="flex items-center gap-4 pt-6">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-muted">
            Page {page} of {data.pages}
          </span>
          <Button variant="secondary" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </>
  );
}
