import type { Metadata } from "next";
import { Header } from "../components/Header";
import "./globals.css";

export const metadata: Metadata = {
  title: "CityWatch — Urban Anomaly Detection & Emerging Problem Discovery",
  description:
    "An independent urban research observatory detecting statistically unusual deviations in municipal service requests.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-canvas text-text-primary flex flex-col font-sans">
        <Header />
        <main className="flex-1 flex flex-col overflow-hidden">{children}</main>
      </body>
    </html>
  );
}
