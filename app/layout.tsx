import type { Metadata, Viewport } from "next";
import "@fontsource-variable/inter";
import "./globals.css";
import { site } from "./data";
import { Header } from "./Header";
import { Footer } from "./Footer";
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
        <Header />
        {children}
        <Footer />
        <Zoom />
        <Cursor />
      </body>
    </html>
  );
}
