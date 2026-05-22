// Configurações de impressão POS — persistidas por dispositivo ou por loja.
// Per device: localStorage (este navegador/máquina).
// Per store: localStorage com chave por user/loja (compartilhada se sincronizar manualmente).

export interface PosPrintConfig {
  paperWidthMm: number;      // largura útil do recibo (ex.: 58, 72, 80)
  pageWidthMm: number;       // largura física do papel (ex.: 58, 80)
  paddingTopMm: number;
  paddingRightMm: number;
  paddingBottomMm: number;
  paddingLeftMm: number;
  qrSizePx: number;          // tamanho do QR em pixels
  showQr: boolean;
}

export type PosConfigScope = 'device' | 'store';

export const DEFAULT_POS_CONFIG: PosPrintConfig = {
  paperWidthMm: 72,
  pageWidthMm: 80,
  paddingTopMm: 6,
  paddingRightMm: 4,
  paddingBottomMm: 8,
  paddingLeftMm: 4,
  qrSizePx: 90,
  showQr: true,
};

const DEVICE_KEY = 'lume_pos_print_config__device';
const SCOPE_KEY = 'lume_pos_print_config__scope';
const storeKey = (storeId?: string) =>
  `lume_pos_print_config__store__${storeId || 'default'}`;

function safeParse(raw: string | null): Partial<PosPrintConfig> | null {
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export function getPosConfigScope(): PosConfigScope {
  const v = localStorage.getItem(SCOPE_KEY);
  return v === 'store' ? 'store' : 'device';
}

export function setPosConfigScope(scope: PosConfigScope) {
  localStorage.setItem(SCOPE_KEY, scope);
}

export function getPosConfig(storeId?: string): PosPrintConfig {
  const scope = getPosConfigScope();
  const key = scope === 'store' ? storeKey(storeId) : DEVICE_KEY;
  const parsed = safeParse(localStorage.getItem(key));
  return { ...DEFAULT_POS_CONFIG, ...(parsed || {}) };
}

export function savePosConfig(cfg: PosPrintConfig, storeId?: string): void {
  const scope = getPosConfigScope();
  const key = scope === 'store' ? storeKey(storeId) : DEVICE_KEY;
  localStorage.setItem(key, JSON.stringify(cfg));
}
