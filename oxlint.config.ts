import { defineConfig } from "oxlint";

// Design system rules for the components people install from /ui. Biome
// (ultracite) still checks the code itself, so the rules built into oxlint
// are off. The script registry:lint only passes registry/jiaweing.
export default defineConfig({
  jsPlugins: ["@shadcn/lint"],
  categories: { correctness: "off" },
  rules: {
    "shadcn/no-unknown-classes": [
      "error",
      {
        // Classes from the <style> a component brings along
        allow: [
          "drag-item-root",
          "hs-*",
          "jw-*",
          "live-window",
          "mtl-*",
          "sg-*",
          "story-view-*",
          "travel-tip-*",
        ],
      },
    ],
    "shadcn/require-static-classes": "error",
    "shadcn/no-raw-colors": "error",
    "shadcn/no-inline-styles": "error",
    // Only fixed colors such as bg-[#333] are stopped. Exact sizes, corners
    // and shadows are part of these designs, and the named steps follow the
    // theme of the project, so a swap would change the look there.
    "shadcn/no-arbitrary-values": [
      "error",
      {
        allow: [
          "layout",
          "spacing",
          "typography",
          "shape",
          "effects",
          "motion",
          // A gradient, or a background the user passes in
          "[background:*]",
        ],
      },
    ],
    // Off, as the docs of the rule say for a component folder: it stops pages
    // from restyling components, and these files are the components.
    "shadcn/no-restyle": "off",
  },
  overrides: [
    {
      // Each ships its own <style>, so keyframes and effects arrive with the
      // one file a user installs. The rule has no exception for <style>.
      files: [
        "registry/jiaweing/code-block/code-block.tsx",
        "registry/jiaweing/contributions-band/contributions-band.tsx",
        "registry/jiaweing/drag-item/drag-item.tsx",
        "registry/jiaweing/hero-scene/hero-scene.tsx",
        "registry/jiaweing/live-banner/live-window.tsx",
        "registry/jiaweing/metal-plate/metal-plate.tsx",
        "registry/jiaweing/month-bars/month-bars.tsx",
        "registry/jiaweing/seasonal-garland/seasonal-garland.tsx",
        "registry/jiaweing/story-view/story-view.tsx",
        "registry/jiaweing/tile-map/tile-map.tsx",
        "registry/jiaweing/travel-tooltip/travel-tooltip.tsx",
        "registry/jiaweing/visitors-board/visitors-board.tsx",
      ],
      rules: { "shadcn/no-inline-styles": "off" },
    },
    {
      // The 3D parts put a canvas in a plain box and share its inline size
      files: ["registry/jiaweing/room/**"],
      rules: { "shadcn/no-inline-styles": "off" },
    },
    {
      // Motion moves the notes through these style values
      files: ["registry/jiaweing/guestbook/guestbook.tsx"],
      rules: {
        "shadcn/no-inline-styles": [
          "error",
          {
            allow: [
              "left",
              "top",
              "x",
              "y",
              "translateX",
              "translateY",
              "rotate",
            ],
          },
        ],
      },
    },
    {
      // The letter tile picks one of ten fixed color pairs
      files: ["registry/jiaweing/link-favicon/link-favicon.tsx"],
      rules: {
        "shadcn/no-inline-styles": [
          "error",
          { allow: ["backgroundColor", "color"] },
        ],
      },
    },
    {
      // Drawings: a pumpkin stays orange and a cloud white in every theme
      files: [
        "registry/jiaweing/hero-scene/hero-scene-clouds.tsx",
        "registry/jiaweing/seasonal-garland/seasonal-garland-scenes.tsx",
      ],
      rules: { "shadcn/no-raw-colors": "off" },
    },
    {
      // Green for up and red for down. A shadcn theme has no green.
      files: ["registry/jiaweing/growth-chart/growth-chart.tsx"],
      rules: {
        "shadcn/no-raw-colors": [
          "error",
          { allow: ["text-emerald-*", "text-red-*"] },
        ],
      },
    },
    {
      // The small yellow label on an app icon
      files: ["registry/jiaweing/app-icon-tile/app-icon-tile.tsx"],
      rules: {
        "shadcn/no-raw-colors": [
          "error",
          { allow: ["bg-amber-300", "text-amber-950"] },
        ],
      },
    },
  ],
});
