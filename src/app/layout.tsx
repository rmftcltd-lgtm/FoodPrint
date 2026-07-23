import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Foodprint — Track the carbon footprint of your diet",
  description:
    "Scan barcodes, log meals, and estimate recipes to understand the CO₂ impact of what you eat.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
