import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import { Links, NavLinks } from "@/components/NavLinks";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Container } from "@/components/ui";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  variable: "--font-atkinson",
  subsets: ["latin"],
  weight: ["400", "700"],
});

export const metadata: Metadata = {
  title: { default: "Civora", template: "%s · Civora" },
  description: "An independent archive of Nigerian politics, with every fact sourced and labelled.",
};

// Applies a saved theme before first paint so there is no flash.
const themeScript = `try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={atkinson.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh w-full flex-col bg-bg">
        <header className="border-b border-line bg-surface">
          <Container className="flex flex-wrap items-center gap-x-7 gap-y-2 py-2">
            <Link
              href="/"
              className="flex min-h-12 items-center text-[22px] font-bold text-ink no-underline md:text-[26px]"
            >
              Civora
            </Link>
            <nav aria-label="Main" className="flex flex-wrap gap-x-6 gap-y-1">
              <Suspense fallback={<Links />}>
                <NavLinks />
              </Suspense>
            </nav>
            <span className="flex-1" />
            <ThemeToggle />
          </Container>
        </header>
        <main className="flex-1 pb-14">{children}</main>
        <footer className="border-t border-line bg-surface">
          <Container className="flex flex-col gap-x-10 gap-y-2 pb-10 pt-8 text-[15px] leading-normal text-muted md:flex-row md:flex-wrap">
            <strong className="text-ink">Civora is an independent archive.</strong>
            <span>It is not a government or INEC website and supports no party or candidate.</span>
          </Container>
        </footer>
      </body>
    </html>
  );
}
