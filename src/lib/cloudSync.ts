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
  'lume_taxonomy',
  'lume_credits',
] as const;

export type SyncKey = typeof SYNC_KEYS[number];
export type SyncPayload = Partial<Record<SyncKey, unknown>>;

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
  return out;
}

function writeLocal(data: SyncPayload) {
  Object.entries(data || {}).forEach(([k, v]) => {
    if (!SYNC_KEYS.includes(k as SyncKey)) return;
    try {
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
  const { error } = await supabase
    .from('user_data')
    .upsert({ user_id: userId, key: 'main', data: data as any }, { onConflict: 'user_id' });
  if (error) console.error('[cloudSync] push failed', error.message);
}

/**
 * On login: if cloud has data, hydrate localStorage from it and reload.
 * If cloud is empty, push whatever is in localStorage as the initial snapshot.
 * Returns true if a hydration happened (caller may want to reload).
 */
export async function hydrateFromCloud(userId: string): Promise<boolean> {
  const cloud = await fetchCloudData(userId);
  if (cloud && Object.keys(cloud).length > 0) {
    writeLocal(cloud);
    return true;
  }
  await pushCloudData(userId, collectLocal());
  return false;
}

let pushTimer: number | null = null;
export function schedulePush(userId: string, delayMs = 1500) {
  if (pushTimer) window.clearTimeout(pushTimer);
  pushTimer = window.setTimeout(() => {
    pushTimer = null;
    pushCloudData(userId);
  }, delayMs);
}
