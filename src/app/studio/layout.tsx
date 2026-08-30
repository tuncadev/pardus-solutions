import type { Metadata, Viewport } from "next";
import { fontVariables } from "@/app/fonts";
import "@/app/globals.css";
import "./studio.css";

export const metadata: Metadata = {
  title: { default: "Pardus Studio", template: "%s · Pardus Studio" },
  description: "Private portfolio content administration.",
  robots: { index: false, follow: false, noarchive: true },
};

export const viewport: Viewport = { themeColor: "#eef1f5" };

export default function StudioLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={fontVariables} data-studio="">
      <body>{children}</body>
    </html>
  );
}
