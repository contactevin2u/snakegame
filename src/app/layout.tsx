import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Snake Arena - Multiplayer Competitive Snake",
  description: "A modern multiplayer competitive snake game",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
