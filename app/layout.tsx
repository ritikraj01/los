import "./globals.css";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "@/app/components/theme-provider";
import { Toaster } from "@/app/components/ui/sonner";
import { ApplicationProvider } from '@/app/lib/application-context';

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Loan Origination System",
  description: "A system for managing loan originations",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light">
          <ApplicationProvider>
            {children}
          </ApplicationProvider>
          <Toaster position="bottom-right" />
        </ThemeProvider>
      </body>
    </html>
  );
}