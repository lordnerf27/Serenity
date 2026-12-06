# Decisions

Append-only. Never edit or delete an entry; to reverse one, add a new entry that references it.

| # | Date | Decision | Why |
|---|---|---|---|
| D1 | 2026-11-15 | Ship on iPhone + Google Play only; no web app. A small marketing website is still needed (privacy, terms, support, account deletion, landing page). | Store presence; reliable background audio. |
| D2 | 2026-11-15 | Name: Claude shortlists, Ibrahim picks (shortlist in LAUNCH_PLAN.md §2). | — |
| D3 | 2026-11-15 | 7-day free trial, then subscription via Apple/Google billing, managed through RevenueCat. | Standard for meditation apps; RevenueCat handles both stores. |
| D3b | 2026-11-15 | Personal Apple/Google developer accounts now; transfer to a Canadian business later. | Business not registered yet. |
| D4 | 2026-11-15 | Voice: ElevenLabs (paid plan). | Account exists; most natural calm voices. |
| D5 | 2026-11-15 | Music: Suno (paid plan); confirm commercial rights. | Account exists. |
| D6 | 2026-11-15 | Audio hosting: Cloudflare R2. | Cheap egress for streaming. |
| D7 | 2026-11-15 | Sahar joins; shared notes live in this repo, tasks in Linear. | — |
| D8 | 2026-11-15 | Node.js + npm + ffmpeg installed on Ibrahim's PC; Claude builds and tests locally. | Replaces Codespaces patching. |
| D9 | 2026-11-15 | Budget ~$100–190 approved. | — |
| D10 | 2026-11-15 | 5 themes × 10 tracks (list in LAUNCH_PLAN.md §4), approved "for now". | — |
| D11 | 2026-11-15 | Rebuild as a native app with Expo (React Native) + TypeScript. Supabase backend stays. | Native background audio, Apple review, cloud iOS builds without a Mac (comparison in LAUNCH_PLAN.md §3). |
| D12 | 2026-12-05 | The 15 Dec launch date is no longer a focus; work proceeds through the Linear task list without a fixed date. | Native rebuild had not started by 5 Dec. |
| D13 | 2026-12-05 | `profiles` table created (id, display_name, avatar_emoji, timestamps; auto-created on signup). Native app reuses it and extends it for plan task C2 (persona, onboarding done, reminder settings). | Built for the legacy web app's Settings page; the schema carries over. |
| D14 | 2026-12-05 | Native app styling: NativeWind 4.2.7 (stable, Tailwind 3). | Its docs only list SDK 57; verified on SDK 58 by bundling iOS + Android and confirming classes compile to styles. v5 is pre-release. Re-check on-device with the first dev build. |
| D15 | 2026-12-05 | Native palette keeps the web app's hex values but names colors by role (`bg`, `accent`, `warm`, `text`) in one module. | Web names ("cream" = dark indigo) stopped matching after the rebrand. |
| D16 | 2026-12-05 | Supabase session stored encrypted (Supabase quickstart's LargeSecureStore: AES key in SecureStore, ciphertext in AsyncStorage) rather than Expo guide's plain expo-sqlite storage. | MED-18 requires secure session storage. |
| D17 | 2026-12-06 | Audio pipeline (`content/pipeline/`) is Node 26 TypeScript + ffmpeg, not the Python scripts from the meditation-audio skill. | Python isn't installed on Ibrahim's PC; Node already is and the app uses TypeScript. Mixing settings carried over from the skill. |
| D18 | 2026-12-06 | Schema changes for MED-25/26/27 are written as migration files now and applied by Claude with `supabase db push` after MED-21 pulls the current schema as a baseline (files renamed to sort after it). Ibrahim does not paste them into the dashboard. | Keeps migrations the single source of truth from the start. |
| D19 | 2026-12-06 | Legacy `sessions` rows move into `plays` with a re-runnable one-off script (`supabase/scripts/`) when the web app is retired (MED-74), not inside a migration. | The web app keeps writing to `sessions` until then. |
| D20 | 2026-12-06 | The published catalog (`themes`, `tracks`) is readable without signing in; the subscription gates playback through signed audio URLs (MED-29). | Browsing before paying; store reviewers and the paywall need to show content. |
| D21 | 2026-12-07 | "No assumptions" is a standing rule in CLAUDE.md: nothing is reported as true from memory or from an earlier session — repo, dashboard, official docs or a real check confirms it first, and third-party facts (prices, plan limits, versions, licence terms) are looked up every time. | Ibrahim cannot read the code to catch a confident wrong answer; Suno/ElevenLabs plan limits in particular change and had been carried in memory. |
| D22 | 2026-12-07 | MED-32 answered by Ibrahim: four tabs (Home, Explore, Sleep, You); trial offer straight after onboarding; five tracks stay free forever (shortest in each theme); **rounded typeface for headings** with Inter for body. Heading face = Nunito (SIL OFL 1.1, embedding in apps permitted; ship the licence text with the app). Cover art direction still open. | Ibrahim picked rounded headings over Claude recommended Inter everywhere, for warmth. Nunito chosen over Quicksand as rounded but adult — Quicksand reads more childlike at display sizes. All four are cheap to reverse once seen on a real screen. |
| D23 | 2026-12-07 | Icons come from **Feather** (`@expo/vector-icons`), not `lucide-react-native` as design §3 tentatively suggested. | Lucide is a fork of Feather, so the line weight and rounded ends match the design intent. `lucide-react-native` needs `react-native-svg`, an extra native dependency and a development build to see; `@expo/vector-icons` is the Expo-recommended set, is font-based, and runs in Expo Go. |
| D24 | 2026-12-07 | Shipped type weights are Nunito 600/700 (headings) and Inter 400/500/600 (body). Design §3 listed Inter 300 as well; it is dropped. | Each weight is a font file in the bundle, and 300 on a dark background is thin enough to fight the contrast rules §3 sets out. Nothing in the wireframes needs it. |
