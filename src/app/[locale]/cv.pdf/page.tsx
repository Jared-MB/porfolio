import type { Metadata } from "next";
import { getDictionary } from "@/i18n/get-dictionary";
import { localeFrom } from "@/i18n/params";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await localeFrom(params);
  const t = await getDictionary(locale);
  return { title: t.cv.title, description: t.cv.description };
}

export default async function CV({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await localeFrom(params);
  const t = await getDictionary(locale);

  return (
    <iframe
      className="w-full h-full"
      src="https://jared-mb.kristall.app/Jared_Munoz_FullStack-Developer.pdf"
      title={t.cv.frame}
    />
  );
}
