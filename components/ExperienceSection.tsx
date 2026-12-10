import { AchievementsSection } from "@/components/experience/AchievementsSection";
import {
  PastSection,
  PresentSection,
} from "@/components/experience/experience-list";
import type { Project } from "@/lib/content";

interface ExperienceSectionProps {
  projects?: Project[];
}

export function ExperienceSection({ projects }: ExperienceSectionProps) {
  return (
    <div className="mx-auto mt-16 mb-8 space-y-16">
      <PresentSection />
      <AchievementsSection />
      <PastSection />
    </div>
  );
}
