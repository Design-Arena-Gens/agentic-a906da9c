import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Earthquake Monitoring - Jones Matrix Analysis",
  description: "Real-time earthquake detection using Jones matrices from long-haul fiber optic transceivers",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased bg-gray-900 text-white">{children}</body>
    </html>
  );
}
