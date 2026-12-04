import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

// Local copies keep production builds deterministic and avoid a network
// dependency on Google Fonts during `next build`.
const fraunces = localFont({
  src: "./fonts/fraunces-latin.woff2",
  variable: "--font-fraunces",
  display: "swap",
  weight: "400 600",
});

const manrope = localFont({
  src: "./fonts/manrope-latin.woff2",
  variable: "--font-manrope",
  display: "swap",
  weight: "400 800",
});

export const metadata: Metadata = {
  title: "PlusOne — Don't swipe. Do something.",
  description:
    "Plan-first dating for early-career professionals in a new city. Verified people, real plans, public places, and a safety gate before you meet.",
  icons: {
    icon: "/icon.svg",
  },
};

export const viewport: Viewport = {
  themeColor: "#F8F1E7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${fraunces.variable} ${manrope.variable}`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
