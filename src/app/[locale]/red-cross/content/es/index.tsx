import Image from "next/image";
import { H1, Handwriting } from "@/components/article/prose";
import { Separator } from "@/components/ui/separator";
import { ArticleTabs, ReadingTime, WhenTab } from "../../_components/tab";
import { ArticlesTabs } from "./articles-tabs";

export const meta = {
  title: "Cruz Roja Mexicana | Jared Muñoz",
  description:
    "Dos etapas en el departamento de Sistemas de la Cruz Roja Mexicana, delegación Puebla: servicio social como Desarrollador de Software y prácticas profesionales como Frontend Tech Lead e Ingeniero de Software.",
};

// ~1,240 palabras a 200 palabras/min. Actualizar "developer" cuando se escriba.
const READING_MINUTES = { engineer: 6, developer: 1 } as const;

export default function ES() {
  return (
    <ArticleTabs defaultValue="engineer">
      <div className="border-x border-x-muted">
        <div className="px-8 py-16 pt-20 flex flex-col gap-16">
          <header className="flex flex-col gap-2">
            <H1>Cruz Roja Mexicana</H1>
            <p className="font-medium text-balance!">
              Tuve dos etapas en el departamento de Sistemas de Cruz Roja
              Mexicana de la ciudad de Puebla. Primero como Desarrollador de
              Software y posteriormente como Ingeniero de Producto & Experiencia
              de Desarrollo.
            </p>
          </header>
          <div className="flex flex-row gap-16 items-start">
            <div className="flex flex-col items-start gap-0.5">
              <span className="font-medium">Publicado</span>
              <time
                dateTime="2026-07-01"
                className="text-muted-foreground/70 text-sm font-light"
              >
                Diciembre 9, 2026
              </time>
            </div>
            <div className="flex flex-col items-start gap-0.5">
              <span className="font-medium">Tiempo de lectura</span>
              <span className="text-muted-foreground/70 text-sm font-light">
                <ReadingTime minutes={READING_MINUTES} />
              </span>
            </div>
          </div>
        </div>
        <Separator />
        <ArticlesTabs />
        <Separator />
        <footer className="px-4 py-4 flex flex-col-reverse md:grid gap-4 md:grid-cols-2 md:items-center">
          <Image
            src="/cruz-roja-h.avif"
            width={178}
            height={74}
            alt="Cruz Roja Mexicana"
          />
          <WhenTab tag="engineer">
            <small className="inline-block text-xs text-muted-foreground/70 md:text-right px-3 text-balance! md:text-pretty!">
              Y gracias{" "}
              <strong className="italic">
                "<Handwriting>D</Handwriting>"
              </strong>
              , por el ánimo día tras día, por hacerme enamorar otra vez de lo
              que hago y por enseñarme que las personas que admiras también
              pueden admirarte de vuelta.
            </small>
          </WhenTab>
        </footer>
      </div>
    </ArticleTabs>
  );
}
