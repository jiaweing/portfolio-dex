"use client";

// The site's one full screen image viewer, built on ramka. A SiteLightbox
// wraps a set of LightboxTriggers and one LightboxViewer that shows the
// same images in the same order.

// biome-ignore lint/performance/noNamespaceImport: ramka ships its parts as one namespace (Lightbox.Root, Lightbox.Trigger and so on)
import * as Lightbox from "@ramka/react/lightbox";
import {
  createContext,
  type ReactNode,
  type SyntheticEvent,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { cn } from "@/lib/utils";

export interface LightboxImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  /** Pixel size of the full image, when it is known ahead of time */
  width?: number;
  height?: number;
}

interface Size {
  width: number;
  height: number;
}

interface SizesValue {
  sizes: Record<string, Size>;
  record: (id: string, image: HTMLImageElement | null) => void;
}

const SizesContext = createContext<SizesValue>({
  sizes: {},
  record: () => undefined,
});

/** Image sizes measured from the thumbnails, so the viewer can fit them */
export function useLightboxSizes() {
  return useContext(SizesContext);
}

/**
 * A modal that traps focus (the phone project drawer) hands its own element
 * down here, so viewers opened inside it mount inside it too. Portalled to
 * body, the viewer would sit outside the trap: the drawer would pull focus
 * back and block its scrolling. While a viewer is open the host gets
 * data-lightbox-open, so it can drop the transform that would otherwise
 * pin the viewer's fixed layout to the drawer instead of the screen.
 */
export const LightboxHostContext = createContext<HTMLElement | null>(null);

export function useLightboxHost() {
  return useContext(LightboxHostContext);
}

// Viewers open right now, so a modal around them can close the viewer
// first when Escape is pressed
const openHandles = new Set<Lightbox.LightboxHandle>();

/** Gives the host its transform back at once. It has a transition on it, so
    it would otherwise slide into the place it already had. */
function releaseHost(host: HTMLElement | null) {
  if (!host?.hasAttribute("data-lightbox-open")) {
    return;
  }
  host.style.setProperty("transition", "none", "important");
  host.removeAttribute("data-lightbox-open");
  host.getBoundingClientRect();
  host.style.removeProperty("transition");
}

/** Closes an open viewer. Returns false when none was open. */
export function closeOpenLightbox(): boolean {
  for (const handle of openHandles) {
    if (handle.isOpen) {
      handle.close();
      return true;
    }
  }
  return false;
}

export function SiteLightbox({
  children,
  onIndexChange,
}: {
  children: ReactNode;
  /** Called when the viewer moves to another image */
  onIndexChange?: (index: number) => void;
}) {
  const [handle] = useState(() => Lightbox.createHandle());
  const [sizes, setSizes] = useState<Record<string, Size>>({});

  const record = useCallback((id: string, image: HTMLImageElement | null) => {
    if (!(image?.complete && image.naturalWidth)) {
      return;
    }
    const width = image.naturalWidth;
    const height = image.naturalHeight;
    setSizes((prev) =>
      prev[id]?.width === width && prev[id]?.height === height
        ? prev
        : { ...prev, [id]: { width, height } }
    );
  }, []);

  const value = useMemo(() => ({ sizes, record }), [sizes, record]);
  const host = useLightboxHost();

  const onOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        openHandles.add(handle);
        host?.setAttribute("data-lightbox-open", "");
      } else {
        openHandles.delete(handle);
      }
    },
    [handle, host]
  );

  // The host keeps its flag until the closing animation is over
  const onOpenChangeComplete = useCallback(
    (open: boolean) => {
      if (!open) {
        releaseHost(host);
      }
    },
    [host]
  );

  useEffect(
    () => () => {
      openHandles.delete(handle);
      host?.removeAttribute("data-lightbox-open");
    },
    [handle, host]
  );

  return (
    <SizesContext.Provider value={value}>
      <Lightbox.Root
        handle={handle}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={onOpenChangeComplete}
        onValueChange={
          onIndexChange ? (_id, { index }) => onIndexChange(index) : undefined
        }
      >
        {children}
      </Lightbox.Root>
    </SizesContext.Provider>
  );
}

export interface ThumbProps {
  ref: (node: HTMLImageElement | null) => void;
  onLoad: (event: SyntheticEvent<HTMLImageElement>) => void;
}

/** Hands the thumbnail its ref and load handler, measuring it as it loads */
function Thumb({
  imageRef,
  itemId,
  render,
}: {
  imageRef: (node: HTMLImageElement | null) => void;
  itemId: string;
  render: (thumb: ThumbProps) => ReactNode;
}) {
  const { record } = useLightboxSizes();
  const ref = useCallback(
    (node: HTMLImageElement | null) => {
      imageRef(node);
      record(itemId, node);
    },
    [imageRef, itemId, record]
  );
  const onLoad = useCallback(
    (event: SyntheticEvent<HTMLImageElement>) =>
      record(itemId, event.currentTarget),
    [itemId, record]
  );
  return render({ ref, onLoad });
}

/** A button around a thumbnail that opens it in the viewer */
export function LightboxTrigger({
  itemId,
  label,
  className,
  children,
}: {
  itemId: string;
  label: string;
  className?: string;
  /** Renders the thumbnail; spread the props onto its img */
  children: (thumb: ThumbProps) => ReactNode;
}) {
  return (
    <Lightbox.Trigger
      aria-label={label}
      className={cn(
        "block cursor-zoom-in outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className
      )}
      itemId={itemId}
    >
      {({ imageRef }) => (
        <Thumb imageRef={imageRef} itemId={itemId} render={children} />
      )}
    </Lightbox.Trigger>
  );
}
