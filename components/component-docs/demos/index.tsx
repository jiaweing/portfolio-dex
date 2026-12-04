"use client";

import type { ComponentType } from "react";
import AchievementTrackerDemo from "./achievement-tracker-demo";
import ConfettiDemo from "./confetti-demo";
import CountUpDemo from "./count-up-demo";
import DotLightsDemo from "./dot-lights-demo";
import EmberShowerDemo from "./ember-shower-demo";
import FireworksDemo from "./fireworks-demo";
import GenerativeCoverDemo from "./generative-cover-demo";
import GuestbookDemo from "./guestbook-demo";
import ImageLightboxDemo from "./image-lightbox-demo";
import PassportStampDemo from "./passport-stamp-demo";
import PrintButtonDemo from "./print-button-demo";
import PrintCardDemo from "./print-card-demo";
import PrintToastDemo from "./print-toast-demo";
import RoomDemo from "./room-demo";
import RoomKitDemo from "./room-kit-demo";
import RoomPropDemo from "./room-prop-demo";
import SeasonalGarlandDemo from "./seasonal-garland-demo";
import SetupTableDemo from "./setup-table-demo";
import SnowfallDemo from "./snowfall-demo";
import SparkleBurstDemo from "./sparkle-burst-demo";
import StatsBentoDemo from "./stats-bento-demo";
import StyleToggleDemo from "./style-toggle-demo";
import ThemeToggleDemo from "./theme-toggle-demo";
import TiltCardDemo from "./tilt-card-demo";
import VinylFigureDemo from "./vinyl-figure-demo";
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
};
