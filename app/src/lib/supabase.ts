import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

import { LargeSecureStore } from './large-secure-store';

/**
 * The Supabase client, or null when the app was built without keys.
 *
 * Deliberately not a throw at import time. The keys live in `app/.env` (template `.env.example`)
 * and are Ibrahim's to paste from the Supabase dashboard; until he has, crashing on launch would
 * take the whole app down — catalog, player and all — for a missing *sign-in* credential. Instead
 * the app starts, and the one thing that cannot work says so in plain words on the welcome
 * screen. See `src/auth/auth-context.tsx` (D26).
 */

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const supabase: SupabaseClient | null =
  supabaseUrl && supabasePublishableKey
    ? createClient(supabaseUrl, supabasePublishableKey, {
        auth: {
          storage: new LargeSecureStore(),
          autoRefreshToken: true,
          persistSession: true,
          // The session never arrives in a browser URL here: the password-reset link is handled
          // by `src/auth/auth-deep-link.ts` instead.
          detectSessionInUrl: false,
        },
      })
    : null;

// Refresh tokens only while the app is in the foreground (Expo's Supabase guide).
if (supabase !== null) {
  const client = supabase;
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      client.auth.startAutoRefresh();
    } else {
      client.auth.stopAutoRefresh();
    }
  });
}
