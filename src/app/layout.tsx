import type { Metadata, Viewport } from "next";
import {
  Bricolage_Grotesque,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
} from "next/font/google";
import "./globals.css";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains-mono",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0B0E" },
    { media: "(prefers-color-scheme: light)", color: "#F6F6FA" },
  ],
};

export const metadata: Metadata = {
  title: "diSKlose — SK Transparency Portal",
  description:
    "Sangguniang Kabataan Transparency Portal — M3 Expressive × Neo-Skeuomorphic × DORFic Tactile Design System.",
};

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("disklose_theme");var t=s==="light"||s==="dark"?s:(window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t);document.documentElement.classList.toggle("dark",t==="dark");document.documentElement.style.colorScheme=t;}catch(e){document.documentElement.setAttribute("data-theme","dark");document.documentElement.classList.add("dark");document.documentElement.style.colorScheme="dark";}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${bricolage.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-sans selection:bg-primary-pink/30 selection:text-on-surface">
        {children}
        <GlassToaster
          side="top"
          align="end"
          offset={16}
          tint={0.86}
          blur={16}
          optics={{
            borderColor: "#FF4D94",
            borderAlpha: 0.22,
            shadow: 0.65,
            shadowSoftness: 8,
            dark: {
              tintColor: "#14141A",
              tint: 0.86,
              borderColor: "#FF4D94",
              borderAlpha: 0.34,
            },
          }}
          aria-label="Notifications"
        />
      </body>
    </html>
  );
}
