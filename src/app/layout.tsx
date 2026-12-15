import type { Metadata, Viewport } from "next";
import Script from "next/script";
import {
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import "./globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const notoSansDevanagari = Noto_Sans_Devanagari({
  subsets: ["devanagari", "latin"],
  variable: "--font-noto-devanagari",
  display: "swap",
});

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ["bengali", "latin"],
  variable: "--font-noto-bengali",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#059669",
};

export const metadata: Metadata = {
  title: "SmartAgri AI — Smart Agriculture Assistant",
  description:
    "AI leaf disease diagnostics, precision NPK & crop advisor, voice-enabled multilingual agronomist, weather spray suitability, and mandi profit analytics.",
  icons: {
    icon: "/icon.svg",
  },
};

const THEME_INIT_SCRIPT = `(function(){try{var k="agrismart_theme_v1";var s=localStorage.getItem(k);var d=s==="dark"||(s!=="light"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);if(d){document.documentElement.classList.add("dark");}else{document.documentElement.classList.remove("dark");}}catch(e){}})();`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${notoSansDevanagari.variable} ${notoSansBengali.variable} max-w-full overflow-x-hidden`}
    >
      <body className="relative max-w-full overflow-x-hidden bg-[#E8F3EC] font-sans antialiased dark:bg-[#070B0E]">
        <Script id="theme-init" strategy="beforeInteractive">
          {THEME_INIT_SCRIPT}
        </Script>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
