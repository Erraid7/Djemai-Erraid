import { OG_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "Projects by DJEMAI Mohamed Erraid";

export default function ProjectsOgImage() {
  return renderOgImage({
    title: "Projects",
    subtitle: "by DJEMAI Mohamed Erraid",
    request: "/api/projects",
  });
}
