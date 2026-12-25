import { OG_SIZE, renderOgImage } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "DJEMAI Mohamed Erraid, Full-Stack Developer";

export default function OgImage() {
  return renderOgImage({
    title: "DJEMAI Mohamed Erraid",
    subtitle: "Full-Stack Developer",
    request: "/api/home",
  });
}
