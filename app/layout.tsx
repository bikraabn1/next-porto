import type { Metadata } from "next";
import { interTight } from "./fonts";
import "./globals.css";
import SiteShell from "./components/site/SiteShell";
import PageTransitions from "./components/layout/PageTransitions";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { getFeatureSettings } from "./public/datas/pages";
import EntranceLoader from "./components/site/EntranceLoader";

const entranceBootstrap = `
(() => {
  const root = document.documentElement;
  try {
    root.dataset.portoIntro = matchMedia('(prefers-reduced-motion: reduce)').matches || sessionStorage.getItem('porto-intro-seen') ? 'done' : 'pending';
  } catch { root.dataset.portoIntro = 'done'; }
  // Fail open if hydration never finishes.
  setTimeout(() => {
    if (root.dataset.portoIntro !== 'pending') return;
    root.dataset.portoIntro = 'done';
    const shell = document.querySelector('.site-shell');
    if (shell) shell.inert = false;
  }, 4000);
})();
`;

export const metadata: Metadata = {
  metadataBase: new URL('https://bikraabna.tech'),
  title: {
    default: "Bikra Abna Filqiyast Dzaki | Fullstack Developer",
    template: "%s | Bikra Abna Filqiyast Dzaki"
  },
  description: "Web Portfolio by Bikra Abna",
  keywords: [
    "Bikra Abna Filqiyast Dzaki",
    "Bikra Abna",
    "Bikra",
    "Front-End Developer",
    "Fullstack Developer",
    "React Developer",
    "Next.js Developer",
    "Web Developer Indonesia",
    
  ],
  authors: [{
    name: "Bikra Abna Filqiyast Dzaki"
  }],
  creator: "Bikra Abna Filqiyast Dzaki",
  alternates: {
    canonical: "/"
  },
  icons: {
    icon: [
      { url: '/brand/icon.png', type: 'image/png', sizes: '512x512' },
      { url: '/brand/favicon.ico', type: 'image/x-icon', sizes: '256x256' },
    ],
    shortcut: '/brand/favicon.ico',
    apple: [
      { url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  openGraph: {
    title: "Bikra Abna Filqiyast Dzaki | Fullstack Developer",
    description:
      "Official portfolio of Bikra Abna Filqiyast Dzaki.",
    url: "https://bikraabna.tech",
    siteName: "Bikra Portfolio",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/image/profile/profile.png",
        width: 1200,
        height: 630,
        alt: "Bikra Portfolio",
      },
    ],
  },
  robots: {
    index: true,
    follow: true,
  }
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const features = await getFeatureSettings();

  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: entranceBootstrap }} /></head>
      <body
        className={interTight.variable}
      >
        <PageTransitions>
          <EntranceLoader />
          <SiteShell features={features}>{children}</SiteShell>
        </PageTransitions>
        <SpeedInsights />
      </body>
    </html>
  );
}
