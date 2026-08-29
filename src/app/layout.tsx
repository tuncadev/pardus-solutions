import type { Metadata } from "next";
import { fontVariables } from "@/app/fonts";
import { siteConfig } from "@/content/site";
import { defaultPalette, paletteInitScript } from "@/lib/palettes";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: siteConfig.title,
    template: `%s · ${siteConfig.brandName}`,
  },
  description: siteConfig.description,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={fontVariables}
      data-palette={defaultPalette}
      suppressHydrationWarning
    >
      <head>
        <meta name="theme-color" content="#0c1016" />
        <script dangerouslySetInnerHTML={{ __html: paletteInitScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
