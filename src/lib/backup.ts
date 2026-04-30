// Utilitário de backup completo dos dados do Lume
// Exporta/importa um arquivo JSON com todas as informações persistidas.

const STORAGE_KEYS = [
  'lume_config',
  'lume_ingredients',
  'lume_recipes',
  'lume_sales',
  'lume_shopping',
  'lume_waste',
] as const;

export interface LumeBackup {
  app: 'Lume';
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}

export function buildBackup(): LumeBackup {
  const data: Record<string, unknown> = {};
  STORAGE_KEYS.forEach((key) => {
    const raw = localStorage.getItem(key);
    if (raw) {
      try {
        data[key] = JSON.parse(raw);
      } catch {
        data[key] = raw;
      }
    }
  });
  return {
    app: 'Lume',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function downloadBackup(): string {
  const backup = buildBackup();
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const filename = `lume-backup-${stamp}.json`;

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  return filename;
}

export async function restoreBackupFromFile(file: File): Promise<LumeBackup> {
  const text = await file.text();
  const parsed = JSON.parse(text) as LumeBackup;
  if (!parsed || parsed.app !== 'Lume' || !parsed.data) {
    throw new Error('Arquivo de backup inválido.');
  }
  Object.entries(parsed.data).forEach(([key, value]) => {
    if ((STORAGE_KEYS as readonly string[]).includes(key)) {
      localStorage.setItem(key, JSON.stringify(value));
    }
  });
  return parsed;
}
