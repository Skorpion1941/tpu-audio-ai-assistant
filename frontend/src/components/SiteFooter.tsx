import { FooterLogo } from "@/components/Logo";

export function SiteFooter() {
  return (
    <footer className="bg-black text-white">
      <div className="mx-auto w-full max-w-[1248px] px-4 pt-[60px] pb-10 sm:px-6">
        <FooterLogo />
        <div className="mt-[60px] border-t border-white/90 pt-[19px] text-[15px] leading-[1.35] font-semibold">
          <p>© 2026 Национальный исследовательский</p>
          <p>Томский политехнический университет</p>
        </div>
      </div>
    </footer>
  );
}
