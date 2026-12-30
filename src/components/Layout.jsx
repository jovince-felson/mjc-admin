import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAdmin } from "../hooks";
import Icon from "./Icon";
import SearchBox from "./SearchBox";

export default function Layout({ email, newCount, onLogout }) {
  const { schema } = useAdmin();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false); // small screens: the menu lies over the page
  const [narrow, setNarrow] = useState(false); // wide screens: icons only
  const [titleSlot, setTitleSlot] = useState(null);

  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [pathname]);

  const label = narrow ? "lg:sr-only" : "";
  const link = (to, text, icon) => (
    <NavLink
      key={to}
      to={to}
      end={to === "/"}
      title={narrow ? text : undefined}
      className={({ isActive }) =>
        `flex min-h-11 items-center gap-4 rounded-l-full pl-5 text-sm ${isActive ? "menu-tab font-medium text-brand" : "text-white/80 hover:text-white"}`
      }
    >
      <Icon name={icon} />
      <span className={label}>{text}</span>
    </NavLink>
  );

  const toggle = () => (window.matchMedia("(min-width: 64rem)").matches ? setNarrow(!narrow) : setOpen(!open));

  return (
    <div className={`min-h-screen bg-brand lg:grid ${narrow ? "lg:grid-cols-[5rem_minmax(0,1fr)]" : "lg:grid-cols-[15.5rem_minmax(0,1fr)]"}`} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      {open && <div className="fixed inset-0 z-30 bg-ink/50 lg:hidden" onClick={() => setOpen(false)} />}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col overflow-x-hidden overflow-y-auto bg-brand text-white transition-transform lg:visible lg:sticky lg:top-0 lg:h-screen lg:w-auto lg:translate-x-0 ${open ? "" : "invisible -translate-x-full"}`}
      >
        <Link to="/" className="flex items-center gap-3 px-4 pt-5 pb-6">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white">
            <img src="/logo.png" alt="" className="size-9 object-contain" />
          </span>
          <span className={`leading-tight font-semibold ${label}`}>
            Fire Prayer
            <br />
            Vision Ministries
          </span>
        </Link>
        <nav className="pt-2 pb-6 pl-3">
          {link("/", "Dashboard", "home")}
          {link("/prayers", "Prayer requests", "prayers")}
          {Object.entries(schema.collections).map(([name, c]) => link(`/content/${name}`, c.label, name))}
          {link("/settings", schema.settings.label, "settings")}
        </nav>
        <p className={`mt-auto px-6 pb-6 text-xs leading-relaxed text-white/70 ${label}`}>
          Church website admin
          <br />
          Pudukkottai, Tamil Nadu
        </p>
      </aside>

      <div className="min-h-screen min-w-0 bg-page lg:rounded-l-[2rem]">
        <header className="flex flex-wrap items-center gap-x-3 gap-y-3 px-4 pt-4 pb-5 sm:px-7 md:flex-nowrap md:gap-x-5">
          <button type="button" onClick={toggle} aria-label="Menu" aria-expanded={open} className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-lilac">
            <Icon name="menu" className="size-6" />
          </button>
          <h1 ref={setTitleSlot} className="min-w-0 flex-1 truncate text-lg font-semibold sm:text-xl" />
          <div className="order-last flex w-full justify-center md:order-none md:w-72 lg:w-80">
            <SearchBox />
          </div>
          <a href={schema.siteUrl} target="_blank" rel="noopener noreferrer" aria-label="Open the website" title="Open the website" className="hidden size-10 shrink-0 place-items-center rounded-full bg-white text-brand hover:bg-lilac sm:grid">
            <Icon name="globe" />
          </a>
          <Link to="/prayers?status=new" aria-label={`New prayer requests: ${newCount}`} title="New prayer requests" className="relative grid size-10 shrink-0 place-items-center rounded-full bg-white text-brand hover:bg-lilac">
            <Icon name="bell" />
            {newCount > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-violet px-1 text-center text-[0.6875rem] leading-5 font-medium text-white">{newCount}</span>}
          </Link>
          <UserMenu key={pathname} email={email} siteUrl={schema.siteUrl} onLogout={onLogout} />
        </header>
        <main className="px-4 pb-10 sm:px-7">
          <Outlet context={{ titleSlot }} />
        </main>
      </div>
    </div>
  );
}

function UserMenu({ email, siteUrl, onLogout }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const itemClass = "block w-full px-5 py-2.5 text-left hover:bg-lilac focus-visible:bg-lilac";
  return (
    <div ref={box} className="relative" onBlur={(e) => !box.current.contains(e.relatedTarget) && setOpen(false)} onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <button type="button" aria-expanded={open} aria-label="Your account" onClick={() => setOpen(!open)} className="flex items-center gap-3 rounded-full text-left">
        <span className="grid size-10 place-items-center rounded-full bg-brand font-semibold text-white uppercase">{email[0]}</span>
        <span className="hidden leading-tight xl:block">
          <b className="block max-w-36 truncate text-sm font-medium">{email.split("@")[0]}</b>
          <span className="text-xs text-muted">Admin</span>
        </span>
        <Icon name="down" className="hidden size-4 text-muted xl:block" />
      </button>
      {open && (
        <div tabIndex={-1} className="card absolute top-12 right-0 z-40 w-60 overflow-hidden py-2 shadow-xl">
          <p className="truncate px-5 py-2 text-xs text-muted">{email}</p>
          <Link to="/account" className={itemClass}>
            Change password
          </Link>
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" className={itemClass}>
            Open the website
          </a>
          <button type="button" onClick={onLogout} className={itemClass}>
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
