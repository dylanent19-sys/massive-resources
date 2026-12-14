import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MASSIVE RESOURCES | Your Gateway to the Best of the Internet",
  description:
    "Discover useful websites, free online resources, AI tools and digital opportunities in one place.",
  metadataBase: new URL("https://massiveresources.vercel.app")
};

export default function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
