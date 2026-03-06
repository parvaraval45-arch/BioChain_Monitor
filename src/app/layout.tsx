import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "BioChain Monitor | Cold Chain Intelligence",
  description:
    "AI-powered cold chain anomaly detection and excursion prediction for biopharmaceutical distribution. Real-time monitoring of temperature-sensitive biologics across global supply chains.",
  keywords: [
    "cold chain",
    "pharma",
    "biologics",
    "supply chain",
    "temperature monitoring",
    "anomaly detection",
    "LSTM",
    "Amgen",
  ],
  openGraph: {
    title: "BioChain Monitor | Cold Chain Intelligence",
    description:
      "AI-powered cold chain monitoring for temperature-sensitive biologics",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
