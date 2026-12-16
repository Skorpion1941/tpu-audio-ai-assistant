import type { NextConfig } from "next";

/*
 * Сборка идёт статическим экспортом: GitHub Pages раздаёт только файлы,
 * сервера Next.js там нет. Результат сборки — каталог `out`.
 *
 * Сайт репозитория живёт в подкаталоге `/<имя-репозитория>/`, поэтому
 * префикс пути приходит извне (переменная NEXT_PUBLIC_BASE_PATH в CI).
 * Пустое значение оставляет приложение в корне — так удобно запускать
 * `next dev` и `next start` локально.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  output: "export",
  // Каждый маршрут становится каталогом с index.html — так GitHub Pages
  // отдаёт страницы без ручных переписываний URL.
  trailingSlash: true,
  basePath,
  // Оптимизатор картинок требует сервер, в статическом экспорте его нет.
  images: { unoptimized: true },
  // `cacheComponents` (вместе с `partialPrefetching`) включает PPR, а он в
  // экспорте запрещён: «PPR cannot be enabled in export mode». Данные здесь
  // всё равно читаются в браузере, так что кеширование на сервере не нужно.
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
