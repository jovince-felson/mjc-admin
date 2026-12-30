import { useEffect, useRef, useState } from "react";

const SERIES = [
  { id: "received", label: "Received", color: "var(--color-violet)" },
  { id: "done", label: "Prayer done", color: "var(--color-green)" },
];
const DAY = 24 * 60 * 60 * 1000;
const RANGES = { weeks: "Last 10 weeks", months: "Last 12 months" };

const format = (date, options) => date.toLocaleDateString("en-IN", { timeZone: "UTC", ...options });

/** Adds the days up to weeks or months; the last one is the current one. Days are handled as UTC dates. */
function group(days, range) {
  const today = new Date(new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" }));
  const parts =
    range === "weeks"
      ? Array.from({ length: 10 }, (_, i) => {
          const from = new Date(today - ((9 - i) * 7 + 6) * DAY);
          const last = new Date(+from + 6 * DAY);
          const short = { day: "numeric", month: "short" };
          return { from, to: new Date(+from + 7 * DAY), tick: format(from, short), name: `${format(from, short)} to ${format(last, short)}` };
        })
      : Array.from({ length: 12 }, (_, i) => {
          const month = (k) => new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 11 + k, 1));
          return { from: month(i), to: month(i + 1), tick: format(month(i), { month: "short" }), name: format(month(i), { month: "long", year: "numeric" }) };
        });
  return parts.map((part) => {
    const inside = days.filter((d) => new Date(d.day) >= part.from && new Date(d.day) < part.to);
    return { ...part, received: inside.reduce((sum, d) => sum + d.received, 0), done: inside.reduce((sum, d) => sum + d.done, 0) };
  });
}

/** Round steps for whole numbers, four or five lines at most. */
function ticksFor(max) {
  const power = 10 ** Math.floor(Math.log10(Math.max(max, 1)));
  const step = Math.max(1, [0.2, 0.5, 1, 2, 5].map((k) => k * power).find((s) => s >= 1 && max / s <= 4) ?? power);
  return Array.from({ length: Math.max(2, Math.ceil(max / step)) + 1 }, (_, i) => i * step);
}

const HEIGHT = 250;
const PAD = { top: 14, right: 18, bottom: 30, left: 34 };

export default function PrayerChart({ days }) {
  const [range, setRange] = useState("weeks");
  const [shown, setShown] = useState({ received: true, done: true });
  const [active, setActive] = useState(null);
  const [width, setWidth] = useState(600);
  const frame = useRef(null);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  const data = group(days, range);
  const series = SERIES.filter((s) => shown[s.id]);
  const ticks = ticksFor(Math.max(0, ...data.flatMap((d) => series.map((s) => d[s.id]))));
  const x = (i) => PAD.left + (i * (width - PAD.left - PAD.right)) / (data.length - 1);
  const y = (v) => HEIGHT - PAD.bottom - (v * (HEIGHT - PAD.top - PAD.bottom)) / ticks.at(-1);
  // Level at every point, so the curve never swings above or below the real numbers
  const curve = (id) =>
    data.map((d, i) => (i ? `C${(x(i - 1) + x(i)) / 2},${y(data[i - 1][id])} ${(x(i - 1) + x(i)) / 2},${y(d[id])} ${x(i)},${y(d[id])}` : `M${x(0)},${y(d[id])}`)).join("");
  const everyTick = Math.ceil(data.length / Math.max(2, Math.floor(width / 58)));

  const point = (e) => {
    const at = e.clientX - frame.current.getBoundingClientRect().left;
    setActive(Math.max(0, Math.min(data.length - 1, Math.round(((at - PAD.left) / (width - PAD.left - PAD.right)) * (data.length - 1)))));
  };
  const onKeyDown = (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setActive((i) => Math.max(0, Math.min(data.length - 1, (i ?? data.length - 1) + step)));
  };

  return (
    <section className="card p-5">
      <div className="mb-4 flex flex-wrap items-center gap-x-6 gap-y-3">
        <h2 className="mr-auto font-semibold">Prayer requests over time</h2>
        {SERIES.map((s) => (
          <label key={s.id} className="flex cursor-pointer items-center gap-2 text-sm">
            <svg width="16" height="4" aria-hidden="true">
              <rect width="16" height="4" rx="2" fill={s.color} />
            </svg>
            {s.label}
            <input type="checkbox" role="switch" checked={shown[s.id]} onChange={(e) => setShown({ ...shown, [s.id]: e.target.checked })} className="peer sr-only" />
            <span className="relative h-3.5 w-8 rounded-full bg-[#cfcbdb] transition-colors peer-checked:bg-[#c9bdf5] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-violet after:absolute after:-top-0.5 after:left-0 after:size-4.5 after:rounded-full after:bg-muted after:transition-transform peer-checked:after:translate-x-3.5 peer-checked:after:bg-brand" />
          </label>
        ))}
        <select
          aria-label="Period"
          value={range}
          onChange={(e) => {
            setRange(e.target.value);
            setActive(null);
          }}
          className="min-h-9 rounded-full border border-rule bg-white px-3 text-sm"
        >
          {Object.entries(RANGES).map(([id, label]) => (
            <option key={id} value={id}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div
        ref={frame}
        role="group"
        tabIndex={0}
        aria-label="Chart. Use the left and right arrow keys to read the numbers."
        className="relative touch-pan-y rounded"
        onPointerMove={point}
        onPointerDown={point}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={onKeyDown}
      >
        <svg width={width} height={HEIGHT} aria-hidden="true" className="block">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke="var(--color-rule)" />
              <text x={PAD.left - 12} y={y(t) + 4} textAnchor="end" className="fill-muted text-xs">
                {t}
              </text>
            </g>
          ))}
          {data.map((d, i) => (data.length - 1 - i) % everyTick === 0 && (
            <text key={i} x={x(i)} y={HEIGHT - 8} textAnchor={i === data.length - 1 ? "end" : "middle"} dx={i === data.length - 1 ? 14 : 0} className="fill-muted text-xs">
              {d.tick}
            </text>
          ))}
          {active !== null && <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke="var(--color-box)" strokeDasharray="4 4" />}
          {series.map((s) => (
            <path key={s.id} d={curve(s.id)} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" />
          ))}
          {active !== null && series.map((s) => <circle key={s.id} cx={x(active)} cy={y(data[active][s.id])} r="6" fill={s.color} stroke="white" strokeWidth="3" />)}
        </svg>
        {active !== null && series.length > 0 && (
          <div
            role="status"
            className="pointer-events-none absolute top-2 w-48 rounded-xl bg-white p-3 text-sm shadow-xl"
            style={{ left: x(active) > width / 2 ? x(active) - 206 : x(active) + 14 }}
          >
            <p className="mb-1.5 text-xs text-muted">{data[active].name}</p>
            {series.map((s) => (
              <p key={s.id} className="flex items-center gap-2">
                <span className="h-1 w-4 rounded-full" style={{ background: s.color }} />
                <b className="font-semibold">{data[active][s.id]}</b> <span className="text-muted">{s.label}</span>
              </p>
            ))}
          </div>
        )}
      </div>

      <details className="mt-2 text-sm">
        <summary className="w-fit cursor-pointer text-muted hover:text-brand">Show the numbers</summary>
        <table className="mt-2 w-full max-w-md text-left tabular-nums">
          <thead className="text-muted">
            <tr>
              <th className="py-1 font-medium">{range === "weeks" ? "Week" : "Month"}</th>
              {SERIES.map((s) => (
                <th key={s.id} className="py-1 text-right font-medium">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.name} className="border-t border-rule">
                <td className="py-1">{d.name}</td>
                <td className="text-right">{d.received}</td>
                <td className="text-right">{d.done}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}
