import type { SupabaseClient } from '@supabase/supabase-js';

import type { Mood } from '@/mood/moods';

import type { PlayPatch, PlayStore } from './play-recorder';
import { PLAY_COLUMNS, playFromRow, type Play, type PlayRow } from './plays';

/**
 * The `plays` table, as the app uses it. RLS limits every query to the signed-in person's own
 * rows, and `user_id` defaults to `auth.uid()`, so neither reads nor writes name the user.
 */

/**
 * Everything this person has listened to, newest first.
 *
 * All of it rather than a page: stats and streaks need the whole history, and at one row per
 * listen even years of daily use is a few thousand small rows. If that ever stops being true, the
 * sums belong in a database view, not in a smaller fetch.
 */
export async function fetchPlays(client: SupabaseClient): Promise<Play[]> {
  const { data, error } = await client
    .from('plays')
    .select(PLAY_COLUMNS)
    .order('started_at', { ascending: false })
    .overrideTypes<PlayRow[], { merge: false }>();
  if (error) throw new Error(error.message);
  return (data ?? []).map(playFromRow);
}

export function playStore(client: SupabaseClient): PlayStore {
  return {
    async insert(trackId: string, positionSeconds: number, moodBefore: Mood | null): Promise<Play> {
      const { data, error } = await client
        .from('plays')
        .insert({
          track_id: trackId,
          last_position_seconds: Math.round(positionSeconds),
          mood_before: moodBefore,
        })
        .select(PLAY_COLUMNS)
        .single<PlayRow>();
      if (error) throw new Error(error.message);
      return playFromRow(data);
    },
    async update(id: string, patch: PlayPatch): Promise<void> {
      const { error } = await client.from('plays').update(patch).eq('id', id);
      if (error) throw new Error(error.message);
    },
  };
}
