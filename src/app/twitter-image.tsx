import { ogSize, renderOgImage } from "@/lib/og";

export const alt = "Tariq Hussain — Portfolio";
export const size = ogSize;
export const contentType = "image/png";

export default function Image() {
  return renderOgImage();
}
