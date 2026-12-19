import { getT } from "@/lib/i18n-server";

/** Ghi nguồn hình ảnh (giấy phép CC-BY 4.0 của Twemoji yêu cầu) */
export async function Credits() {
  const t = await getT();
  return (
    <p className="px-4 py-6 text-center text-xs text-slate-400">
      {t("Hình minh họa", "イラスト", "Illustrations")}: <a className="underline" href="https://github.com/jdecked/twemoji" target="_blank" rel="noreferrer">Twemoji</a>{" "}
      (© Twitter, Inc. {t("và các tác giả khác", "ほか", "and other contributors")},{" "}
      <a className="underline" href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC-BY 4.0</a>)
    </p>
  );
}
