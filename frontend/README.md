# frontend

Интерфейс «Диктофон.ТПУ» на Next.js (App Router) и Tailwind CSS 4.

## Команды

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # статический экспорт в out/
```

`next start` для этой сборки не нужен: в `next.config.ts` включён
`output: "export"`, поэтому `npm run build` сразу даёт готовый набор
файлов в `out/` — его и раздаёт GitHub Pages.

## Окружение

| Переменная              | Назначение                                                     |
| ----------------------- | -------------------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`   | адрес backend; пусто — интерфейс показывает пустые списки       |
| `NEXT_PUBLIC_BASE_PATH` | подкаталог сайта (`/tpu-audio-ai-assistant`); пусто — корень домена |

Обе переменные встраиваются в сборку, поэтому менять их нужно до `npm run build`.
`NEXT_PUBLIC_BASE_PATH` дублирует `basePath` из `next.config.ts` и нужен
обычным тегам (`<img>`) — их Next не переписывает.

## Устройство

- `src/app/` — маршруты: `/`, `/recordings` (экран записи по `?id=`), `/tmpaccess`.
- `src/components/` — интерфейс, `src/lib/` — клиент backend, формат дат, аудиоплеер.
- Статика из `public/` подключается через `assetPath()` из `src/lib/assetPath.ts`.
