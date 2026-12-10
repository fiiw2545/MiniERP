import type { Metadata } from "next";
import { Noto_Sans_Thai } from "next/font/google";
import "./globals.css";

const font = Noto_Sans_Thai({
  variable: "--font-sans-th",
  subsets: ["thai", "latin"],
});

export const metadata: Metadata = {
  title: "Mini ERP",
  description: "หน้าเว็บ ERP สำหรับใช้งาน Mini ERP API",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${font.variable} h-full antialiased`}>
      <body className="min-h-full bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
