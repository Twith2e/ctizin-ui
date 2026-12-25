import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import { SiteHeader } from "@/components/SiteHeader";
import Link from "next/link";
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
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line bg-surface">
          <Container className="grid gap-8 py-10 text-[15px] leading-normal text-muted md:grid-cols-[minmax(0,1fr)_auto] md:py-12">
            <div className="flex max-w-[56ch] flex-col gap-2">
              <span className="flex items-center gap-2 text-lg font-bold text-ink">
                <span aria-hidden className="size-2.5 rounded-full bg-spark" />
                Civora
              </span>
              <span>
                An independent archive of Nigerian politics. It is not a government or INEC website and supports no
                party or candidate.
              </span>
              <span>Your trail stays in this tab and is never sent anywhere.</span>
            </div>
            <nav aria-label="Footer" className="flex gap-x-8 gap-y-2 md:flex-col md:items-end">
              <Link href="/elections" className="font-bold">Elections</Link>
              <Link href="/offices" className="font-bold">Offices</Link>
              <Link href="/search" className="font-bold">Search</Link>
              <Link href="/methodology">Methodology</Link>
              <Link href="/corrections">Corrections</Link>
              <Link href="/verify">Help verify</Link>
              <Link href="/licensing">Licensing</Link>
            </nav>
          </Container>
        </footer>
      </body>
    </html>
  );
}
