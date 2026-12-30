import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import { imageSrc } from "../components/ImageField";
import PrayerChart from "../components/PrayerChart";
import { Button, Empty, ErrorNote, Loading, PageHeader, Pill } from "../components/ui";
import { useAdmin, useApi } from "../hooks";
import { formatDate } from "../formatDate";

export default function DashboardPage() {
  const { data, error } = useApi("/dashboard");
  return (
    <>
      <PageHeader title="Dashboard" />
      {error && <ErrorNote error={error} />}
      {!data && !error && <Loading />}
      {data && (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            <Tile to="/prayers?status=new" icon="prayers" color="bg-violet" label="New prayer requests" value={data.prayers.new} />
            <Tile to="/content/times" icon="times" color="bg-blue" label="Worship times" value={data.counts.times} />
            <Tile to="/content/testimonies" icon="testimonies" color="bg-green" label="Testimonies" value={data.counts.testimonies} />
            <Tile to="/content/branches" icon="branches" color="bg-lime" label="Branch churches" value={data.counts.branches} />
          </div>
          <div className="grid items-start gap-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
            <Church prayers={data.prayers} changes={data.changes} />
            <div className="flex min-w-0 flex-col gap-6">
              <PrayerChart days={data.days} />
              <NewPrayers />
            </div>
          </div>
          <Branches />
        </div>
      )}
    </>
  );
}

const Tile = ({ to, icon, color, label, value }) => (
  <Link to={to} className={`flex flex-col justify-between gap-3 rounded-2xl p-4 text-white sm:flex-row sm:items-center transition-transform hover:-translate-y-0.5 ${color}`}>
    <span className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/50">
      <Icon name={icon} className="size-6" />
    </span>
    <span className="min-w-0 sm:text-right">
      <span className="block text-sm leading-snug font-medium">{label}</span>
      <b className="block text-3xl leading-tight font-semibold">{value}</b>
    </span>
  </Link>
);

const STATUSES = [
  { id: "new", label: "New", color: "var(--color-orange)" },
  { id: "praying", label: "Praying", color: "var(--color-violet)" },
  { id: "done", label: "Done", color: "var(--color-green)" },
];

function Church({ prayers, changes }) {
  const { schema } = useAdmin();
  const total = STATUSES.reduce((sum, s) => sum + prayers[s.id], 0);
  return (
    <section className="card">
      <div className="px-4 pt-6 pb-5 text-center">
        <span className="mx-auto grid size-24 place-items-center rounded-full border-4 border-brand">
          <img src="/logo.png" alt="" className="size-16 object-contain" />
        </span>
        <h2 className="mt-3 font-semibold">Fire Prayer Vision Ministries</h2>
        <p className="text-sm text-muted">Pudukkottai</p>
        <div className="mt-5 flex justify-around">
          {STATUSES.map((s) => (
            <Ring key={s.id} to={`/prayers?status=${s.id}`} label={s.label} color={s.color} share={total ? prayers[s.id] / total : 0} />
          ))}
        </div>
        <p className="mt-3 text-xs text-muted">{total === 1 ? "1 prayer request" : `${total} prayer requests`} in all</p>
      </div>
      <div className="border-t border-rule px-5 py-5">
        <h2 className="mb-3 font-semibold">Recent changes</h2>
        {!changes.length && <p className="text-sm text-muted">When you change the website here, it is listed in this place.</p>}
        <ul className="flex flex-col gap-3.5">
          {changes.map((c) => (
            <li key={c.id}>
              <Link to={`/content/${c.collection}/${c.id}`} className="group flex gap-3">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-lilac text-brand">
                  <Icon name={c.collection} className="size-4.5" />
                </span>
                <span className="min-w-0 text-sm leading-snug">
                  <span className="block truncate font-medium group-hover:text-brand">{c.title || "(no title)"}</span>
                  <span className="block truncate text-xs text-muted">{schema.collections[c.collection].label}</span>
                  <span className="block text-xs text-muted">{formatDate(c.updatedAt)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Ring({ to, label, color, share }) {
  const around = 2 * Math.PI * 23;
  return (
    <Link to={to} className="text-xs hover:text-brand">
      <span className="relative mb-1.5 grid size-14 place-items-center">
        <svg viewBox="0 0 56 56" aria-hidden="true" className="absolute inset-0 -rotate-90">
          <circle cx="28" cy="28" r="23" fill="none" stroke="var(--color-rule)" strokeWidth="7" />
          {share > 0 && <circle cx="28" cy="28" r="23" fill="none" stroke={color} strokeWidth="7" strokeDasharray={`${share * around} ${around}`} />}
        </svg>
        <b className="font-semibold">{Math.round(share * 100)}%</b>
      </span>
      {label}
    </Link>
  );
}

const SectionHead = ({ title, to, label }) => (
  <div className="mb-3 flex items-center justify-between gap-4">
    <h2 className="font-semibold">{title}</h2>
    <Button to={to} variant="secondary" className="min-h-9 text-sm">
      {label}
    </Button>
  </div>
);

function NewPrayers() {
  const { data, error } = useApi("/prayers?status=new");
  return (
    <section>
      <SectionHead title="New prayer requests" to="/prayers" label="View all" />
      {error && <ErrorNote error={error} />}
      {data?.items.length === 0 && <Empty>No new requests. You have looked at all of them.</Empty>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data?.items.slice(0, 3).map((p) => (
          <Link key={p._id} to="/prayers?status=new" className="card flex flex-col p-5 transition-shadow hover:shadow-lg">
            <span className="text-xs text-muted">{formatDate(p.createdAt)}</span>
            <b className="mt-1 truncate font-semibold">{p.name}</b>
            <span className="mt-2 mb-4 line-clamp-3 text-sm leading-relaxed wrap-anywhere text-muted">{p.request}</span>
            <span className="mt-auto flex items-center justify-between gap-2">
              {p.need ? <Pill>{p.need}</Pill> : <span />}
              {p.private && <span className="text-xs font-medium">Private</span>}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Branches() {
  const { schema } = useAdmin();
  const { data, error } = useApi("/collections/branches");
  return (
    <section>
      <SectionHead title="Branch churches" to="/content/branches" label="View all" />
      {error && <ErrorNote error={error} />}
      {data?.length === 0 && <Empty>No branch here yet.</Empty>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {data?.slice(0, 8).map((b) => (
          <Link key={b._id} to={`/content/branches/${b._id}`} className="card flex items-center gap-3 p-4 transition-shadow hover:shadow-lg">
            {b.photo ? (
              <img src={imageSrc(b.photo, schema.siteUrl)} alt="" className="size-12 shrink-0 rounded-xl bg-lilac object-cover" />
            ) : (
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-lilac text-brand">
                <Icon name="branches" className="size-6" />
              </span>
            )}
            <span className="min-w-0">
              <b className="block truncate font-semibold">{b.ta}</b>
              <span className="block truncate text-sm text-muted">{b.pastorName || b.en}</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
