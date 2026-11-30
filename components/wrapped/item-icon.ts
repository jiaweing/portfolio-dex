import {
  Airplane01Icon,
  Award01Icon,
  BankIcon,
  Bicycle01Icon,
  Book01Icon,
  Briefcase01Icon,
  Building02Icon,
  BulbIcon,
  Car01Icon,
  CodeIcon,
  ConferenceIcon,
  CpuIcon,
  DentalToothIcon,
  EarthIcon,
  EiffelTowerIcon,
  EuroIcon,
  FavouriteIcon,
  File01Icon,
  GitBranchIcon,
  GitCommitIcon,
  GithubIcon,
  Globe02Icon,
  HappyIcon,
  LaurelWreathFirst02Icon,
  LocationUser03Icon,
  Mail01Icon,
  MailAtSign01Icon,
  MapsCircle01Icon,
  Mic01Icon,
  News01Icon,
  Notion02Icon,
  Rocket01Icon,
  Search01Icon,
  ShoppingBag01Icon,
  SkullIcon,
  SparklesIcon,
  SpotifyIcon,
  StarIcon,
  ThreadsIcon,
  TShirtIcon,
  UserGroupIcon,
  YoutubeIcon,
} from "hugeicons-react";
import { Ghost } from "lucide-react";
import type { ComponentType } from "react";
import type { IconName, WrappedItem } from "@/lib/wrapped-data";

/* The icon of a 2025 Wrapped item: the one it names, else its category's,
   else a star. The bento card and the story view both draw it. */

type Icon = ComponentType<{ className?: string }>;

const ICONS: Record<IconName, Icon> = {
  Airplane01Icon,
  Award01Icon,
  BankIcon,
  Bicycle01Icon,
  Book01Icon,
  Briefcase01Icon,
  Building02Icon,
  BulbIcon,
  Car01Icon,
  CodeIcon,
  Search01Icon,
  ConferenceIcon,
  CpuIcon,
  DentalToothIcon,
  EarthIcon,
  EiffelTowerIcon,
  EuroIcon,
  FavouriteIcon,
  File01Icon,
  GitBranchIcon,
  GitCommitIcon,
  GithubIcon,
  Globe02Icon,
  HappyIcon,
  LaurelWreathFirst02Icon,
  Mail01Icon,
  MailAtSign01Icon,
  MapsCircle01Icon,
  Mic01Icon,
  News01Icon,
  Notion02Icon,
  Rocket01Icon,
  Ghost,
  ShoppingBag01Icon,
  SkullIcon,
  SparklesIcon,
  SpotifyIcon,
  StarIcon,
  ThreadsIcon,
  TShirtIcon,
  LocationUser03Icon,
  UserGroupIcon,
  YoutubeIcon,
};

const CATEGORY_ICONS: Record<WrappedItem["category"], Icon> = {
  milestones: Award01Icon,
  builds: BulbIcon,
  travel: Globe02Icon,
  life: FavouriteIcon,
  social: UserGroupIcon,
};

export function itemIcon(item: WrappedItem): Icon {
  return (
    (item.iconName ? ICONS[item.iconName] : CATEGORY_ICONS[item.category]) ||
    StarIcon
  );
}
