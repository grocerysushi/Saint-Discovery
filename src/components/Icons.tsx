const paths = {
  home: "M3 10l9-8 9 8v11h-7v-7h-4v7H3Z",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  arrow: "M3 12h17m-7-7 7 7-7 7",
  bookmark: "M5 4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v18l-7-5-7 5Z",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2",
  book: "M12 6C9 4 6 3 2 4v15q5-1.5 10 1 5-2.5 10-1V4q-5-1-10 2Zm0 0v14",
  sun: "M2 18h20M6 18a6 6 0 1 1 12 0M12 3v5M2 8l3.3 3.3M22 8l-3.3 3.3M6.5 5l1.2 2.8M17.5 5l-1.2 2.8M2 13l1.7.7M22 13l-1.7.7M6 21h12",
  compass: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.6 7.4l-3 6.2-6.2 3 3-6.2Z",
  calendar: "M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1M7 17h1m3 0h1",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19 19 5",
  chevron: "M5 9l7 7 7-7",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0ZM16 16l5 5",
  cross: "M10 2h4v5h6v4h-6v11h-4V11H4V7h6Z",
  heart: "M12 21 3.6 12.4C-1 7.4 6.1-.7 12 6.1 17.9-.7 25 7.4 20.4 12.4Z",
  check: "M4 12l5 5L20 6",
  list: "M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5",
};

export function Icon({ name, size = 20, filled = false }: {
  name: keyof typeof paths;
  size?: number;
  filled?: boolean;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={filled ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}

export function SunCross() {
  return (
    <svg viewBox="0 0 52 52" width="46" height="46" fill="none" aria-hidden="true">
      {Array.from({ length: 32 }, (_, i) => (
        <path key={i} d={i % 2 ? "M26 5v7" : "M26 1v10"} stroke="#b38239" strokeWidth="1.3" transform={`rotate(${i * 11.25} 26 25)`} />
      ))}
      <circle cx="26" cy="25" r="12.5" stroke="#b38239" />
      <path d="M23.2 11h5.6l-.85 9.2L37 19.5v5.3l-9-.6.8 17.8h-5.6l.8-17.8-9 .6v-5.3l9.05.7Z" fill="currentColor" stroke="var(--color-night)" />
    </svg>
  );
}
