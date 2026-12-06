import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

/**
 * You. Holds Library, Stats and Settings once there are accounts (MED-33), listening history
 * (MED-38 to MED-40) and a settings screen (MED-44).
 */
export default function You() {
  return (
    <Screen title="You">
      <EmptyState message="Once you can sign in, this is where your listening history, favourites, streak and settings will be." />
    </Screen>
  );
}
