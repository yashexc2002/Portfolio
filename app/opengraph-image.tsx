import { OG_SIZE, renderComicOgImage } from "@/lib/og";

export const alt = "Yash Oberoi — Web Developer";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function OpenGraphImage() {
  return renderComicOgImage({
    title: "I am a web developer",
    subtitle: "Products and web builds by Yash Oberoi.",
    badge: "YO",
  });
}
