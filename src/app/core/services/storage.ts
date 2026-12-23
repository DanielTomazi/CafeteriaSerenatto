const PREFIX = 'serenatto:';

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(PREFIX + key);
  } catch {
    return null;
  }
}

/** Ignora falhas: em navegação privada o site continua funcionando sem persistência. */
export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(PREFIX + key, value);
  } catch {
    return;
  }
}
