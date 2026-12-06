import { getProfile } from "@/lib/data";
import { fileUrl } from "@/lib/env";
import { Navbar } from "@/components/site/navbar";
import { Footer } from "@/components/site/footer";
import { BackgroundDecor } from "@/components/site/background";
import { BackToTop, ScrollProgress } from "@/components/site/chrome";
import { ToastProvider } from "@/components/site/toast";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const profile = await getProfile();

  return (
    <ToastProvider>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <BackgroundDecor />
      <div className="flex min-h-screen flex-col">
        <Navbar name={profile.full_name} avatar={fileUrl(profile.avatar_path)} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer profile={profile} />
      </div>
      <BackToTop />
    </ToastProvider>
  );
}
