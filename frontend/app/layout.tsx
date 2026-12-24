import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Sarthi",
  description: "Import daily stock prices from a CSV file",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="border-b">
          <nav className="mx-auto flex w-full max-w-5xl items-center gap-4 px-4 py-4 sm:gap-6 sm:px-6">
            <span className="text-lg font-semibold tracking-tight">Sarthi</span>
            <Link href="/" className="hover:underline">
              Import
            </Link>
            <Link href="/watchlist" className="hover:underline">
              Watchlist
            </Link>
            <Link href="/brief" className="hover:underline">
              Brief
            </Link>
          </nav>
        </header>
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
