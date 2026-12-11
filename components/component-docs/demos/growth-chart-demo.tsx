"use client";

import Image from "next/image";
import {
  PLATFORM_CONFIG,
  PLATFORMS,
  socialGrowthData,
} from "@/data/social-growth";
import {
  GrowthChart,
  type GrowthPoint,
  type GrowthSeries,
  GrowthTotals,
} from "@/registry/jiaweing/growth-chart/growth-chart";

// The follower counts of the site's own growth page, one point a day
const series: GrowthSeries[] = PLATFORMS.map((platform) => {
  const { label, color, logo, invertOnDark } = PLATFORM_CONFIG[platform];
  return {
    key: platform,
    label,
    color,
    icon: (
      <Image
        alt=""
        className={invertOnDark ? "dark:invert" : undefined}
        height={12}
        src={logo}
        width={12}
      />
    ),
  };
});

const data: GrowthPoint[] = socialGrowthData.map((snap) => {
  const point: GrowthPoint = { label: `Day ${snap.day}` };
  for (const platform of PLATFORMS) {
    point[platform] = snap[platform];
  }
  return point;
});

export default function GrowthChartDemo() {
  return (
    <div className="w-full rounded-3xl bg-card p-4 shadow-sm sm:p-6">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="font-semibold text-sm">Followers, day by day</p>
        <p className="text-muted-foreground text-xs">
          {data.length} days from 4 May 2026
        </p>
      </div>
      <GrowthChart
        data={data}
        defaultHidden={["twitch"]}
        height={240}
        series={series}
        showLabels={false}
      />
      <GrowthTotals className="mt-4" data={data} from={0} series={series} />
      <p className="mt-3 text-muted-foreground text-xs">
        The small figures are the change since day 1. Twitch starts switched off
        so the smaller lines keep their shape.
      </p>
    </div>
  );
}
