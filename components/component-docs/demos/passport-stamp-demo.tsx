import {
  PassportStamp,
  type PassportStampProps,
} from "@/registry/jiaweing/passport-stamp/passport-stamp";

const STAMPS: (PassportStampProps & { width: string })[] = [
  {
    city: "Tokyo",
    country: "Japan",
    date: "12 Apr 2025",
    shape: "circle",
    ink: "red",
    tilt: -10,
    width: "w-[82%]",
  },
  {
    city: "Seoul",
    country: "South Korea",
    date: "2025",
    shape: "rect-band",
    ink: "blue",
    tilt: 6,
    width: "w-[92%]",
  },
  {
    city: "Bangkok",
    country: "Thailand",
    date: "2024",
    shape: "oval",
    ink: "green",
    tilt: -5,
    width: "w-full",
  },
  {
    city: "Taipei",
    country: "Taiwan",
    date: "2025",
    shape: "hexagon",
    ink: "violet",
    tilt: 9,
    width: "w-[80%]",
  },
  {
    city: "Ho Chi Minh City",
    country: "Vietnam",
    date: "2023",
    shape: "ticket",
    ink: "teal",
    tilt: -7,
    width: "w-[92%]",
  },
  {
    city: "Kyoto",
    country: "Japan",
    date: "2025",
    shape: "triangle",
    ink: "orange",
    tilt: 4,
    width: "w-[80%]",
  },
];

export default function PassportStampDemo() {
  return (
    <div
      className="grid w-full grid-cols-2 place-items-center gap-x-4 gap-y-6 rounded-2xl bg-[#f5efe0] p-6 [--guilloche:rgb(130_105_60/0.08)] sm:grid-cols-3 sm:p-10 dark:bg-[#1d212b] dark:[--guilloche:rgb(210_195_160/0.06)]"
      style={{
        backgroundImage:
          "repeating-radial-gradient(circle at 50% 60%, transparent 0 10px, var(--guilloche) 10px 11px), repeating-linear-gradient(118deg, transparent 0 14px, var(--guilloche) 14px 15px)",
      }}
    >
      {STAMPS.map(({ width, ...stamp }) => (
        <PassportStamp className={width} key={stamp.city} {...stamp} />
      ))}
    </div>
  );
}
