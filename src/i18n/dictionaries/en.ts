/**
 * El inglés es la fuente: `es.ts` se anota con `Dictionary` y no compila si le
 * falta una clave. Acá van los textos cortos — el cromo de las ventanas, la
 * portada, los metadatos —; la prosa larga vive en los .mdx de cada artículo,
 * que es donde se puede escribir como prosa y no como diccionario.
 */
export const en = {
  meta: {
    title: "Jared Muñoz | Portfolio",
    description: "Jared Muñoz, Design Engineer and DX, Fullstack Developer",
  },

  /** Iconos del escritorio y títulos de ventana. */
  chrome: {
    home: "about-me.txt",
    cv: "cv.pdf",
    github: "Github",
    linkedin: "LinkedIn",
    documents: "My Documents",
    documentsWindow: "My documents",
    redCross: "Mexican Red Cross",
    redCrossLogo: "Mexican Red Cross",
    gst: "Transportes Bonampak",
    gstLogo: "GST",
    kristall: "Kristall",
    kristallLogo: "Kristall Logo",
    openJsChat: "OpenJS Chat",
    dayos: "DayOS",
    sfb: "Suspense Fallback Debugger",
    areWePlaying: "AreWePlaying?",
    settings: "Settings",
    resetIcons: "Reset icon positions",
  },

  home: {
    greeting: "I'm Jared",
    surname: "Muñoz.",
    role: "Design Engineer & Developer Experience.",
    tagline:
      "3 years of experience in web development creating systems and tools.",
  },

  cv: {
    title: "CV | Jared Muñoz",
    description:
      "Jared Muñoz's résumé, Design Engineer and Fullstack Developer.",
    frame: "Jared Muñoz CV",
  },

  documents: {
    title: "Documents | Jared Muñoz",
    flowers: "Flowers",
    lavender: "Lavender",
    max: "Max",
    sheets: "Sheets",
    violin: "Violin",
  },

  article: {
    onThisPage: "On this page",
  },

  language: {
    label: "Language",
    en: "English",
    es: "Español",
  },
} as const;

/** La forma que cualquier otro idioma tiene que cumplir. */
export type Dictionary = {
  [K in keyof typeof en]: { [P in keyof (typeof en)[K]]: string };
};
