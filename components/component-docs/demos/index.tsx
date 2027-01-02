"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";

/* Each demo is its own download. Imported the plain way, every component page
   carried all of them, charts library included: 200 KB of code to show one.
   The server still draws the demo into the page, so it is there from the
   first paint. */
const AchievementTrackerDemo = dynamic(
  () => import("./achievement-tracker-demo")
);
const AppIconTileDemo = dynamic(() => import("./app-icon-tile-demo"));
const BackToTopDemo = dynamic(() => import("./back-to-top-demo"));
const BookShelfDemo = dynamic(() => import("./book-shelf-demo"));
const CodeBlockDemo = dynamic(() => import("./code-block-demo"));
const CommandPaletteDemo = dynamic(() => import("./command-palette-demo"));
const ConfettiDemo = dynamic(() => import("./confetti-demo"));
const ContributionsBandDemo = dynamic(
  () => import("./contributions-band-demo")
);
const CountUpDemo = dynamic(() => import("./count-up-demo"));
const DotLightsDemo = dynamic(() => import("./dot-lights-demo"));
const DragItemDemo = dynamic(() => import("./drag-item-demo"));
const DrawerDemo = dynamic(() => import("./drawer-demo"));
const EffectPickerDemo = dynamic(() => import("./effect-picker-demo"));
const EmberShowerDemo = dynamic(() => import("./ember-shower-demo"));
const ExperienceListDemo = dynamic(() => import("./experience-list-demo"));
const FireworksDemo = dynamic(() => import("./fireworks-demo"));
const FloatingPlayerDemo = dynamic(() => import("./floating-player-demo"));
const GenerativeCoverDemo = dynamic(() => import("./generative-cover-demo"));
const GrowthChartDemo = dynamic(() => import("./growth-chart-demo"));
const GuestbookDemo = dynamic(() => import("./guestbook-demo"));
const HeroSceneDemo = dynamic(() => import("./hero-scene-demo"));
const ImageLightboxDemo = dynamic(() => import("./image-lightbox-demo"));
const LazyMountDemo = dynamic(() => import("./lazy-mount-demo"));
const LinkFaviconDemo = dynamic(() => import("./link-favicon-demo"));
const LiveBannerDemo = dynamic(() => import("./live-banner-demo"));
const MetalPlateDemo = dynamic(() => import("./metal-plate-demo"));
const MobileBottomNavDemo = dynamic(() => import("./mobile-bottom-nav-demo"));
const MonthBarsDemo = dynamic(() => import("./month-bars-demo"));
const PageFrameDemo = dynamic(() => import("./page-frame-demo"));
const PassportStampDemo = dynamic(() => import("./passport-stamp-demo"));
const PhotoPrintDemo = dynamic(() => import("./photo-print-demo"));
const PointerParallaxDemo = dynamic(() => import("./pointer-parallax-demo"));
const PostCalendarDemo = dynamic(() => import("./post-calendar-demo"));
const PrintButtonDemo = dynamic(() => import("./print-button-demo"));
const PrintCardDemo = dynamic(() => import("./print-card-demo"));
const PrintToastDemo = dynamic(() => import("./print-toast-demo"));
const RiseDemo = dynamic(() => import("./rise-demo"));
const RoomDemo = dynamic(() => import("./room-demo"));
const RoomKitDemo = dynamic(() => import("./room-kit-demo"));
const RoomPropDemo = dynamic(() => import("./room-prop-demo"));
const ScrollFadeDemo = dynamic(() => import("./scroll-fade-demo"));
const ScrollProgressDemo = dynamic(() => import("./scroll-progress-demo"));
const SeasonalGarlandDemo = dynamic(() => import("./seasonal-garland-demo"));
const SectionTrailDemo = dynamic(() => import("./section-trail-demo"));
const SetupTableDemo = dynamic(() => import("./setup-table-demo"));
const SnowfallDemo = dynamic(() => import("./snowfall-demo"));
const SparkleBurstDemo = dynamic(() => import("./sparkle-burst-demo"));
const SpringNumberDemo = dynamic(() => import("./spring-number-demo"));
const StackedFaviconsDemo = dynamic(() => import("./stacked-favicons-demo"));
const StatRowDemo = dynamic(() => import("./stat-row-demo"));
const StatsBentoDemo = dynamic(() => import("./stats-bento-demo"));
const StoryViewDemo = dynamic(() => import("./story-view-demo"));
const StyleToggleDemo = dynamic(() => import("./style-toggle-demo"));
const TableOfContentsDemo = dynamic(() => import("./table-of-contents-demo"));
const ThemeToggleDemo = dynamic(() => import("./theme-toggle-demo"));
const TileMapDemo = dynamic(() => import("./tile-map-demo"));
const TiltCardDemo = dynamic(() => import("./tilt-card-demo"));
const TravelTooltipDemo = dynamic(() => import("./travel-tooltip-demo"));
const VinylFigureDemo = dynamic(() => import("./vinyl-figure-demo"));
const VisitorsBoardDemo = dynamic(() => import("./visitors-board-demo"));
const WrappedThemeDemo = dynamic(() => import("./wrapped-theme-demo"));

// Live previews on /components, keyed by registry item name
export const DEMOS: Record<string, ComponentType> = {
  "wrapped-theme": WrappedThemeDemo,
  "style-toggle": StyleToggleDemo,
  "print-button": PrintButtonDemo,
  "print-card": PrintCardDemo,
  "print-toast": PrintToastDemo,
  "tilt-card": TiltCardDemo,
  "count-up": CountUpDemo,
  "stats-bento": StatsBentoDemo,
  "image-lightbox": ImageLightboxDemo,
  "theme-toggle": ThemeToggleDemo,
  "achievement-tracker": AchievementTrackerDemo,
  "setup-table": SetupTableDemo,
  guestbook: GuestbookDemo,
  "seasonal-garland": SeasonalGarlandDemo,
  "generative-cover": GenerativeCoverDemo,
  "passport-stamp": PassportStampDemo,
  "room-kit": RoomKitDemo,
  "vinyl-figure": VinylFigureDemo,
  "room-prop": RoomPropDemo,
  confetti: ConfettiDemo,
  "sparkle-burst": SparkleBurstDemo,
  snowfall: SnowfallDemo,
  fireworks: FireworksDemo,
  "dot-lights": DotLightsDemo,
  "ember-shower": EmberShowerDemo,
  room: RoomDemo,
  "contributions-band": ContributionsBandDemo,
  "tile-map": TileMapDemo,
  "month-bars": MonthBarsDemo,
  "growth-chart": GrowthChartDemo,
  "visitors-board": VisitorsBoardDemo,
  "stat-row": StatRowDemo,
  "metal-plate": MetalPlateDemo,
  "stacked-favicons": StackedFaviconsDemo,
  "photo-print": PhotoPrintDemo,
  "app-icon-tile": AppIconTileDemo,
  "page-frame": PageFrameDemo,
  "hero-scene": HeroSceneDemo,
  "lazy-mount": LazyMountDemo,
  "pointer-parallax": PointerParallaxDemo,
  rise: RiseDemo,
  "section-trail": SectionTrailDemo,
  "scroll-fade": ScrollFadeDemo,
  "spring-number": SpringNumberDemo,
  "drag-item": DragItemDemo,
  "scroll-progress": ScrollProgressDemo,
  "table-of-contents": TableOfContentsDemo,
  "back-to-top": BackToTopDemo,
  "story-view": StoryViewDemo,
  "code-block": CodeBlockDemo,
  "link-favicon": LinkFaviconDemo,
  "post-calendar": PostCalendarDemo,
  "experience-list": ExperienceListDemo,
  "mobile-bottom-nav": MobileBottomNavDemo,
  "effect-picker": EffectPickerDemo,
  "command-palette": CommandPaletteDemo,
  "travel-tooltip": TravelTooltipDemo,
  "floating-player": FloatingPlayerDemo,
  "book-shelf": BookShelfDemo,
  "live-banner": LiveBannerDemo,
  drawer: DrawerDemo,
};
