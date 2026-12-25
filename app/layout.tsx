import type { Metadata } from "next";
import {
  Radio_Canada,
  Poppins,
  Source_Code_Pro,
  Barlow_Condensed,
} from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AmbientBackground from "@/components/AmbientBackground";
import BackToTop from "@/components/BackToTop";
import { LanguageProvider } from "@/components/LanguageProvider";

const radioCanada = Radio_Canada({
  variable: "--font-radio-canada",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  preload: false,
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const sourceCodePro = Source_Code_Pro({
  variable: "--font-source-code-pro",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  preload: false,
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://pragatijubogosthi.vercel.app"),
  title: "Pragati Jubo Gosthi | Est. 1993 — Society Sports Club",
  description:
    "Official hub of Pragati Jubo Gosthi (Est. 1993), Moulovi Bazar, Kuchiamora, Bauria, Sandwip, Chattagram. Live match scores, squad roster, club committee, grounds, and memories.",
  icons: {
    icon: "/images/crest.jpg",
    apple: "/images/crest.jpg",
  },
  openGraph: {
    title: "Pragati Jubo Gosthi | Est. 1993",
    description:
      "Youth Unity, Social Progress — Check live match scores, squad players, club committee, grounds, and free coaching courses.",
    images: ["/images/crest.jpg"],
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Pragati Jubo Gosthi | Est. 1993",
    description:
      "Official sports club hub — Matches, Players, Committee, Memories, Grounds & Courses.",
    images: ["/images/crest.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${radioCanada.variable} ${poppins.variable} ${sourceCodePro.variable} ${barlowCondensed.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <link rel="preconnect" href="https://res.cloudinary.com" />
        <link rel="dns-prefetch" href="https://res.cloudinary.com" />
      </head>
      <body className="min-h-full flex flex-col relative">
        <LanguageProvider>
          <AmbientBackground />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <BackToTop />
        </LanguageProvider>
      </body>
    </html>
  );
}
