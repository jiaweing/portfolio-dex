"use client";

import type { ComponentType } from "react";
import AchievementTrackerDemo from "./achievement-tracker-demo";
import CountUpDemo from "./count-up-demo";
import ImageLightboxDemo from "./image-lightbox-demo";
import PrintButtonDemo from "./print-button-demo";
import PrintCardDemo from "./print-card-demo";
import PrintToastDemo from "./print-toast-demo";
import StatsBentoDemo from "./stats-bento-demo";
import ThemeToggleDemo from "./theme-toggle-demo";
import TiltCardDemo from "./tilt-card-demo";

// Live previews on /components, keyed by registry item name
export const DEMOS: Record<string, ComponentType> = {
  "print-button": PrintButtonDemo,
  "print-card": PrintCardDemo,
  "print-toast": PrintToastDemo,
  "tilt-card": TiltCardDemo,
  "count-up": CountUpDemo,
  "stats-bento": StatsBentoDemo,
  "image-lightbox": ImageLightboxDemo,
  "theme-toggle": ThemeToggleDemo,
  "achievement-tracker": AchievementTrackerDemo,
};
