import { About } from "@/components/about/about";
import { ventureCount } from "@/components/projects/project-list";
import { getProjects } from "@/lib/content";
import {
  dynamicOgImage,
  generateMetadata as pageMetadata,
} from "@/lib/metadata";

// Rebuilt hourly, so the venture count in the beliefs stays current
export const revalidate = 3600;

// The venture count is the home page's, read from the projects, so the
// two pages always say the same number
export async function generateMetadata() {
  const ventures = ventureCount(await getProjects());
  return pageMetadata({
    title: "About Me",
    description: `Jia Wei Ng is a software engineer and founder based in Singapore. He launched titan.tf at 15, has built ${ventures} ventures, and is now building Ryu, AI agents you message from your chat apps.`,
    url: "/about",
    image: dynamicOgImage({
      title: "About Me",
      subtitle: "A founder, designer and engineer based in Singapore",
    }),
  });
}

export default async function AboutPage() {
  return <About ventures={ventureCount(await getProjects())} />;
}
