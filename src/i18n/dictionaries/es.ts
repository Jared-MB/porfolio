import type { Dictionary } from "./en";

/**
 * La anotación es la red: si falta una clave o sobra, `next build` falla y dice
 * cuál. Los nombres propios — Kristall, Transportes Bonampak, OpenJS Chat,
 * DayOS, AreWePlaying? — no se traducen a propósito.
 */
export const es: Dictionary = {
  meta: {
    title: "Jared Muñoz | Portafolio",
    description: "Jared Muñoz, Design Engineer y DX, Desarrollador Fullstack",
  },

  chrome: {
    home: "sobre-mi.txt",
    cv: "cv.pdf",
    github: "Github",
    linkedin: "LinkedIn",
    documents: "Mis Documentos",
    documentsWindow: "Mis documentos",
    redCross: "Cruz Roja Mexicana",
    redCrossLogo: "Cruz Roja Mexicana",
    gst: "Transportes Bonampak",
    gstLogo: "GST",
    kristall: "Kristall",
    kristallLogo: "Logo de Kristall",
    openJsChat: "OpenJS Chat",
    dayos: "DayOS",
    sfb: "Suspense Fallback Debugger",
    areWePlaying: "AreWePlaying?",
    settings: "Configuración",
    resetIcons: "Restablecer íconos",
  },

  home: {
    greeting: "Soy Jared",
    surname: "Muñoz.",
    role: "Design Engineer & Developer Experience.",
    tagline:
      "3 años de experiencia en desarrollo web creando sistemas y herramientas.",
  },

  cv: {
    title: "CV | Jared Muñoz",
    description:
      "Currículum de Jared Muñoz, Design Engineer y Desarrollador Fullstack.",
    frame: "CV de Jared Muñoz",
  },

  documents: {
    title: "Documentos | Jared Muñoz",
    flowers: "Flores",
    lavender: "Lavanda",
    max: "Max",
    sheets: "Partituras",
    violin: "Violín",
  },

  article: {
    onThisPage: "En esta página",
  },

  language: {
    label: "Idioma",
    en: "English",
    es: "Español",
  },
};
