import type { Metadata } from "next";
import { Inter, Noto_Sans_TC } from "next/font/google";

import "@/app/globals.css";

const notoSansTc = Noto_Sans_TC({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "700"]
});

const inter = Inter({
  variable: "--font-display",
  subsets: ["latin"]
});

const themeInitializer = `
  (() => {
    try {
      const storedTheme = localStorage.getItem("theme");
      const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const theme = storedTheme ?? (prefersDark ? "dark" : "light");
      document.documentElement.classList.toggle("dark", theme === "dark");
    } catch (error) {
      document.documentElement.classList.remove("dark");
    }
  })();
`;

export const metadata: Metadata = {
  title: "個人介紹與作品集網站",
  description: "以 Next.js、Tailwind CSS 與 JSON 內容管理打造的個人品牌網站。"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant" suppressHydrationWarning>
      <body
        className={`${notoSansTc.variable} ${inter.variable} font-sans text-slate-950 antialiased dark:text-slate-50`}
      >
        <script dangerouslySetInnerHTML={{ __html: themeInitializer }} />
        {children}
      </body>
    </html>
  );
}
