import type { Metadata } from "next";
import "./globals.css";
import { FloatingLogout } from "@/components/FloatingLogout";

export const metadata: Metadata = {
  title: "AI Interview Prep",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gray-950 text-white antialiased">
        <FloatingLogout />
        {children}
      </body>
    </html>
  );
}
