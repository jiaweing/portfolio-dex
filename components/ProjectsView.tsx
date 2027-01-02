"use client";

import { Gamepad2, Layers, WalletCards } from "lucide-react";
import dynamic from "next/dynamic";
import { type ComponentType, useState } from "react";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import type { ProjectListProps } from "@/components/projects/project-list";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsPanels,
  TabsTrigger,
} from "@/components/ui/tabs";

type Part = ComponentType<ProjectListProps>;

const Loading = () => <div className="min-h-[60vh]" />;

// The page opens on the gallery. The card stack and the game bring their own
// code, so it is fetched as someone reaches for the tabs or touches what is
// under them, not with the page.
function latePart(load: () => Promise<Part>) {
  let ready: Part | null = null;
  const fetchPart = async () => {
    ready = await load();
    return ready;
  };
  const Late = dynamic(fetchPart, { loading: Loading });
  /** Drawn at once when its code is here, so a finger never brings in an
      empty pane */
  function LatePart(props: ProjectListProps) {
    const [Shown] = useState<Part>(() => ready ?? Late);
    return <Shown {...props} />;
  }
  return { fetchPart, LatePart };
}

const { LatePart: ProjectsCardStack, fetchPart: fetchStack } = latePart(() =>
  import("@/components/ProjectsCardStack").then((m) => m.ProjectsCardStack)
);
const { LatePart: MemoryGame, fetchPart: fetchGame } = latePart(() =>
  import("@/components/MemoryGame").then((m) => m.MemoryGame)
);

const warmTabs = () => {
  // A failed fetch here is tried again when the tab opens
  Promise.all([fetchStack(), fetchGame()]).catch(() => undefined);
};

export function ProjectsView({ projects }: ProjectListProps) {
  return (
    <div className="relative min-h-screen w-full">
      <Tabs className="w-full" defaultValue="gallery">
        <div className="container mx-auto flex justify-center">
          <TabsList
            onFocus={warmTabs}
            onPointerEnter={warmTabs}
            onTouchStart={warmTabs}
          >
            <TabsTrigger value="gallery">
              <Layers className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="stack">
              <WalletCards className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="game">
              <Gamepad2 className="h-4 w-4" />
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsPanels
          className="max-md:-mx-6 max-md:px-6"
          onTouchStart={warmTabs}
        >
          <TabsContent className="pt-10 outline-none" value="gallery">
            <div className="container mx-auto px-4 pb-12">
              <ProjectsGallery projects={projects} />
            </div>
          </TabsContent>

          <TabsContent className="outline-none" value="stack">
            <ProjectsCardStack projects={projects} />
          </TabsContent>

          <TabsContent className="outline-none" value="game">
            <div className="container mx-auto flex min-h-[calc(100vh-200px)] flex-col items-center justify-center px-4 pb-12">
              <MemoryGame projects={projects} />
            </div>
          </TabsContent>
        </TabsPanels>
      </Tabs>
    </div>
  );
}
