import {
  BriefcaseBusiness,
  FlaskConical,
  FolderGit2,
  Home,
  Mail,
  Sparkles,
  UserRound,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { PageKey } from "@/lib/routes";

export const PAGE_ICONS: Record<PageKey, LucideIcon> = {
  home: Home,
  projects: FolderGit2,
  services: Sparkles,
  skills: Wrench,
  experience: BriefcaseBusiness,
  about: UserRound,
  playground: FlaskConical,
  contact: Mail,
};
