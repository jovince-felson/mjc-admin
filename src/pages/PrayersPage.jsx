import { useEffect, useState } from "react";
import { api } from "../api";
import { Button, Card, ErrorNote, Loading, PageHeader } from "../components/ui";
import { useAdmin, useApi } from "../hooks";

const FILTERS = [
  { id: "", label: "All" },
  { id: "new", label: "New" },
  { id: "praying", label: "Praying" },
  { id: "done", label: "Done" },
];

const formatDate = (iso) => new Date(iso).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });

export default function PrayersPage() {
  const { notify, setNewCount } = useAdmin();
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const { data, error, reload } = useApi(`/prayers?status=${status}&page=${page}`);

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
      <PageHeader title="Prayer requests" help="Sent from the website. Only admins can see these.">
        <div className="flex gap-1 rounded-xl bg-sand p-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={status === f.id}
              onClick={() => {
                setStatus(f.id);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${status === f.id ? "bg-white text-navy-900 shadow-sm" : "text-muted"}`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </PageHeader>

      {error && <ErrorNote error={error} />}
      {!data && !error && <Loading />}
      {data?.items.length === 0 && <Card className="p-10 text-center text-muted">No prayer requests here.</Card>}
      <div className="flex flex-col gap-4">
        {data?.items.map((prayer) => (
          <Card key={prayer._id} className={`p-5 ${prayer.status === "new" ? "border-l-4 border-l-fire" : ""}`}>
            <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
              <b className="text-lg wrap-anywhere text-navy-900">{prayer.name}</b>
              {prayer.phone && (
                <a href={`tel:${prayer.phone.replace(/[^\d+]/g, "")}`} className="font-semibold text-navy-600 underline">
                  {prayer.phone}
                </a>
              )}
              {prayer.private && <span className="rounded-md bg-fire/10 px-2 py-0.5 text-xs font-bold text-fire">ரகசியம் · Private</span>}
              <span className="ml-auto text-sm text-muted">{formatDate(prayer.createdAt)}</span>
            </div>
            <p className="mt-1 text-sm font-semibold text-fire">{prayer.need}</p>
            <p className="mt-2 leading-relaxed wrap-anywhere whitespace-pre-wrap">{prayer.request}</p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="text-sm text-muted">
                Status{" "}
                <select
                  value={prayer.status}
                  onChange={(e) => act(`/prayers/${prayer._id}`, { method: "PATCH", body: { status: e.target.value } })}
                  className="ml-1 rounded-lg border border-line bg-paper px-2.5 py-1.5 font-semibold text-ink"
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
          </Card>
        ))}
      </div>
      {data?.pages > 1 && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <Button variant="secondary" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted">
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
