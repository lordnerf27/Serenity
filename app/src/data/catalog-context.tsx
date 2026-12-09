import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { supabase } from '@/lib/supabase';

import { EMPTY_CATALOG, type Catalog } from './catalog';
import { fetchCatalog, readCachedCatalog, writeCachedCatalog } from './catalog-source';

/**
 * The catalog for the whole app, loaded once and shared.
 *
 * On launch the device's last copy is shown straight away, if there is one, and the database is
 * asked for a fresh one behind it. Only when there is no copy at all does a screen wait — and only
 * when that first load fails does it say so. A failed refresh over a good copy is not news: the
 * copy is still right in every way that matters to someone who wants to listen.
 */

/** `loading`: nothing to show yet. `error`: nothing to show, and the load failed. */
export type CatalogStatus = 'loading' | 'ready' | 'error';

type CatalogValue = {
  catalog: Catalog;
  status: CatalogStatus;
  /** Ask the database again — the "Try again" on an error state. */
  reload: () => void;
};

const CatalogContext = createContext<CatalogValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const cached = await readCachedCatalog();
      if (cancelled) return;
      if (cached !== null) setCatalog((current) => current ?? cached);

      if (supabase === null) {
        // A build without keys cannot reach the database at all (D26). Say so once, here.
        if (cached === null) setFailed(true);
        return;
      }
      try {
        const fresh = await fetchCatalog(supabase);
        if (cancelled) return;
        setCatalog(fresh);
        setFailed(false);
        await writeCachedCatalog(fresh);
      } catch (reason: unknown) {
        console.warn('Could not load the catalog', reason);
        if (!cancelled) setFailed(true);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setFailed(false);
    setAttempt((count) => count + 1);
  }, []);

  const value = useMemo<CatalogValue>(
    () => ({
      catalog: catalog ?? EMPTY_CATALOG,
      status: catalog !== null ? 'ready' : failed ? 'error' : 'loading',
      reload,
    }),
    [catalog, failed, reload],
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog(): CatalogValue {
  const value = useContext(CatalogContext);
  if (value === null) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }
  return value;
}
