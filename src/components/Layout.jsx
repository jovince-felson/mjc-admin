import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { useAdmin } from "../hooks";

export default function Layout({ email, newCount, onLogout }) {
  const { schema } = useAdmin();
  const [open, setOpen] = useState(false); // small screens only

  const groups = {};
  for (const [name, collection] of Object.entries(schema.collections)) (groups[collection.group] ??= []).push([name, collection]);

  const link = (to, label, badge) => (
    <NavLink
      key={to}
      to={to}
      end={to === "/"}
      onClick={() => setOpen(false)}
      className={({ isActive }) =>
        `flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? "bg-white/12 text-mint" : "text-white/80 hover:bg-white/8 hover:text-white"}`
      }
    >
      {label}
      {badge > 0 && <span className="rounded-full bg-fire px-2 py-0.5 text-xs font-bold text-white">{badge}</span>}
    </NavLink>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="bg-navy-900 text-white lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto">
        <div className="flex items-center gap-3 p-4">
          <img src="/logo.png" alt="" className="size-10 rounded-full bg-white object-contain p-1" />
          <b className="flex-1">FPVM Admin</b>
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="rounded-lg border border-white/30 px-3 py-1.5 text-sm lg:hidden">
            {open ? "Close" : "Menu"}
          </button>
        </div>
        <nav className={`flex-col gap-0.5 px-3 pb-6 lg:flex ${open ? "flex" : "hidden"}`}>
          {link("/", "Prayer requests", newCount)}
          {Object.entries(groups).map(([group, items]) => (
            <div key={group} className="contents">
              <h2 className="mt-5 mb-1 px-3 text-xs font-bold tracking-wider text-mint/70 uppercase">{group}</h2>
              {items.map(([name, c]) => link(`/content/${name}`, c.label))}
              {group === "Church" && link("/settings", schema.settings.label)}
            </div>
          ))}
          <div className="mt-6 flex flex-col gap-0.5 border-t border-white/10 pt-4">
            <a href={schema.siteUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/8 hover:text-white">
              Open website ↗
            </a>
            {link("/account", "Change password")}
            <button type="button" onClick={onLogout} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-white/80 hover:bg-white/8 hover:text-white">
              Log out
            </button>
            <p className="truncate px-3 pt-2 text-xs text-white/50">{email}</p>
          </div>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-4xl min-w-0 p-5 sm:p-8">
        <Outlet />
      </main>
    </div>
  );
}
