// text-utils.js: Normalización consistente de textos en toda la app

// Quita paréntesis y su contenido: "nombre (detalle)" -> "nombre"
export const PAREN_RE = /\s*\([^)]*\)\s*/g;

// Normaliza cadenas: minúsculas, sin diacríticos, sin paréntesis, trim + colapso espacios y limpia símbolos
export function normalizeText(s) {
  return (s || "")
    .replace(PAREN_RE, " ")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-ñ]/g, "");
}

