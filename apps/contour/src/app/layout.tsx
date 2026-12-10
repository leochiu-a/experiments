import type { Metadata } from "next";
import { Fraunces, IBM_Plex_Mono, Source_Serif_4 } from "next/font/google";
import { Nav } from "@/components/Nav";
import { Shell } from "@/components/Shell";
import { BASE_PATH } from "@/lib/base-path";
import { prePaintScript } from "@/lib/pre-paint";
import "./globals.css";

const display = Fraunces({ variable: "--font-display", subsets: ["latin"], axes: ["opsz", "SOFT"], style: ["normal", "italic"] });
const text = Source_Serif_4({ variable: "--font-text", subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"] });
const mono = IBM_Plex_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });

export const metadata: Metadata = {
  title: "Contour — An atlas of the Varden Range",
  description: "A trail atlas of the Varden Range: maps, the Ridge Route in relief, trail profiles and conditions.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: prePaintScript([`${BASE_PATH}/`]) }} />
      </head>
      <body>
        <Nav />
        <Shell />
        {children}
      </body>
    </html>
  );
}
