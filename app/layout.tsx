import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { site } from "./data";
import { Zoom } from "./Zoom";
import { Cursor } from "./Cursor";

export const metadata: Metadata = {
  title: site.name,
  description: `${site.name}, ${site.role}`,
};

export const viewport: Viewport = { themeColor: "#08090a" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <Zoom />
        <Cursor />
      </body>
    </html>
  );
}
