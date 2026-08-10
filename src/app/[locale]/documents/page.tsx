import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/i18n/get-dictionary";
import { localeFrom } from "@/i18n/params";
import { routes } from "@/lib/routes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const locale = await localeFrom(params);
  const t = await getDictionary(locale);
  return { title: t.documents.title };
}

/** El archivo es el mismo en los dos idiomas; el pie y la URL, no. */
const FILES = [
  { file: "flowers.avif", alt: "flowers" },
  { file: "lavender.avif", alt: "lavender" },
  { file: "max.avif", alt: "max" },
  { file: "sheets.avif", alt: "sheets" },
  { file: "violin.avif", alt: "violin" },
] as const;

export default async function Documents({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await localeFrom(params);
  const t = await getDictionary(locale);
  // El enlace lleva prefijo o abriría la ventana del documento en inglés.
  const documents = routes(locale).documents;

  return (
    <div className="flex flex-row gap-2">
      {FILES.map(({ file, alt }) => (
        <Link key={file} href={`${documents}/${file}`}>
          <Image
            src={`/${file}`}
            alt={t.documents[alt]}
            width={124}
            height={124}
            className="object-contain bg-amber-100/70 object-center aspect-square rounded-md"
          />
        </Link>
      ))}
    </div>
  );
}
