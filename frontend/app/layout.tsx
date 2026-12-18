import type { Metadata, Viewport } from "next";
import {
  Caveat,
  Outfit,
  Playfair_Display,
  Plus_Jakarta_Sans,
} from "next/font/google";
import PublicChromeWrapper from "@/components/PublicChromeWrapper";
import "./globals.css";

const outfit = Outfit({
  variable: "--font-outfit",
  subsets: ["latin"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  preload: false,
  style: ["normal", "italic"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  preload: false,
});

export const viewport: Viewport = {
  themeColor: "#0f6e47",
  width: "device-width",
  initialScale: 1,
};

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://smkmarhas.sch.id"
).replace(/\/$/, "");

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SMK Marhas Margahayu | SMK Pusat Keunggulan",
    template: "%s | SMK Marhas Margahayu",
  },
  description:
    "Website resmi SMK Marhas Margahayu Bandung - SMK Pusat Keunggulan dengan program keahlian Pengembangan Perangkat Lunak dan Gim (PPLG) serta Teknik Mesin Plus Otomotif.",
  keywords: [
    "SMK Marhas Margahayu",
    "SMK Pusat Keunggulan",
    "SPMB SMK Marhas 2027",
    "PPLG",
    "Teknik Mesin Plus Otomotif",
    "BKK SMK Marhas",
    "SMK Bandung",
  ],
  authors: [{ name: "SMK Marhas Margahayu" }],
  creator: "SMK Marhas Margahayu",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/images/logo-marhas.webp", type: "image/webp" },
    ],
    apple: [{ url: "/images/logo-marhas.webp", type: "image/webp" }],
    shortcut: ["/images/logo-marhas.webp"],
  },
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "SMK Marhas Margahayu",
    title: "SMK Marhas Margahayu | SMK Pusat Keunggulan",
    description:
      "Wujudkan masa depan unggul bersama SMK Marhas Margahayu. Program keahlian PPLG dan Teknik Mesin Plus Otomotif berstandar industri.",
    images: [
      {
        url: "/images/og-marhas.webp",
        width: 1200,
        height: 630,
        alt: "Gedung Utama SMK Marhas Margahayu - SMK Pusat Keunggulan",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SMK Marhas Margahayu | SMK Pusat Keunggulan",
    description:
      "Profil resmi SMK Marhas Margahayu Bandung. Program keahlian PPLG dan Teknik Mesin Plus Otomotif.",
    images: ["/images/og-marhas.webp"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${outfit.variable} ${plusJakarta.variable} ${playfair.variable} ${caveat.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-[#092218] text-white font-sans">
        <PublicChromeWrapper>{children}</PublicChromeWrapper>
      </body>
    </html>
  );
}
