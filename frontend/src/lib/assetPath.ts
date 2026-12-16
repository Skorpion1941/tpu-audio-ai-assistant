/**
 * Подкаталог, в котором живёт сайт. На GitHub Pages это `/<имя-репозитория>/`,
 * локально — пустая строка. Значение задаётся при сборке переменной
 * NEXT_PUBLIC_BASE_PATH и должно совпадать с `basePath` в next.config.ts.
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(
  /\/+$/,
  "",
);

/**
 * Адрес файла из `public/`. Next сам добавляет подкаталог только к своим
 * ресурсам и к ссылкам маршрутов, поэтому пути в обычных тегах собираем здесь.
 */
export function assetPath(path: string): string {
  return `${BASE_PATH}/${path.replace(/^\/+/, "")}`;
}
