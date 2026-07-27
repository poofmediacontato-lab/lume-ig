// Cloud sync: persists the user's Lume data (recipes, ingredients, sales, etc.)
// into Supabase so it follows the account across devices.
import { supabase } from '@/integrations/supabase/client';

export const SYNC_KEYS = [
  'lume_config',
  'lume_ingredients',
  'lume_recipes',
  'lume_sales',
  'lume_shopping',
  'lume_waste',
  'lume_invoice_counter',
  'lume_credit_note_counter',
  'lume_taxonomy',
  'lume_credits',
] as const;

// Counters must never go backwards — always keep the highest value seen.
const COUNTER_KEYS = ['lume_invoice_counter', 'lume_credit_note_counter'];

const LOCAL_STAMP_KEY = 'lume_local_updated_at';
const META_KEY = '__updatedAt';

export type SyncKey = typeof SYNC_KEYS[number];
export type SyncPayload = Partial<Record<SyncKey, unknown>> & { __updatedAt?: number };

export function markLocalChange() {
  try { localStorage.setItem(LOCAL_STAMP_KEY, String(Date.now())); } catch { /* ignore */ }
}

function localStamp(): number {
  const raw = localStorage.getItem(LOCAL_STAMP_KEY);
  const n = raw ? parseInt(raw, 10) : 0;
  return Number.isFinite(n) ? n : 0;
}

function collectLocal(): SyncPayload {
  const out: SyncPayload = {};
  SYNC_KEYS.forEach((k) => {
    const raw = localStorage.getItem(k);
    if (raw == null) return;
    try {
      out[k] = JSON.parse(raw);
    } catch {
      out[k] = raw;
    }
  });
  out[META_KEY] = localStamp() || Date.now();
  return out;
}

function writeLocal(data: SyncPayload) {
  Object.entries(data || {}).forEach(([k, v]) => {
    if (!SYNC_KEYS.includes(k as SyncKey)) return;
    try {
      if (COUNTER_KEYS.includes(k)) {
        const cloudN = Number(v) || 0;
        const localN = Number(localStorage.getItem(k)) || 0;
        localStorage.setItem(k, String(Math.max(cloudN, localN)));
        return;
      }
      localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    } catch (err) {
      console.error('[cloudSync] write failed', k, err);
    }
  });
}

export async function fetchCloudData(userId: string): Promise<SyncPayload | null> {
  const { data, error } = await supabase
    .from('user_data')
    .select('data')
    .eq('user_id', userId)
    .maybeSingle();
  if (error) {
    console.error('[cloudSync] fetch failed', error.message);
    return null;
  }
  return (data?.data as SyncPayload) ?? null;
}

export async function pushCloudData(userId: string, payload?: SyncPayload) {
  const data = payload ?? collectLocal();
  data[META_KEY] = Date.now();
  try { localStorage.setItem(LOCAL_STAMP_KEY, String(data[META_KEY])); } catch { /* ignore */ }
  const { error } = await supabase
    .from('user_data')
    .upsert({ user_id: userId, key: 'main', data: data as any }, { onConflict: 'user_id' });
  if (error) console.error('[cloudSync] push failed', error.message);
}

/**
 * On login: hydrate localStorage from the cloud ONLY when the cloud snapshot is
 * newer than the last local change. This prevents an older cloud copy from
 * reverting fresh local work (old settings coming back).
 * Counters (FT/NC) are always merged with max() so numbering never regresses.
 */
export async function hydrateFromCloud(userId: string): Promise<boolean> {
  const cloud = await fetchCloudData(userId);
  const hasCloud = cloud && Object.keys(cloud).some((k) => SYNC_KEYS.includes(k as SyncKey));
  if (!hasCloud) {
    await pushCloudData(userId, collectLocal());
    return false;
  }

  const cloudStamp = Number(cloud?.[META_KEY]) || 0;
  const local = localStamp();
  const hasLocalData = SYNC_KEYS.some((k) => localStorage.getItem(k) != null);

  // Local is newer (or cloud has no stamp while we do): keep local, just merge counters and push.
  if (hasLocalData && local > 0 && cloudStamp <= local) {
    COUNTER_KEYS.forEach((k) => {
      const cloudN = Number((cloud as any)?.[k]) || 0;
      const localN = Number(localStorage.getItem(k)) || 0;
      if (cloudN > localN) localStorage.setItem(k, String(cloudN));
    });
    await pushCloudData(userId, collectLocal());
    return false;
  }

  writeLocal(cloud as SyncPayload);
  try { localStorage.setItem(LOCAL_STAMP_KEY, String(cloudStamp || Date.now())); } catch { /* ignore */ }
  return true;
}

let pushTimer: number | null = null;
export function schedulePush(userId: string, delayMs = 1500) {
  markLocalChange();
  if (pushTimer) window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => {
    pushTimer = null;
    pushCloudData(userId);
  }, delayMs);
}
