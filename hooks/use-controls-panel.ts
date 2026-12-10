import { useMediaQuery } from "@/hooks/use-media-query";

const controlsRow = () =>
  document.querySelector('[data-site-chrome="controls"]');

/**
 * Where a panel opened from the top controls hangs. On phone and tablet the
 * row of controls is centred, so the panel centres under the whole row. From
 * lg up the row sits at the right edge and the panel lines up with its button.
 */
export function useControlsPanel() {
  const wide = useMediaQuery("(min-width: 1024px)");
  return wide
    ? ({ align: "end" } as const)
    : ({ align: "center", anchor: controlsRow } as const);
}
