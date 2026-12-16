# tpu-audio-ai-assistant

Веб-приложение «Диктофон.ТПУ»: запись, расшифровка и хранение аудио.
Интерфейс — Next.js в `frontend/`, данные приходят с backend по адресу из
`NEXT_PUBLIC_API_URL`.

## Структура

| Путь         | Что там                                            |
| ------------ | -------------------------------------------------- |
| `frontend/`  | Next.js-приложение (App Router), Tailwind CSS 4     |
| `docs/`      | Материалы проекта                                   |
| `.github/workflows/deploy-pages.yml` | Сборка и выкладка на GitHub Pages |

## Запуск локально

```bash
cd frontend
npm install
npm run dev          # http://localhost:3000
```

Если backend уже поднят, укажите его адрес в `frontend/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:8080
```

Без него интерфейс работает, но показывает пустые списки.

## Деплой на GitHub Pages

Сайт проекта: **https://skorpion1941.github.io/tpu-audio-ai-assistant/**

Раздача на GitHub Pages статическая, поэтому приложение собирается
статическим экспортом (`output: "export"` в `frontend/next.config.ts`):
`npm run build` кладёт готовые HTML/CSS/JS в `frontend/out`.

### Что нужно сделать один раз

В настройках репозитория откройте **Settings → Pages** и в блоке
**Build and deployment** выберите источник **GitHub Actions**.

### Что происходит дальше

Workflow `.github/workflows/deploy-pages.yml` запускается на каждый пуш в
`main` и `dev` (и вручную кнопкой *Run workflow*):

1. ставит зависимости `frontend/` (`npm ci`);
2. собирает статический экспорт, подставляя в сборку подкаталог сайта
   (`/<имя-репозитория>/) как `NEXT_PUBLIC_BASE_PATH`;
3. выкладывает `frontend/out` на GitHub Pages.

Итог виден во вкладке **Actions**, а сама страница — по ссылке выше
(она же в выводе шага `Deploy`).

### Проверить сборку локально

```powershell
cd frontend
$env:NEXT_PUBLIC_BASE_PATH = "/tpu-audio-ai-assistant"
npm run build                 # результат в frontend/out
```

Без `NEXT_PUBLIC_BASE_PATH` сборка тоже проходит — тогда приложение
считает, что живёт в корне домена (так удобно для `next dev`).

### Что важно знать про статический экспорт

- **Сервера нет.** Никаких route handlers, server actions, cookies и
  `next/image` с оптимизацией — всё это требует Node.js на хостинге.
  Данные читаются в браузере, поэтому `cacheComponents`/`partialPrefetching`
  в конфиге отключены: PPR в экспорте запрещён.
- **Маршруты только статические.** Экран записи открывается по адресу
  `/recordings/?id=<id>`, а не `/recordings/<id>`: id известен только во
  время работы приложения, а Pages умеет отдавать лишь заранее собранные
  страницы.
- **Пути к файлам из `public/`** собираются через `assetPath()` из
  `frontend/src/lib/assetPath.ts` — обычный `<img src="/logos/…">` не знает
  про подкаталог сайта и на Pages отдал бы 404.
- **Адрес backend** для сборки на Pages задаётся переменной репозитория:
  **Settings → Secrets and variables → Actions → Variables →
  `NEXT_PUBLIC_API_URL`**. Пока переменной нет, интерфейс показывает
  пустые списки.
