import { BrandMark } from "@/components/brand-mark";

// Footer del sitio de la empresa: solo marca y copyright, sin accesos
// a la tienda ni al admin.
export function SiteFooter() {
  return (
    <footer className="border-t border-border px-4 py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
        <BrandMark compact />
        <p className="text-sm text-muted-foreground">© 2026 ATHL8</p>
      </div>
    </footer>
  );
}
