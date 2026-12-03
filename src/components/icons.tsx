import type { SVGProps } from "react";

export type IconName =
  | "briefcase"
  | "calendar"
  | "route"
  | "chat"
  | "building"
  | "arrow"
  | "check"
  | "pin"
  | "clock"
  | "users"
  | "spark"
  | "code"
  | "shield"
  | "chart"
  | "palette"
  | "hand"
  | "mountain"
  | "book"
  | "copy"
  | "external"
  | "lock";

const PATHS: Record<IconName, string[]> = {
  briefcase: [
    "M4 8h16v11a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z",
    "M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2",
    "M4 13h16",
  ],
  calendar: [
    "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z",
    "M8 3v4M16 3v4M3 10h18",
  ],
  route: ["M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M9 16h4a4 4 0 0 0 4-4V8"],
  chat: ["M4 5h16v11H9l-5 4V5z", "M8 9h8M8 12h5"],
  building: ["M4 21V4h10v17", "M14 9h6v12", "M7 8h4M7 12h4M7 16h4M17 13h1M17 17h1"],
  arrow: ["M5 12h14", "M13 6l6 6-6 6"],
  check: ["M20 6L9 17l-5-5"],
  pin: ["M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z", "M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z"],
  clock: ["M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z", "M12 7v5l3 2"],
  users: ["M16 19v-1a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v1", "M9.5 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z", "M21 19v-1a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  spark: ["M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z", "M18 16l.9 2.1L21 19l-2.1.9L18 22l-.9-2.1L15 19l2.1-.9L18 16z"],
  code: ["M8 6l-5 6 5 6", "M16 6l5 6-5 6", "M13 4l-2 16"],
  shield: ["M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6l7-3z", "M9.5 12l1.8 1.8L15 10"],
  chart: ["M4 20V10M10 20V4M16 20v-7M22 20H2"],
  palette: ["M12 21a9 9 0 1 1 9-9c0 2.5-2 3-3.5 3H16a2 2 0 0 0-1 3.7c.5.8 0 2.3-3 2.3z", "M7.5 10.5h.01M10 7.5h.01M14 7.5h.01M16.5 10.5h.01"],
  hand: ["M8 12V5a1.5 1.5 0 0 1 3 0v6", "M11 11V4a1.5 1.5 0 0 1 3 0v7", "M14 11V6a1.5 1.5 0 0 1 3 0v8a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-3l-2-3a1.6 1.6 0 0 1 2.6-1.8L8 15"],
  mountain: ["M3 20h18", "M5 20l6-12 4 7 2-3 4 8", "M9 8l1.5 1.5"],
  book: ["M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 0-2 2V5z", "M8 7h7M8 11h7"],
  copy: ["M9 9h10v10H9z", "M5 15V5h10"],
  external: ["M14 4h6v6", "M20 4l-9 9", "M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"],
  lock: ["M6 11h12v9H6v-9z", "M9 11V8a3 3 0 0 1 6 0v3", "M12 15v2"],
};

export function Icon({
  name,
  className = "size-5",
  ...props
}: { name: IconName; className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      {...props}
    >
      {PATHS[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
