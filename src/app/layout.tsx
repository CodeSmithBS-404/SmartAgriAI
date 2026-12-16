import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import {
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
  Plus_Jakarta_Sans,
} from "next/font/google";
import { ThemeInitScript } from "@/components/ThemeInitScript";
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

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const serverTheme: "light" | "dark" =
    cookieStore.get("smartagri_theme")?.value === "dark" ? "dark" : "light";

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${notoSansDevanagari.variable} ${notoSansBengali.variable} max-w-full overflow-x-hidden${
        serverTheme === "dark" ? " dark" : ""
      }`}
    >
      <body className="relative max-w-full overflow-x-hidden bg-[#F5F6F1] font-sans antialiased dark:bg-[#080D0A]">
        <ThemeInitScript />
        <AppProvider initialTheme={serverTheme}>{children}</AppProvider>
      </body>
    </html>
  );
}
