import "@fontsource-variable/nunito";
import "@fontsource-variable/noto-sans-bengali";
import "katex/dist/katex.min.css";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/navigation/header";
import { LanguageProvider } from "@/components/shared/language";

export const metadata: Metadata = {
  title: { default: "Porashona CSE: Understand Computer Science", template: "%s · Porashona CSE" },
  description: "Interactive lessons, visualizers and coding practice for Computer Science students in Bangladesh and beyond.",
  applicationName: "Porashona",
  icons: { icon: "/icon.png", apple: "/apple-icon.png" },
  openGraph: {
    type: "website",
    siteName: "Porashona",
    title: "Porashona CSE: Understand Computer Science",
    description: "Learn programming, algorithms, operating systems, and machine learning through interactive lessons and practice.",
    images: [{ url: "/brand/porashona-social.jpg", width: 1200, height: 630, alt: "Porashona — learn, explore, build" }],
  },
};
const themeScript = `try{var t=localStorage.getItem("porashona.theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="flex min-h-screen flex-col">
        <LanguageProvider>
          <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-3">Skip to content</a>
          <Header /><main id="main" className="flex-1">{children}</main><Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}
