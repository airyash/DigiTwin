import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Manrope } from "next/font/google";
import { ServiceWorkerRegistration } from "@/components/service-worker";
import "./globals.css";
const manrope = Manrope({ variable: "--font-manrope", subsets: ["latin"] });
const plexMono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500", "600"] });
export const metadata: Metadata = {
  title: { default: "DigiTwin — Your mind, made inspectable", template: "%s · DigiTwin" },
  description: "A local-first, open-source personal digital twin with evidence-backed memories and reflective AI.",
  applicationName: "DigiTwin", manifest: "/manifest.webmanifest", icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "DigiTwin", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#050810" };
export default function RootLayout({ children }: LayoutProps<"/">) { return <html lang="en" className={`${manrope.variable} ${plexMono.variable}`}><body><ServiceWorkerRegistration />{children}</body></html>; }
