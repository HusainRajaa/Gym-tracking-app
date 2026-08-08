import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "ApexLift - Modern Gym & Fitness Tracker",
  description: "Track your workouts, body weight, exercise progression, and strength gains with custom analytics.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-background text-gray-100 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
        <footer className="border-t border-border/40 py-6 text-center text-xs text-gray-500">
          <p>© {new Date().getFullYear()} ApexLift Gym Tracker • Next.js & FastAPI Stack</p>
        </footer>
      </body>
    </html>
  );
}
