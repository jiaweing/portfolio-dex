"use client";

import { XIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  closeOpenLightbox,
  LightboxHostContext,
} from "@/components/lightbox/site-lightbox";
import { ProjectContent } from "@/components/ProjectContent";
import { focusDrawer } from "@/components/ui/credenza";
import {
  Drawer,
  DrawerBody,
  DrawerContent,
  DrawerTitle,
} from "@/components/ui/drawer";
import { useIsMobile } from "@/hooks/use-mobile";
import type { Block } from "@/lib/blocks";
import type { Project } from "@/lib/content";

interface ProjectModalProps {
  project: Project;
  blocks: Block[];
}

export function ProjectModal({ project, blocks }: ProjectModalProps) {
  const router = useRouter();
  const overlayRef = useRef<HTMLDivElement>(null);
  // This opens on mount (an intercepted route), so read the width now rather
  // than wait a render for useIsMobile, which would flash the desktop modal.
  const [isMobileAtOpen] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 767px)").matches
  );
  const isMobile = useIsMobile();
  const showDrawer = isMobileAtOpen || isMobile;
  // Image viewers opened in the drawer mount inside it, within its focus trap
  const [drawerElement, setDrawerElement] = useState<HTMLDivElement | null>(
    null
  );

  // Close on escape key (the phone drawer handles its own). An image viewer
  // open over the modal takes the key first and closes on its own
  useEffect(() => {
    if (showDrawer) {
      return;
    }
    function onKeyDown(e: KeyboardEvent) {
      const inViewer =
        e.target instanceof Element && e.target.closest("[data-ramka-content]");
      if (e.key === "Escape" && !e.defaultPrevented && !inViewer) {
        router.back();
      }
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [router, showDrawer]);

  // Close on overlay click
  const handleOverlayClick = useCallback(
    (e: React.MouseEvent) => {
      if (e.target === overlayRef.current) {
        router.back();
      }
    },
    [router]
  );

  // Like Credenza: phones get a draggable bottom drawer instead of a centered
  // modal, with the same drawer shell as components/ui/credenza.tsx
  if (showDrawer) {
    return (
      <Drawer
        onOpenChange={(next) => {
          if (!next) {
            router.back();
          }
        }}
        open
      >
        <DrawerContent
          // While a viewer is open the card drops its transform, so the viewer
          // inside it lays out against the screen, not the card. Its top edge
          // then holds it where the transform had it.
          className="data-lightbox-open:transform-none! data-lightbox-open:touch-auto! z-[240] outline-none data-tall:data-sheet:data-lightbox-open:top-[calc(100dvh_-_var(--drawer-full-height)_+_var(--drawer-cut))]! data-tall:data-sheet:data-lightbox-open:transition-none! data-lightbox-open:will-change-auto!"
          onEscapeKeyDown={(event) => {
            // Escape closes an image viewer opened from the drawer first
            if (closeOpenLightbox()) {
              event.preventDefault();
            }
          }}
          onOpenAutoFocus={focusDrawer}
          overlayClassName="z-[240]"
          ref={setDrawerElement}
        >
          <DrawerTitle className="sr-only">{project.title}</DrawerTitle>
          {/* The handle stays put while the project scrolls under it */}
          <DrawerBody className="scroll-fade-effect-y px-4 pt-3 pb-4">
            <LightboxHostContext.Provider value={drawerElement}>
              <ProjectContent
                blocks={blocks}
                project={project}
                showHeader={true}
                showLink={true}
              />
            </LightboxHostContext.Provider>
          </DrawerBody>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/50 backdrop-blur-sm"
      onClick={handleOverlayClick}
      ref={overlayRef}
    >
      <div className="relative mx-4 w-full max-w-4xl rounded-3xl bg-background/80 shadow-2xl backdrop-blur-md">
        <button
          aria-label="Close"
          className="absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none"
          onClick={() => router.back()}
        >
          <XIcon className="size-4" />
        </button>
        <div className="scroll-fade-effect-y max-h-[80vh] overflow-y-auto px-6 pt-8 pb-6 md:px-8 md:pt-10 md:pb-8">
          <ProjectContent
            blocks={blocks}
            project={project}
            showHeader={true}
            showLink={true}
          />
        </div>
      </div>
    </div>
  );
}
