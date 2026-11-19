import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import DevShell from "@/components/DevShell";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Yash Oberoi | Portfolio",
  description: "Full-Stack Developer & AI Enthusiast",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${jetbrainsMono.className} scroll-smooth`}>
      <body>
        <DevShell />
        <div className="site-shell">{children}</div>
      </body>
    </html>
  );
}