/**
 * Divide una descripción en ítems legibles.
 * Corta por saltos de línea o por guiones usados como viñeta
 * (al inicio del renglón o rodeados de espacios: "Tarea A - Tarea B"),
 * sin romper palabras compuestas ni rangos ("Front-end", "2024-2025").
 */
export const splitDescription = (text) =>
  String(text || '')
    .split(/\r?\n|\s+[-–•]\s+/)
    .map((line) => line.replace(/^\s*[-–•◊]\s*/, '').trim())
    .filter(Boolean);
