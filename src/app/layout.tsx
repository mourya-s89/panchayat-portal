import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { Providers } from "@/components/layout/Providers";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "Gram Panchayat Portal | Rural Civic Services",
  description: "Official portal for reporting and tracking civic issues in your village.",
  appleWebApp: {
    title: "Panchayat Portal",
    statusBarStyle: "default",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased min-h-screen flex flex-col`}>
        <Providers>
          <Navbar />
          <main className="flex-1 w-full max-w-4xl mx-auto px-4 pt-4 pb-24 md:pt-24 md:pb-8">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
