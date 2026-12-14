import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chess Studio — Partita locale",
  description: "Una partita di scacchi in locale, sullo stesso dispositivo.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className="dark h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
