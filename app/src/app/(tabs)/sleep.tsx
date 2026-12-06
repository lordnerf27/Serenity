import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';

/** Sleep. The eight ambience loops are produced in MED-62; nothing to list until then. */
export default function Sleep() {
  return (
    <Screen title="Sleep">
      <EmptyState message="Sleep sounds are being made. Eight looping ambiences — rain, a fan, a quiet train — will live here, alongside the longer tracks you can fall asleep to." />
    </Screen>
  );
}
