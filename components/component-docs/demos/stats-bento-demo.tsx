import { Code2, Rocket, Star, Users } from "lucide-react";
import { StatsBento } from "@/registry/jiaweing/stats-bento/stats-bento";

export default function StatsBentoDemo() {
  return (
    <div className="w-full">
      <StatsBento
        items={[
          {
            value: 18,
            label: "Products shipped",
            sublabel: "since day one",
            icon: <Rocket />,
            size: "hero",
          },
          { value: 4.9, decimals: 1, label: "Average rating", icon: <Star /> },
          { value: 12, label: "Years building", icon: <Code2 /> },
          {
            value: 120,
            suffix: "k",
            label: "Monthly visitors",
            sublabel: "past 90 days",
            icon: <Users />,
            size: "wide",
          },
          { value: 96, suffix: "%", label: "Uptime this year", size: "tall" },
          { value: 7, label: "Open source repos" },
        ]}
        rowHeight={140}
      />
    </div>
  );
}
