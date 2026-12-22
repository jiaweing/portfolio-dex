"use client";

import { Gamepad2, Layers, WalletCards } from "lucide-react";
import dynamic from "next/dynamic";
import { ProjectsGallery } from "@/components/ProjectsGallery";
import type { ProjectListProps } from "@/components/projects/project-list";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// The page opens on the gallery. The card stack and the game bring their own
// code, so it is fetched as someone reaches for the tabs, not with the page.
const loadStack = () => import("@/components/ProjectsCardStack");
const loadGame = () => import("@/components/MemoryGame");
const ProjectsCardStack = dynamic(() =>
  loadStack().then((m) => m.ProjectsCardStack)
);
const MemoryGame = dynamic(() => loadGame().then((m) => m.MemoryGame));

const warmTabs = () => {
  // A failed fetch here is tried again when the tab opens
  Promise.all([loadStack(), loadGame()]).catch(() => undefined);
};

export function ProjectsView({ projects }: ProjectListProps) {
  return (
    <div className="relative min-h-screen w-full">
      <Tabs className="w-full" defaultValue="gallery">
        <div className="container mx-auto flex justify-center">
          <TabsList onFocus={warmTabs} onPointerEnter={warmTabs}>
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
      </Tabs>
    </div>
  );
}
