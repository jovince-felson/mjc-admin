import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAdmin } from "../hooks";
import Icon from "./Icon";

/** Finds pages of the panel and entries of the website by name. */
export default function SearchBox() {
  const { schema } = useAdmin();
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);
  const [entries, setEntries] = useState([]);
  const box = useRef(null);

  const pages = [
    { to: "/", title: "Dashboard" },
    { to: "/prayers", title: "Prayer requests" },
    ...Object.entries(schema.collections).map(([name, c]) => ({ to: `/content/${name}`, title: c.label })),
    { to: "/settings", title: schema.settings.label },
    { to: "/account", title: "Change password" },
  ];

  // Loaded again each time the box is used, so new entries are found too
  const load = async () => {
    setOpen(true);
    try {
      const lists = await Promise.all(
        Object.entries(schema.collections).map(async ([name, c]) =>
          (await api(`/collections/${name}`)).map((item) => ({
            to: `/content/${name}/${item._id}`,
            title: item[c.titleField] || "(no title)",
            place: c.label,
            words: Object.values(item).filter((v) => typeof v === "string").join(" ").toLowerCase(),
          })),
        ),
      );
      setEntries(lists.flat());
    } catch {
      // The pages can still be found
    }
  };

  const query = text.trim().toLowerCase();
  const results = query && [...pages.filter((p) => p.title.toLowerCase().includes(query)), ...entries.filter((e) => e.words.includes(query))].slice(0, 8);

  const go = (to) => {
    setText("");
    setOpen(false);
    document.activeElement?.blur();
    navigate(to);
  };

  return (
    <form
      ref={box}
      role="search"
      className="relative w-full md:max-w-xs"
      onSubmit={(e) => {
        e.preventDefault();
        if (results?.length) go(results[0].to);
      }}
      onFocus={() => !open && load()}
      onBlur={(e) => !box.current.contains(e.relatedTarget) && setOpen(false)}
      onKeyDown={(e) => e.key === "Escape" && setText("")}
    >
      <input
        type="search"
        aria-label="Search"
        placeholder="Search something here…"
        value={text}
        onChange={(e) => setText(e.target.value)}
        className="h-10 w-full rounded-full bg-[#e3e1ea] pr-11 pl-5 text-sm placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      <Icon name="search" className="pointer-events-none absolute top-2.5 right-4 size-5 text-muted" />
      {open && results && (
        <ul className="card absolute inset-x-0 top-12 z-40 overflow-hidden py-2 shadow-xl">
          {results.map((r) => (
            <li key={r.to}>
              <button type="button" onClick={() => go(r.to)} className="block w-full px-5 py-2 text-left hover:bg-lilac focus-visible:bg-lilac">
                <span className="block truncate font-medium">{r.title}</span>
                {r.place && <span className="block text-xs text-muted">{r.place}</span>}
              </button>
            </li>
          ))}
          {!results.length && <li className="px-5 py-2 text-muted">Nothing found.</li>}
        </ul>
      )}
    </form>
  );
}
