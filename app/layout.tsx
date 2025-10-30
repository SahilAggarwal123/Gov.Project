import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "MGNREGA Data Analysis",
  description: "Analyze and visualize your Districts MGNREGA data with ease.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-slate-900 text-white min-h-screen">
        <div className="min-h-screen flex flex-col">
          <header className="border-b border-[color:var(--surface-3)] bg-[color:var(--surface)]/60 backdrop-blur supports-[backdrop-filter]:bg-[color:var(--surface)]/40 bg-violet-700/90 text-white">
            <div className="container-app flex items-center justify-between h-16">
              <Link href="/" className="inline-flex items-center gap-2">
                <span className="inline-block h-6 w-6 rounded bg-white" aria-hidden></span>
                <span className="font-semibold">MGNREGA Insights</span>
              </Link>
              <nav className="hidden sm:flex items-center gap-4 text-sm text-white/80">
                <Link href="/" className="hover:text-white">Dashboard</Link>
                <a href="https://mgnrega.nic.in/" target="_blank" rel="noreferrer" className="hover:text-white">Official Portal</a>
              </nav>
              <nav className="flex items-center gap-4">
                {/* other nav items */}
              </nav>
            </div>
          </header>

          <main className="flex-1 w-full">
            {/* increased outer padding for more spacing */}
            <div className="w-full mx-0 px-8 sm:px-12 lg:px-16 xl:px-24">
              {children}
            </div>
          </main>

          <footer className="mt-10 border-t border-[color:var(--surface-3)] py-6 text-sm text-[color:var(--muted-foreground)]">
            <div className="container-app flex flex-col sm:flex-row items-center justify-between gap-2">
              <p>© {new Date().getFullYear()} MGNREGA Insights</p>
              <p>
                Built with <span className="text-[color:var(--brand)]">Next.js</span> • Data courtesy of public APIs
              </p>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
