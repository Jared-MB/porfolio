import Image from "next/image";
import Link from "next/link";
import { Handwriting, Quote } from "@/components/article/prose";
import { ImageCompare } from "@/components/ui/image-compare";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

function Subtitle({ children }: { children: React.ReactNode }) {
  return <h3 className="font-semibold text-xl py-2 pt-6">{children}</h3>;
}

export function ProductEngineer() {
  return (
    <div className="flex flex-col gap-6 p-8">
      <p>
        Durante esta última parte de mi instancia en Cruz Roja, fui asignado
        como <strong>Ingeniero de Producto & Experiencia de Desarrollo</strong>{" "}
        en el proyecto más grande del departamento de Sistemas, donde estuve a
        cargo de otros 2 desarrolladores en el frontend debido a mi experiencia
        previa trabajando con esta aplicación.
      </p>
      <Subtitle>El punto de inflexión</Subtitle>
      <p>
        El sistema entero desde el backend hasta el frontend estaba
        prácticamente escrito sin librerías externas, las pocas que habia eran
        por medio de cdn's lo cual no era lo más óptimo, esto sumado a un mal
        diseño de arquitectura, pocas o nulas convenciones en el código y
        archivos o funciones con más de 1500 líneas de código, ocasionaban bugs
        o{" "}
        <Tooltip>
          <TooltipTrigger className="underline">side effects</TooltipTrigger>
          <TooltipContent>Efectos secundarios no deseados</TooltipContent>
        </Tooltip>{" "}
        constantes de los cuales muchos nos enterabamos hasta producción.
      </p>
      <p>
        Todas las malas bases que arrastramos desde el inicio nos forzaban a
        pasar más tiempo arreglando fallos que creando nuevas funcionalidades, y
        por cada funcionalidad que lograbamos agregar, salian nuevos bugs por
        todo lo anterior. Por ende, se tomó la desición de migrar el proyecto
        existente a tecnologías modernas con mejores desiciones de arquitectura.
      </p>
      <Subtitle>Selección de lenguajes y frameworks</Subtitle>
      <p>
        El lenguaje principal que usabamos en el frontend era javascript puro,
        sin compilar ni minificar, por lo tanto, decidimos integrar Node.js
        junto con todo el ecosistema de paquetes de npm.
      </p>
      <p>
        Como manejador de paquetes usamos pnpm en lugar de npm (esto debido a
        que por esas fechas se reportaron varios{" "}
        <Tooltip>
          <TooltipTrigger className="underline">
            supply chain attacks
          </TooltipTrigger>
          <TooltipContent>
            Ataque que compromete una dependencia o proveedor de confianza para
            infiltrarse en quienes lo usan.
          </TooltipContent>
        </Tooltip>{" "}
        en los paquetes de npm), el cual tuvimos que configurar correctamente
        para evitar cualquier incidente no deseado con las librerias.
      </p>
      <p>
        Seleccionamos <strong>typescript</strong> como lenguaje principal y{" "}
        <strong>react</strong> como librería para construir nuestra UI, si bien
        usar react solo es una opción válida, no sería la mejor opción para
        reconstruir nuestra aplicación, necesitabamos un framework confiable y
        que creciera con nosotros.
      </p>
      <p>
        Next.js y Tanstack Start fueron los dos frameworks por los que estuvimos
        decidiendo, pero escogimos <strong>Tanstack Start</strong>, que aunque
        es un framework relativamente nuevo, tenía todo lo que necesitabamos,
        pensado para construir con typescript, renderizado desde el servidor,
        independencia de algún servicio de hosting o infraestructura y una
        excelente intregración con las demás librerias del ecosistema de
        Tanstack que ya planeabamos usar.
      </p>
      <Subtitle>Arquitectura y herramientas de DX</Subtitle>
      <p>
        Seleccionar la arquitectura de la aplicación era lo más importante para
        asegurar que no se repita el error del repositorio anterior, archivos
        con más de 1500 líneas de código, variables con nombres confusos, y
        módulos prácticamente inexistentes.
      </p>
      <p>
        Por lo cual se optó por una <strong>Screaming Architecture</strong>, que
        básicamente significa “gritar” de que trata dicho módulo, no que
        tecnología estamos usando, sino simplemente cual es el propósito de
        dichos archivos, tratando de mantenerlo lo más agnóstico posible al
        framework que estábamos usando. Entonces usamos estructura de carpetas
        donde teníamos components, hooks, queries, services, utils y adapters,
        estructura que se repetía en cada módulo, gracias a esto se puede
        escalar cada módulo y agregar nuevos módulos de manera sencilla.
      </p>
      <p>
        Pero sabíamos que crear esta estructura para cada módulo que se fuera a
        agregar era un poco tedioso, por lo cual creamos un paquete interno para
        crear dicha estructura. Contruimos un <strong>CLI</strong> que nos
        permitía generar todo un módulo con código a manera de ejemplo que
        permitirá a futuros desarrolladores guiarse para seguir creando y
        manteniendo esta arquitectura.
      </p>
      <Image
        src="/crm-cli.avif"
        width={600}
        height={116}
        alt="CRM CLI"
        className="aspect-150/29 w-full"
      />
      <p>
        Además, en el contexto de este proyecto ya habia varios paquetes,
        herramientas y aplicaciones, por lo que hacer la configuración inicial
        para poder desarrollar era esperar a ser agregado a cada repositorio,
        descargar, instalar e iniciar cada aplicación por separado. Por lo
        tanto, se implemento un monorepo que contuviera todo lo relacionado con
        el contexto del proyecto, para esto usamos <strong>Turborepo</strong> y{" "}
        <strong>pnpm workspaces</strong> para ayudarnos con la orquestación de
        las diversas aplicaciones y el manejo de las dependencias.
      </p>
      <p>
        Ahora con un solo comando podemos compilar, ejecutar los tests, checar
        los tipos de datos, validar el estilo y formato del código, y ejecutar
        las diversas aplicaciones, además de tenerlas en caché en caso de que
        alguna aplicación no tuviera cambios.
      </p>
      <Subtitle>Rediseño</Subtitle>
      <p>
        Uno de los cambios más radicales dentro del proyecto fue el rediseño
        completo de todas las rutas, fueron un total de 57 páginas que se
        crearon, algunas fueron rediseños de páginas ya existentes mientras que
        muchas otras fueron pensadas desde cero.
      </p>
      <ImageCompare
        before={{
          src: "/vacations-before.avif",
          alt: "Página de vacaciones antes del rediseño",
          width: 963,
          height: 507,
        }}
        after={{
          src: "/vacations-after.avif",
          alt: "Página de vacaciones después del rediseño",
          width: 970,
          height: 469,
        }}
        sliderLabel="Comparar página de vacaciones antes y después"
      />
      <ImageCompare
        before={{
          src: "/vacations-request-before.avif",
          alt: "Solicitud de vacaciones antes del rediseño",
          width: 959,
          height: 643,
        }}
        after={{
          src: "/vacations-request-after.avif",
          alt: "Solicitud de vacaciones después del rediseño",
          width: 979,
          height: 524,
        }}
        sliderLabel="Comparar solicitud de vacaciones antes y después"
      />
      <p>
        El objetivo era crear una interfaz moderna, limpia, accesible y poniendo
        un especial detalle y cuidado en la experiencia de usuario, para ello,
        se tomo como inspiración aplicaciones existentes con estos mismos
        objetivos, por lo que sitios como{" "}
        <strong>Vercel, Linear y Railway</strong> fueron clave como gran fuente
        de inspiración para desarrollar nuestro propio sistema de diseño,{" "}
        <strong>
          entender que hacian ellos para tener una excelente experiencia de
          usuario
        </strong>{" "}
        fue importante para saber{" "}
        <strong>como podiamos trasladarlo a nuestra aplicación</strong>.
      </p>
      <ImageCompare
        before={{
          src: "/vacations-detail-before.avif",
          alt: "Detalle de vacaciones antes del rediseño",
          width: 966,
          height: 510,
        }}
        after={{
          src: "/vacations-detail-after.avif",
          alt: "Detalle de vacaciones después del rediseño",
          width: 964,
          height: 510,
        }}
        sliderLabel="Comparar detalle de vacaciones antes y después"
      />
      <ImageCompare
        before={{
          src: "/requests-before.avif",
          alt: "Página de solicitudes antes del rediseño",
          width: 966,
          height: 510,
        }}
        after={{
          src: "/requests-after.avif",
          alt: "Página de solicitudes después del rediseño",
          width: 969,
          height: 514,
        }}
        sliderLabel="Comparar página de solicitudes antes y después"
      />
      <p>
        Pero crear un sistema de diseño no es tarea fácil, para asegurar un
        diseño consistente a través de todas las páginas y que futuras
        aplicaciones tuvieran un estilo similar, se creó y configuro un paquete
        interno con todos los componentes de UI, actualmente dicho paquete
        contiene 41 componentes completamente agnósticos al framework de React
        que se utilice y que pueden ser implementado en nuevos desarrollos.
      </p>
      <Subtitle>Despliegue</Subtitle>
      <p>
        Anteriormente los despliegues eran copiar carpetas de un fichero a otro
        y esperar que no hubiera ningún error, por lo tanto, el código que
        recibían los usuarios eran los archivos fuente, código que aún mantenian
        comentarios, sin compilar y sin ser minificado, que se traducía en
        tiempos de carga innecesarios y que podía ser arreglado fácilmente.
      </p>
      <p>
        Ahora se tiene un paso de compilación antes de llevar el código a
        producción, donde podemos checar que no se tengan errores de tipo de
        datos (que suelen ser las causas principales por las que una aplicación
        puede fallar), además podemos eliminar comentarios y minificar el código
        para que el usuario reciba solo lo necesario para que la aplicación
        funcione.
      </p>
      <p>
        Al usar node, el despliegue se remplazó por pm2, que nos permite
        mantener un proceso de terminal en segundo plano, y que con un solo
        comando «pm2 restart [service]» podemos reiniciar el servidor en caso de
        alguna actualización o error con un downtime &lt; 2s
      </p>
      <Subtitle>Conclusión</Subtitle>
      <p>
        Esta fue mi última etapa en mi camino por Cruz Roja, por lo que me llena
        de emoción y orgullo, pero también de nostalgia, ver hacia atrás
        recordando todas las experiencias aprendidas y vividas durante esta
        estancia aquí, experiencias que me definen ahora como persona y como
        profesionista.
      </p>
      <p>
        Además reforzó un pensamiento que siempre tengo presente al momento de
        desarrollar software, creamos para los usuarios, y nuestros desarrollos
        deberán estar centrados únicamente en mejorar su calidad de vida, si un
        usuario no tiene ninguna fricción al usar nuestro producto es que
        hicimos bien nuestro trabajo y un sistema con quejas constantes se
        traduce en malos ingenieros.
      </p>
      <Quote author="Jony Ive, LoveFrom">
        “Lo que hacemos da testimonio de quiénes somos. La gente percibe el
        cuidado y percibe el descuido.”
      </Quote>
      <p>
        Agradezco al equipo de Sistemas y a Cruz Roja Mexicana por abrirme las
        puertas una vez más y confiar en mi, a mi equipo{" "}
        <Link
          className="underline italic"
          href="https://github.com/Hugo-Sainz"
          target="_blank"
        >
          @hugosainz
        </Link>
        ,{" "}
        <Link
          className="underline italic"
          href="https://github.com/randy0227"
          target="_blank"
        >
          @randy0227
        </Link>{" "}
        y{" "}
        <strong className="italic">
          @<Handwriting>D</Handwriting>
        </strong>
        , un grupo de excelentes ingenieros e ingenieras, sin ellos este hubiera
        sido un trabajo imposible, y a todas aquellas personas que hicieron de
        mi estancia una experiencia maravillosa, a aquellos que me hicieron
        cambiar de punto de vista y me sacaron de mi zona de confort, siempre se
        los agradeceré y los recordaré.
      </p>
    </div>
  );
}
