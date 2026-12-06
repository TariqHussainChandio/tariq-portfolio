import { ImageResponse } from "next/og";
import { cacheLife } from "next/cache";
import { getProfile } from "@/lib/data";
import { fileUrl } from "@/lib/env";

export const size = { width: 128, height: 128 };
export const contentType = "image/png";

/** The profile photo as a data URL, or null if there is none or it isn't a PNG/JPEG (the only formats the renderer reads). */
async function avatarDataUrl(url: string | null): Promise<string | null> {
  "use cache";
  cacheLife("hours");
  if (!url) return null;
  try {
    const res = await fetch(url);
    const type = res.headers.get("content-type")?.split(";")[0] ?? "";
    if (!res.ok || !["image/png", "image/jpeg"].includes(type)) return null;
    return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
  } catch {
    return null;
  }
}

/** Browser-tab icon: the profile photo in a circle, or the initials on blue when there is no usable photo. */
export default async function Icon() {
  const profile = await getProfile();
  const photo = await avatarDataUrl(fileUrl(profile.avatar_path));
  const initials = profile.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("");

  return new ImageResponse(
    photo ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt="" width={128} height={128} style={{ width: 128, height: 128, borderRadius: 64, objectFit: "cover" }} />
    ) : (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: 64,
          background: "linear-gradient(135deg, #2563eb, #1d4ed8)",
          color: "#fff",
          fontSize: 56,
          fontWeight: 800,
        }}
      >
        {initials}
      </div>
    ),
    size,
  );
}
