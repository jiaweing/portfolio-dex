"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import {
  type StorySlide,
  StoryView,
} from "@/registry/jiaweing/story-view/story-view";

type Moment = {
  id: string;
  group: string;
  title: string;
  /** The colour behind the picture, and the whole slide when there is none */
  tint: string;
  stat?: string;
  note?: string;
  image?: string;
  position?: string;
};

// Moments from the site's 2025 Wrapped
const MOMENTS: Moment[] = [
  {
    id: "cities",
    group: "Travel",
    stat: "25",
    title: "Cities Visited",
    tint: "bg-emerald-950",
    image: "/images/wrapped/cities.jpg",
  },
  {
    id: "wonders",
    group: "Travel",
    stat: "1/7",
    title: "Wonders of the World",
    note: "The Colosseum",
    tint: "bg-amber-950",
    image: "/images/wrapped/colosseum.jpg",
  },
  {
    id: "flight",
    group: "Travel",
    stat: "18h",
    title: "Took my longest flight",
    tint: "bg-blue-950",
    image: "/images/wrapped/flight.jpg",
    position: "50% 65%",
  },
  {
    id: "eiffel",
    group: "Travel",
    title: "Saw the Eiffel Tower",
    tint: "bg-yellow-950",
    image: "/images/wrapped/eiffel.jpg",
    position: "50% 10%",
  },
  {
    id: "commits",
    group: "Milestones",
    stat: "2.1k",
    title: "Commits Pushed",
    tint: "bg-emerald-900",
  },
];

function MomentSlide({ moment }: { moment: Moment }) {
  return (
    <div
      className={cn(
        "relative flex h-full flex-col justify-end px-5 pb-12",
        moment.tint
      )}
    >
      {moment.image ? (
        // biome-ignore lint/performance/noImgElement: a plain image, so the demo needs no framework part
        <img
          alt=""
          className="absolute inset-0 size-full object-cover opacity-60"
          src={moment.image}
          style={{ objectPosition: moment.position }}
        />
      ) : null}
      <div className="absolute inset-0 bg-linear-to-b from-black/40 via-transparent to-black/80" />
      <div className="relative">
        {moment.stat ? (
          <p className="font-bold text-6xl text-white tracking-tighter">
            {moment.stat}
          </p>
        ) : null}
        <p className="mt-1 font-bold text-2xl text-white leading-tight">
          {moment.title}
        </p>
        {moment.note ? (
          <p className="mt-1 text-white/90">{moment.note}</p>
        ) : null}
      </div>
    </div>
  );
}

const SLIDES: StorySlide[] = MOMENTS.map((moment) => ({
  id: moment.id,
  content: <MomentSlide moment={moment} />,
}));

export default function StoryViewDemo() {
  const [index, setIndex] = useState(0);

  return (
    // `contained` keeps the story in this box. Without it, it covers the screen.
    <div className="h-[28rem] w-full max-w-[16rem] overflow-hidden rounded-3xl shadow-lg">
      <StoryView
        contained
        duration={4000}
        footer="2025 Wrapped"
        header={
          <span className="font-medium text-white">
            {MOMENTS[index]?.group}
          </span>
        }
        loop
        onIndexChange={setIndex}
        slides={SLIDES}
      />
    </div>
  );
}
