import { assetPath } from "@/lib/assetPath";

/**
 * Логотипы ТПУ из макета.
 * Знак — монохромный (чёрный + белый), поэтому живёт на зелёной шапке.
 * Подвал — готовый логотип-локап из макета (зелёно-белый знак и надпись).
 */
export function TpuMark({ className }: { className?: string }) {
  return (
    <img
      src={assetPath("/logos/tpu-mark.svg")}
      alt=""
      aria-hidden="true"
      width={35}
      height={35}
      className={`shrink-0 ${className ?? ""}`}
    />
  );
}

/** Логотип в шапке: знак ТПУ + «Диктофон.ТПУ». */
export function HeaderLogo() {
  return (
    <div className="flex items-center gap-5">
      <TpuMark className="size-9" />
      <span className="text-[26px] leading-none font-bold tracking-tight text-white">
        Диктофон<span>.</span>ТПУ
      </span>
    </div>
  );
}

/** Логотип ТПУ в подвале — знак и трёхстрочная надпись одним изображением. */
export function FooterLogo() {
  return (
    <img
      src={assetPath("/logos/tpu-logo.svg")}
      alt="Томский политехнический университет"
      width={271}
      height={72}
    />
  );
}
