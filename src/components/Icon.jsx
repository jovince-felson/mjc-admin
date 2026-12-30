const PATHS = {
  home: "M4 11l8-7 8 7v9h-5v-6H9v6H4z",
  prayers: "M4 5h16v11H9l-5 4zM8 9h8M8 12.5h5",
  worship: "M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v5H4zM14 15h6v5h-6z",
  times: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM12 8v4.5l3 2",
  slides: "M3.5 5h17v14h-17zM4 16l5-5 4 4 2.5-2.5L20 17M15.5 8.5v.01",
  sermons: "M3.5 5h17v14h-17zM10 9l5 3-5 3z",
  streams: "M12 11v.01M8.5 14.5a5 5 0 0 1 0-7M15.5 14.5a5 5 0 0 0 0-7M5.5 17.5a9.2 9.2 0 0 1 0-13M18.5 17.5a9.2 9.2 0 0 0 0-13M12 14v6",
  testimonies: "M12 19.5S4 15 4 9.5A4.2 4.2 0 0 1 12 7.5a4.2 4.2 0 0 1 8 2C20 15 12 19.5 12 19.5z",
  branches: "M12 2.5v5M10 4.5h4M12 7.5l5 4V20H7v-8.5zM7 14l-3.5 2v4H7M17 14l3.5 2v4H17M10.5 20v-4h3v4",
  settings: "M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4",
  menu: "M4 6h16M4 12h11M4 18h16",
  search: "M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5L20.5 20.5",
  bell: "M6 16V10.5a6 6 0 0 1 12 0V16l1.5 2h-15zM10 20.5h4",
  globe: "M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17zM3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17",
  close: "M6 6l12 12M18 6L6 18",
  down: "M7 10l5 5 5-5",
};

export default function Icon({ name, className = "size-5" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>
      <path d={PATHS[name] ?? PATHS.worship} />
    </svg>
  );
}
