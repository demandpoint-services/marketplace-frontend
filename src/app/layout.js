import "./globals.css";

import LayoutClient from "@/components/LayoutClient";
import { Inter, Geist_Mono, Montserrat } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-montserrat",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
});

export const metadata = {
  metadataBase: new URL("https://www.demandpoint.app"),

  title: {
    default: "Demand Point | Nigeria's Multi-Service Marketplace",
    template: "%s | Demand Point",
  },

  description:
    "Demand Point connects clients with trusted artisans, vendors, venues, workspaces, and professionals across Nigeria.",

  applicationName: "Demand Point",

  keywords: [
    "Demand Point",
    "DemandPoint",
    "Nigeria marketplace",
    "artisans in Nigeria",
    "hire professionals Nigeria",
    "service marketplace Nigeria",
    "vendors Nigeria",
    "book venues Nigeria",
    "workspaces Nigeria",
  ],

  authors: [
    {
      name: "Demand Point Skills and Services",
    },
  ],

  creator: "Demand Point Skills and Services",
  publisher: "Demand Point Skills and Services",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    title: "Demand Point | Nigeria's Multi-Service Marketplace",

    description:
      "Connect with trusted artisans, vendors, venues, workspaces, and professionals across Nigeria.",

    url: "https://www.demandpoint.app",

    siteName: "Demand Point",

    locale: "en_NG",

    type: "website",

    images: [
      {
        url: "/opengraph-image.png",

        width: 1200,

        height: 630,

        alt: "Demand Point | Nigeria's Multi-Service Marketplace",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Demand Point | Nigeria's Multi-Service Marketplace",

    description:
      "Connect with trusted artisans, vendors, venues, workspaces, and professionals across Nigeria.",

    images: ["/opengraph-image.png"],
  },

  robots: {
    index: true,

    follow: true,

    googleBot: {
      index: true,

      follow: true,

      "max-image-preview": "large",

      "max-snippet": -1,

      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${inter.variable} ${geistMono.variable} ${montserrat.variable}`}>
      <body className="min-h-screen bg-black font-sans text-white antialiased md:pb-0">
        <GoogleOAuthProvider clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}>
          {/* 
            CartProvider must wrap LayoutClient because Navbar is
            rendered from inside LayoutClient.
          */}
          <CartProvider>
            <LayoutClient>{children}</LayoutClient>
          </CartProvider>
        </GoogleOAuthProvider>
      </body>
    </html>
  );
}
