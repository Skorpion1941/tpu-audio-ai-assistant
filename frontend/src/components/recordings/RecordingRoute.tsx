"use client";

import { useSearchParams } from "next/navigation";
import { RecordingLoader } from "@/components/recordings/RecordingLoader";

/**
 * id записи приходит параметром адреса (`/recordings/?id=…`), а не сегментом
 * пути: статический экспорт для GitHub Pages умеет отдавать только заранее
 * собранные страницы, а id записи известен лишь во время работы приложения.
 */
export function RecordingRoute() {
  const id = useSearchParams().get("id");
  return <RecordingLoader id={id} />;
}
