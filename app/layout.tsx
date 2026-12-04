import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { fontMono, fontOutfit, fontPoppins, fontSans } from "./fonts";
import { ThemeScript } from "@/components/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s - ${siteConfig.name}`,
  },
  description: siteConfig.description,
  icons: { icon: "/favicon.png" },
};

export const viewport: Viewport = {
  // Browser UI color follows the OS theme; the toggle updates these when the
  // visitor picks one (components/theme-toggle.tsx).
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#131626" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: ThemeScript may set data-theme before hydration.
    <html
      lang="en"
      className={`${fontSans.variable} ${fontMono.variable} ${fontOutfit.variable} ${fontPoppins.variable}`}
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body className="min-h-screen">
        <main className="relative h-screen w-full">{children}</main>
      </body>
    </html>
  );
}
