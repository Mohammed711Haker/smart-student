import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { Toaster } from "sonner";
import { arSA } from "@/lib/clerk/ar-localization";
import "./globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "الطالب الذكي | Smart Student",
  description: "منصة جامعية حديثة للطلاب وشؤون الطلاب والإدارة",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider
      localization={arSA}
      appearance={{
        variables: {
          colorPrimary: "#1a4731",
          fontFamily: "var(--font-cairo)",
          borderRadius: "1rem",
        },
      }}
    >
      <html lang="ar" dir="rtl">
        <body className={`${cairo.variable} font-sans antialiased bg-gray-50`}>
          {children}
          <Toaster richColors position="top-center" dir="rtl" />
        </body>
      </html>
    </ClerkProvider>
  );
}
