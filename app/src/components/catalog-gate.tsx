import type { ReactNode } from 'react';

import type { Catalog } from '@/data/catalog';
import { useCatalog } from '@/data/catalog-context';

import { ErrorState } from './error-state';
import { LoadingBlocks } from './loading-blocks';

/**
 * Renders its children only once there is a catalog to render them from, and the loading or error
 * state otherwise — so no screen has to restate the same three branches.
 */
export function CatalogGate({ children }: { children: (catalog: Catalog) => ReactNode }) {
  const { catalog, status, reload } = useCatalog();

  if (status === 'loading') return <LoadingBlocks />;
  if (status === 'error') {
    return (
      <ErrorState
        message="The meditations could not be loaded. Check your connection."
        onRetry={reload}
      />
    );
  }
  return children(catalog);
}
