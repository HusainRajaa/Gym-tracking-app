import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { AuthProvider } from "@/context/AuthContext";
import { AuthModal } from "@/components/AuthModal";

export const metadata: Metadata = {
  title: "ApexLift - Modern Gym & Fitness Tracker",
  description: "Track your workouts, body weight, exercise progression, and strength gains with custom analytics.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ApexLift",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#0a0d14",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-background text-gray-100 flex flex-col selection:bg-accent-cyan/30 selection:text-white">
        <AuthProvider>
          <Navbar />
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
            {children}
          </main>
          <footer className="border-t border-border/40 py-6 text-center text-xs text-gray-500">
            <p>© {new Date().getFullYear()} ApexLift Gym Tracker • Multi-User Cloud & Mobile Ready</p>
          </footer>
          <AuthModal />
        </AuthProvider>
      </body>
    </html>
  );
}
