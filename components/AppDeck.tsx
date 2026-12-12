import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import "./projects/ventures-head.css";
import "./projects/venture-scatter.css";
import { LightboxViewer } from "@/components/lightbox/lightbox-viewer";
import { SiteLightbox } from "@/components/lightbox/site-lightbox";
import { AppIconTile } from "@/components/projects/app-icon-tile";
import { DragItem } from "@/components/projects/drag-item";
import {
  isVenture,
  type ProjectListProps,
  ventureCount,
} from "@/components/projects/project-list";
import { ScatterPhoto } from "@/components/projects/scatter-photo";
import { ScatterPlacer } from "@/components/projects/scatter-placer";
import { VentureCard } from "@/components/projects/venture-card";
import {
  iconLean,
  type ScatterSide,
  type ScatterSlot,
  scatterSlots,
} from "@/components/projects/venture-scatter";
import type { Project } from "@/lib/content";
import type { GalleryPhoto } from "@/lib/gallery-photos";
import { type SiteShotSources, siteShotOf } from "@/lib/site-shots";

const HOME_PROJECT_LIMIT = 32;
// Ventures left off the home page; they stay on /projects and their own pages
const HIDDEN_ON_HOME = new Set(["loot", "insanity", "novus"]);
// The first prints load straight away, the rest as they scroll in
const EAGER_CARDS = 6;
// Places in the pile below a wide screen: the icons come after every print,
// and the link to all ventures comes last
const ICONS_FROM = 600;
// In the pile the books lie between the prints, after these many of them
const BOOK_AFTER = [2, 5];
const LINK_PLACE = 900;
// The photos only lie in the deck on a wide screen (below that they are the
// fan under the bio), so their place in the pile never shows
const PHOTOS_FROM = 800;
// Each photo's lean, in degrees, so no two sit the same way
const PHOTO_LEANS = [-4, 3, -2.5, 4.5, -3.5, 2];

const SIDES: ScatterSide[] = ["left", "right"];

// Ventures with photos of their landing page, then those without, each in
// the order they came in
function splitByShot(projects: Project[]) {
  const withShot: { project: Project; shot: SiteShotSources }[] = [];
  const withoutShot: Project[] = [];
  for (const project of projects) {
    const shot = siteShotOf(project.slug);
    if (shot) {
      withShot.push({ project, shot });
    } else {
      withoutShot.push(project);
    }
  }
  return { withShot, withoutShot };
}

interface Piece {
  key: string;
  kind: "card" | "icon" | "book" | "photo";
  slot: ScatterSlot;
  /** Place in the pile below a wide screen */
  place: number;
  /** An icon's lean, in degrees */
  lean?: number;
  /** A print that hangs a little lower in the pile */
  isLow?: boolean;
  node: ReactNode;
}

const photoId = (index: number) => `deck-photo-${index}`;

// Where a piece lies, handed to venture-scatter.css as custom properties
const pieceStyle = (piece: Piece, deal: number) =>
  ({
    "--x": piece.slot.x.toFixed(3),
    "--y": piece.slot.y.toFixed(3),
    "--o": piece.slot.o?.toFixed(2),
    "--r": piece.lean === undefined ? undefined : `${piece.lean}deg`,
    "--n": piece.place,
    "--i": deal,
  }) as CSSProperties;

// The home page's ventures, loose on the page like the photos: photo prints
// of their landing pages, and plain app icons for the ventures with no
// photo. The passport and the guestbook lie in among them. On a wide screen
// they are spread across the whole hero around the bio (scatter-placer.tsx);
// below that they are a pile under the photos. Each one can be dragged, and
// stays where it is let go.
export function AppDeck({
  projects,
  books = [],
  photos = [],
}: ProjectListProps & {
  /** The shut books, each with its own key, dealt in among the prints */
  books?: { key: string; node: ReactNode }[];
  /** Photos dealt in among the prints on a wide screen */
  photos?: readonly GalleryPhoto[];
}) {
  const ventures = projects.filter(isVenture);
  const { withShot, withoutShot } = splitByShot(
    ventures
      .filter((project) => !HIDDEN_ON_HOME.has(project.slug))
      .slice(0, HOME_PROJECT_LIMIT)
  );
  const slots = scatterSlots(withShot.length, withoutShot.length);

  const pieces: Piece[] = [
    ...withShot.map(
      ({ project, shot }, index): Piece => ({
        key: project.id,
        kind: "card",
        slot: slots.prints[index],
        place: index * 2,
        isLow: index % 2 === 1,
        node: (
          <VentureCard
            index={index}
            isEager={index < EAGER_CARDS}
            project={project}
            shot={shot.light}
            shotDark={shot.dark}
          />
        ),
      })
    ),
    ...withoutShot.map(
      (project, index): Piece => ({
        key: project.id,
        kind: "icon",
        slot: slots.icons[index],
        place: ICONS_FROM + index,
        lean: iconLean(index),
        node: <AppIconTile project={project} />,
      })
    ),
    ...books.map(
      (book, index): Piece => ({
        key: book.key,
        kind: "book",
        // Which strip holds it does not matter: the placer moves it
        slot: { side: index % 2 === 0 ? "left" : "right", x: 0.5, y: 0.5 },
        place: (BOOK_AFTER[index] ?? withShot.length) * 2 - 1,
        node: book.node,
      })
    ),
    ...photos.map(
      (photo, index): Piece => ({
        key: photo.src,
        kind: "photo",
        slot: { side: index % 2 === 0 ? "left" : "right", x: 0.5, y: 0.5 },
        place: PHOTOS_FROM + index,
        lean: PHOTO_LEANS[index % PHOTO_LEANS.length],
        node: (
          <ScatterPhoto
            height={photo.height}
            id={photoId(index)}
            label={`View photo ${index + 1} full screen`}
            src={photo.src}
            width={photo.width}
          />
        ),
      })
    ),
  ];
  // Every photo opens in one viewer, which walks through all of them
  const viewerPhotos = photos.map((photo, index) => ({
    id: photoId(index),
    src: photo.src,
    alt: `Photo ${index + 1} of ${photos.length}`,
    width: photo.width,
    height: photo.height,
  }));

  return (
    <section aria-labelledby="ventures-title" className="vs">
      <ScatterPlacer />
      <div className="vs-head mb-6">
        <h3 className="font-semibold" id="ventures-title">
          my ventures
        </h3>
        <p className="vh-title">
          <span className="vh-line">Shipping</span>{" "}
          <span className="vh-tail">
            <span className="vh-line">since I was</span>{" "}
            <span className="vh-age">15</span>
          </span>
        </p>
        <p className="vh-sub">
          From titan.tf to Ryu. Some worked, some didn&apos;t.
        </p>
      </div>
      <SiteLightbox>
        <div className="vs-pile">
          {SIDES.map((side) => (
            <div className="vs-side" data-side={side} key={side}>
              {pieces.map(
                (piece, deal) =>
                  piece.slot.side === side && (
                    <div
                      className="vs-item"
                      data-kind={piece.kind}
                      data-low={piece.isLow ? "" : undefined}
                      key={piece.key}
                      style={pieceStyle(piece, deal)}
                    >
                      <DragItem>{piece.node}</DragItem>
                    </div>
                  )
              )}
              {side === "right" && (
                <div
                  className="vs-item"
                  data-kind="all"
                  style={
                    { "--n": LINK_PLACE, "--i": pieces.length } as CSSProperties
                  }
                >
                  <Link className="vh-all" href="/projects">
                    See all {ventureCount(projects)}
                    <ArrowRight aria-hidden="true" strokeWidth={2.6} />
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
        {viewerPhotos.length > 0 && (
          <LightboxViewer images={viewerPhotos} label="Photos" />
        )}
      </SiteLightbox>
    </section>
  );
}
