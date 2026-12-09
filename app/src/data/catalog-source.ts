import AsyncStorage from '@react-native-async-storage/async-storage';
import type { SupabaseClient } from '@supabase/supabase-js';

import type { Catalog } from './catalog';
import {
  catalogFromRows,
  parseCatalog,
  THEME_COLUMNS,
  TRACK_COLUMNS,
  type ThemeRow,
  type TrackRow,
} from './catalog-rows';

/**
 * Where the catalog comes from: the `themes` and `tracks` tables, with the last good copy kept on
 * the device.
 *
 * Both tables are readable without signing in (D20), but only their published rows; RLS does that
 * filtering, so this asks for everything it is allowed to see. The copy on the device is what lets
 * the app open with its screens filled when there is no signal, and without a loading state on
 * every launch — the catalog changes rarely.
 *
 * What the rows mean, and how they become a catalog, is in `catalog-rows.ts`.
 */

/** Rejects with the database's own message, for the caller to log; screens say it in plain words. */
export async function fetchCatalog(client: SupabaseClient): Promise<Catalog> {
  const [themes, tracks] = await Promise.all([
    client.from('themes').select(THEME_COLUMNS).overrideTypes<ThemeRow[], { merge: false }>(),
    client.from('tracks').select(TRACK_COLUMNS).overrideTypes<TrackRow[], { merge: false }>(),
  ]);
  if (themes.error) throw new Error(themes.error.message);
  if (tracks.error) throw new Error(tracks.error.message);
  return catalogFromRows(themes.data ?? [], tracks.data ?? []);
}

/**
 * Bumped whenever the stored shape changes, so an older copy is ignored rather than misread.
 * Not tied to the user: the catalog is the same for everyone.
 */
const CACHE_KEY = 'catalog:v1';

/** The copy from the last successful load, or null when there is none or it cannot be read. */
export async function readCachedCatalog(): Promise<Catalog | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw === null ? null : parseCatalog(raw);
  } catch {
    return null;
  }
}

/** Best effort: failing to keep a copy only costs the next launch a loading state. */
export async function writeCachedCatalog(catalog: Catalog): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(catalog));
  } catch (reason: unknown) {
    console.warn('Could not keep a copy of the catalog', reason);
  }
}
