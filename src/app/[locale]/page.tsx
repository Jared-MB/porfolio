import { getDictionary } from "@/i18n/get-dictionary";
import { localeFrom } from "@/i18n/params";

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const locale = await localeFrom(params);
  const t = await getDictionary(locale);

  return (
    <div className="grid place-content-center h-full">
      <div className="flex flex-col gap-y-4">
        <h1 className="text-[clamp(3rem,13vw,8rem)] leading-[1.05] font-semibold text-balance">
          {t.home.greeting} <br />
          {t.home.surname}
        </h1>
        <p className="max-w-xl text-lg sm:text-xl lg:text-2xl">
          <strong>{t.home.role}</strong> {t.home.tagline}
        </p>
      </div>
    </div>
  );
}
