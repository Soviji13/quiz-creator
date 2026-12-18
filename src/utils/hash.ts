/* Genera un hash determinista corto (FNV-1a de 32 bits en base 36) */
export function generateDeterministicHash(value: string): string {
  let hash = 0x811c9dc5;

  for (let i = 0; i < value.length; i++) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }

  return (hash >>> 0).toString(36);
}

/* Construye el prefijo determinista asociado a la ruta de una nota */
export function getNoteIdPrefix(sourcePath: string): string {
  return `${generateDeterministicHash(sourcePath.trim())}:`;
}
