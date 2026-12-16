import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

/*
 * Фирменный шрифт ALS Sirius (Regular + Bold).
 * next/font сам хеширует файлы, раздаёт их с того же домена и прелоадит,
 * поэтому в globals.css достаточно сослаться на переменную.
 */
const alsSirius = localFont({
  src: [
    { path: "./fonts/ALS-Sirius-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ALS-Sirius-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-als-sirius",
  display: "swap",
  fallback: ["Inter", "system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Диктофон.ТПУ",
  description: "Записывайте, расшифровывайте и управляйте своими записями",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru" className={alsSirius.variable}>
      <body>{children}</body>
    </html>
  );
}
