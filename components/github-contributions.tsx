"use client";

import { format } from "date-fns";
import { LoaderIcon } from "lucide-react";
import { use } from "react";
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "@/components/contribution-graph";
import type { Activity } from "@/components/contribution-graph/types";
import {
  TravelTooltip,
  TravelTrigger,
  useTravelTooltip,
} from "@/components/ui/travel-tooltip";
import { useContribPalette } from "@/hooks/use-contrib-palette";
import { cn } from "@/lib/utils";

export function GitHubContributions({
  contributions,
  githubProfileUrl,
  hideLabels = false,
  blockSize = 11,
  blockMargin = 3,
  className,
}: {
  contributions: Promise<Activity[]>;
  githubProfileUrl: string;
  hideLabels?: boolean;
  blockSize?: number;
  blockMargin?: number;
  className?: string;
}) {
  const data = use(contributions);
  // One tooltip for every day, gliding from square to square
  const dayTip = useTravelTooltip();
  const { solid } = useContribPalette();
  // Seasonal colours ride on CSS variables picked up in app/styles/seasonal.css
  const seasonalStyle = solid
    ? ({
        "--contrib-1": solid[0],
        "--contrib-2": solid[1],
        "--contrib-3": solid[2],
        "--contrib-4": solid[3],
      } as React.CSSProperties)
    : undefined;

  return (
    <ContributionGraph
      blockMargin={blockMargin}
      blockRadius={2}
      blockSize={blockSize}
      className={cn("mx-auto py-2", className)}
      data={data}
      data-contrib-seasonal={solid ? "" : undefined}
      style={seasonalStyle}
    >
      <ContributionGraphCalendar
        className="no-scrollbar px-2"
        hideMonthLabels={hideLabels}
        title="GitHub Contributions"
      >
        {({ activity, dayIndex, weekIndex }) => (
          <TravelTrigger
            handle={dayTip}
            label={`${activity.count} contribution${activity.count === 1 ? "" : "s"} on ${format(new Date(activity.date), "dd.MM.yyyy")}`}
            render={
              <g>
                <ContributionGraphBlock
                  activity={activity}
                  dayIndex={dayIndex}
                  weekIndex={weekIndex}
                />
              </g>
            }
          />
        )}
      </ContributionGraphCalendar>
      <TravelTooltip className="font-normal font-sans" handle={dayTip} />

      {!hideLabels && (
        <ContributionGraphFooter className="px-2">
          <ContributionGraphTotalCount>
            {({ totalCount, year }) => (
              <div className="text-muted-foreground">
                {totalCount.toLocaleString("en")} contributions in {year} on{" "}
                <a
                  className="link-underline text-foreground"
                  href={githubProfileUrl}
                  rel="noopener"
                  target="_blank"
                >
                  GitHub
                </a>
                .
              </div>
            )}
          </ContributionGraphTotalCount>

          <ContributionGraphLegend />
        </ContributionGraphFooter>
      )}
    </ContributionGraph>
  );
}

export function GitHubContributionsFallback() {
  return (
    <div className="flex h-40.5 w-full items-center justify-center">
      <LoaderIcon className="animate-spin text-muted-foreground" />
    </div>
  );
}
