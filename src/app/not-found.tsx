import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mt-16 px-4 text-center">
      <div className="text-6xl">🙈</div>
      <p className="mt-4 text-xl font-bold">Không tìm thấy trang</p>
      <Link href="/" className="btn mt-6 bg-slate-100">Về trang đầu</Link>
    </main>
  );
}
