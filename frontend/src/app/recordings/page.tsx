import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RecordingSkeleton } from "@/components/recordings/RecordingLoader";
import { RecordingRoute } from "@/components/recordings/RecordingRoute";

/**
 * Экран записи. Данные читаются в клиенте по id из адреса, поэтому у
 * маршрута нет статического содержимого — только скелетон в Suspense.
 */
export default function RecordingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1920px] min-h-[1025px] flex-1 px-6 pt-12 pb-9">
        <Suspense fallback={<RecordingSkeleton />}>
          <RecordingRoute />
        </Suspense>
      </main>

      <SiteFooter />
    </div>
  );
}
