/** De dónde salen los textos sobre la Sierra. Ninguno va sin una fuente que se pueda leer. */
export interface Source { name: string; url: string }

export const SOURCES = {
  zapiti: { name: 'zapiti.es', url: 'https://zapiti.es/' },
  redex: { name: 'Redex, Sierra de Gata', url: 'https://redex.org/storage/media/documents/606/01-web-folleto-sierra-de-gata.pdf' },
  raya: { name: 'Mancomunidad Sierra de Gata', url: 'https://sierradegata.org/wp-content/uploads/2024/04/Red-de-aldeas-y-conjuntos-historicos-de-La-Raya-cacerena.pdf' },
  ancestral: { name: 'EscapadaRural', url: 'https://www.escapadarural.com/blog/sierra-de-gata-extremadura-ancestral/' },
  repsol: { name: 'Guía Repsol', url: 'https://www.guiarepsol.com/es/fichas/localidad/cilleros-2187/' },
  diccionariu: { name: 'Diccionariu de A Fala, M. Valeš (2022)', url: 'https://archive.org/details/diccionariu-a-fala-2022' },
} as const satisfies Record<string, Source>
