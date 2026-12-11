"use client";

import type { ComponentType } from "react";
import AchievementTrackerDemo from "./achievement-tracker-demo";
import AppIconTileDemo from "./app-icon-tile-demo";
import BackToTopDemo from "./back-to-top-demo";
import BookShelfDemo from "./book-shelf-demo";
import CodeBlockDemo from "./code-block-demo";
import CommandPaletteDemo from "./command-palette-demo";
import ConfettiDemo from "./confetti-demo";
import ContributionsBandDemo from "./contributions-band-demo";
import CountUpDemo from "./count-up-demo";
import DotLightsDemo from "./dot-lights-demo";
import DragItemDemo from "./drag-item-demo";
import EffectPickerDemo from "./effect-picker-demo";
import EmberShowerDemo from "./ember-shower-demo";
import ExperienceListDemo from "./experience-list-demo";
import FireworksDemo from "./fireworks-demo";
import FloatingPlayerDemo from "./floating-player-demo";
import GenerativeCoverDemo from "./generative-cover-demo";
import GrowthChartDemo from "./growth-chart-demo";
import GuestbookDemo from "./guestbook-demo";
import HeroSceneDemo from "./hero-scene-demo";
import ImageLightboxDemo from "./image-lightbox-demo";
import LazyMountDemo from "./lazy-mount-demo";
import LinkFaviconDemo from "./link-favicon-demo";
import LiveBannerDemo from "./live-banner-demo";
import MetalPlateDemo from "./metal-plate-demo";
import MobileBottomNavDemo from "./mobile-bottom-nav-demo";
import MonthBarsDemo from "./month-bars-demo";
import PageFrameDemo from "./page-frame-demo";
import PassportStampDemo from "./passport-stamp-demo";
import PhotoPrintDemo from "./photo-print-demo";
import PointerParallaxDemo from "./pointer-parallax-demo";
import PostCalendarDemo from "./post-calendar-demo";
import PrintButtonDemo from "./print-button-demo";
import PrintCardDemo from "./print-card-demo";
import PrintToastDemo from "./print-toast-demo";
import RiseDemo from "./rise-demo";
import RoomDemo from "./room-demo";
import RoomKitDemo from "./room-kit-demo";
import RoomPropDemo from "./room-prop-demo";
import ScrollFadeDemo from "./scroll-fade-demo";
import ScrollProgressDemo from "./scroll-progress-demo";
import SeasonalGarlandDemo from "./seasonal-garland-demo";
import SectionTrailDemo from "./section-trail-demo";
import SetupTableDemo from "./setup-table-demo";
import SnowfallDemo from "./snowfall-demo";
import SparkleBurstDemo from "./sparkle-burst-demo";
import SpringNumberDemo from "./spring-number-demo";
import StackedFaviconsDemo from "./stacked-favicons-demo";
import StatRowDemo from "./stat-row-demo";
import StatsBentoDemo from "./stats-bento-demo";
import StoryViewDemo from "./story-view-demo";
import StyleToggleDemo from "./style-toggle-demo";
import TableOfContentsDemo from "./table-of-contents-demo";
import ThemeToggleDemo from "./theme-toggle-demo";
import TileMapDemo from "./tile-map-demo";
import TiltCardDemo from "./tilt-card-demo";
import TravelTooltipDemo from "./travel-tooltip-demo";
import VinylFigureDemo from "./vinyl-figure-demo";
import VisitorsBoardDemo from "./visitors-board-demo";
import WrappedThemeDemo from "./wrapped-theme-demo";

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
};
