import type { Metadata } from "next";
import { Fraunces, Inter_Tight } from "next/font/google";
import { DemoBanner } from "@/components/demo-banner";
import "./globals.css";

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  display: "swap",
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vesta Demo | Sullivan Law",
  description:
    "A hackathon demo of an AI intake widget for solo US attorneys.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${interTight.variable} h-full`}
    >
      <body>
        <DemoBanner />
        {children}
      </body>
    </html>
  );
}
