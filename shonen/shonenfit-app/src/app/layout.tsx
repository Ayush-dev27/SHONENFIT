import type { Metadata, Viewport } from "next";
import { Anton, Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import "./shonenfit.css";
import "./app-shell.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SHONENFIT — Don't Just Watch The Hero. Become Them.",
  description:
    "SHONENFIT reconstructs the physiology of anime's most devastating fighters — from Sukuna's explosive density to Toji's weaponized leanness — into authentic, progressive training arcs you can actually run. Train. Rank up. Become.",
  keywords: [
    "SHONENFIT",
    "anime workout",
    "training arcs",
    "Jujutsu Kaisen",
    "Demon Slayer",
    "My Hero Academia",
    "fitness",
  ],
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0c10",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${anton.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}
