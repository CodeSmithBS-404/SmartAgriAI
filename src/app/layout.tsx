import type { Metadata } from "next";
import { AppProvider } from "@/context/AppContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriSmart AI — Smart Agriculture Assistant",
  description:
    "AI leaf disease diagnostics, precision NPK & crop advisor, voice-enabled multilingual agronomist, weather spray suitability, and mandi profit analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
