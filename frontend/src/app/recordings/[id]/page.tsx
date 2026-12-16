import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
import { RecordingLoader } from "@/components/recordings/RecordingLoader";

/**
 * Экран записи по id из адреса. Данные читаются в клиенте, статической
 * оболочки у маршрута нет — он остаётся блокирующим.
 */
export const instant = false;

export default async function RecordingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto w-full max-w-[1920px] min-h-[1025px] flex-1 px-6 pt-12 pb-9">
        <RecordingLoader id={id} />
      </main>

      <SiteFooter />
    </div>
  );
}
