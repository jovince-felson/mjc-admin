import { createPortal } from "react-dom";
import { Link, useOutletContext } from "react-router-dom";

const VARIANTS = {
  primary: "bg-brand px-5 text-white hover:bg-brand-dark",
  secondary: "border border-brand bg-white px-5 text-brand hover:bg-lilac",
  danger: "px-3 text-red hover:bg-red/10",
};

/** Button, or a link when `to` is given. */
export function Button({ to, variant = "primary", className = "", ...props }) {
  const Tag = to ? Link : "button";
  return (
    <Tag
      {...(to ? { to } : { type: "button" })}
      className={`inline-flex min-h-10 items-center justify-center rounded-full py-1.5 font-medium whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

/** Puts the title in the bar at the top (see Layout); the help text and the buttons stay on the page. */
export function PageHeader({ title, help, children }) {
  const { titleSlot } = useOutletContext();
  return (
    <>
      {titleSlot && createPortal(title, titleSlot)}
      {(help || children) && (
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
          <p className="max-w-[65ch] min-w-0 text-muted">{help}</p>
          {children}
        </div>
      )}
    </>
  );
}

/** Shown in place of a list without entries. */
export const Empty = ({ children }) => <div className="card px-6 py-8 text-muted">{children}</div>;

const TONES = { lilac: "bg-lilac text-brand", grey: "bg-page text-muted", solid: "bg-violet text-white" };
export const Pill = ({ tone = "lilac", children }) => <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${TONES[tone]}`}>{children}</span>;

export const HiddenMark = () => <Pill tone="grey">Hidden</Pill>;

export const Loading = () => <p className="py-8 text-muted">Loading…</p>;

export const ErrorNote = ({ error }) => (
  <p role="alert" className="max-w-[65ch] font-medium text-red">
    {error.message}
  </p>
);

export const Notice = ({ notice }) => (
  <div role="status" className="pointer-events-none fixed inset-x-4 bottom-20 z-50 flex justify-center sm:bottom-6">
    {notice && <div className={`rounded-xl px-5 py-3 font-medium text-white shadow-lg ${notice.isError ? "bg-red" : "bg-ink"}`}>{notice.text}</div>}
  </div>
);

/** Arrow button for changing the order of a list. */
export const MoveButton = ({ label, ...props }) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    className="grid size-9 place-items-center rounded-full text-lg text-brand hover:bg-lilac disabled:cursor-not-allowed disabled:opacity-25"
    {...props}
  />
);
