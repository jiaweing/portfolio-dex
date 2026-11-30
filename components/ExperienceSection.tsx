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
    <div className="mx-auto my-8 mt-6 space-y-6">
      <PresentSection />
      <AchievementsSection />
      <PastSection />
    </div>
  );
}
