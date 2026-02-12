import type { Metadata } from "next";
import "./globals.css";
import AppProvider from "@/components/AppProvider";
import Sidebar from "@/components/Sidebar";

export const metadata: Metadata = {
  title: "Riptask - AI-Powered Task & Project Manager",
  description:
    "Manage projects and tasks with infinite nesting, tags, and AI-powered task breakdown",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased font-sans">
        <AppProvider>
          <div className="flex h-screen bg-gray-50 dark:bg-gray-950">
            <Sidebar />
            <main className="flex-1 overflow-y-auto">
              <div className="max-w-4xl mx-auto p-6">{children}</div>
            </main>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}
