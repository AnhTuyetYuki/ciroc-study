import Link from "next/link";

/**
 * Thanh tên trang dính ngay dưới thanh menu: nút quay lại, tên trang, nút chính bên phải.
 * Luôn hiện khi cuộn.
 */
export function PageHead({
  back,
  title,
  sub,
  actions,
}: {
  back?: { href: string; label: string };
  title: React.ReactNode;
  sub?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="sticky top-12 z-20 -mx-4 mb-4 flex min-h-14 flex-wrap items-center gap-x-3 gap-y-1 border-b border-amber-100 bg-amber-50/95 px-4 py-2 backdrop-blur lg:-mx-8 lg:px-8">
      {back && (
        <Link href={back.href} className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-sm font-bold ring-1 ring-amber-200 hover:bg-amber-100">
          ← {back.label}
        </Link>
      )}
      <h1 className="min-w-0 text-xl font-extrabold sm:text-2xl">{title}</h1>
      {sub && <div className="min-w-0 text-sm text-slate-500">{sub}</div>}
      {actions && <div className="ml-auto flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
