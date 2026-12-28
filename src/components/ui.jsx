import { Link } from "react-router-dom";

const VARIANTS = {
  primary: "bg-fire text-white hover:bg-navy-900",
  secondary: "border border-line bg-white text-navy-900 hover:border-navy-900",
  danger: "text-fire hover:bg-fire/10",
};

/** Button, or a link when `to` is given. */
export function Button({ to, variant = "primary", className = "", ...props }) {
  const Tag = to ? Link : "button";
  return (
    <Tag
      {...(to ? { to } : { type: "button" })}
      className={`inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function PageHeader({ title, help, children }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
        {help && <p className="mt-1 text-sm text-muted">{help}</p>}
      </div>
      {children}
    </div>
  );
}

export const Card = ({ className = "", ...props }) => <div className={`rounded-2xl border border-line bg-white ${className}`} {...props} />;

export const Loading = () => <p className="p-8 text-muted">Loading…</p>;

export const ErrorNote = ({ error }) => (
  <p role="alert" className="rounded-xl border border-fire/30 bg-fire/5 px-4 py-3 text-sm text-fire">
    {error.message}
  </p>
);

export const Notice = ({ notice }) => (
  <div role="status" className="fixed bottom-6 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2">
    {notice && (
      <div className={`rounded-xl px-5 py-3 text-sm font-semibold text-white shadow-lg ${notice.isError ? "bg-fire" : "bg-navy-900"}`}>{notice.text}</div>
    )}
  </div>
);

/** Square arrow button for changing the order of a list. */
export const MoveButton = ({ label, ...props }) => (
  <button type="button" aria-label={label} className="grid size-9 place-items-center rounded-lg border border-line hover:border-navy-900 disabled:cursor-not-allowed disabled:opacity-30" {...props} />
);
