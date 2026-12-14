import type { Metadata, Viewport } from "next";
import "./globals.css";
import { site } from "./data";
import { Zoom } from "./Zoom";
import { Cursor } from "./Cursor";
import { Motion } from "./Motion";

export const metadata: Metadata = {
  title: site.name,
  description: `${site.name}, ${site.role}`,
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <Motion />
      </head>
      <body>
        {children}
        <Zoom />
        <Cursor />
      </body>
    </html>
  );
}
