import { showJa, showVi, type Explain } from "@/content/vocab";

/** Nghĩa / lời giải thích theo ngôn ngữ người học chọn (Việt, Nhật hoặc cả hai) */
export function Meaning({ vi, ja, explain, className = "", sub = "text-slate-500" }: { vi?: string; ja?: string; explain: Explain; className?: string; sub?: string }) {
  const v = showVi(explain) && vi ? vi : "";
  const j = showJa(explain) && ja ? ja : "";
  if (!v && !j) return null;
  return (
    <span className={className}>
      {v && <span lang="vi">{v}</span>}
      {v && j && <span className="text-slate-300"> · </span>}
      {j && (
        <span lang="ja" className={v ? sub : ""}>
          {j}
        </span>
      )}
    </span>
  );
}

/** Phiên âm /…/ */
export function Ipa({ ipa, className = "" }: { ipa?: string; className?: string }) {
  if (!ipa) return null;
  return <span className={`font-mono text-sky-700 ${className}`}>/{ipa}/</span>;
}
