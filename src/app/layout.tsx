import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chess Studio — Gioca a scacchi",
  description: "Una partita locale a scacchi, contro un altro giocatore o Stockfish.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="it" className="dark h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
