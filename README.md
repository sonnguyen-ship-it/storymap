# VietNet

Business matching feed (Expo / React Native).

**Infrastructure (names unchanged):**

| Resource | Name / URL | Used for |
|----------|------------|----------|
| GitHub | [sonnguyen-ship-it/storymap](https://github.com/sonnguyen-ship-it/storymap) | VietNet source |
| Supabase | `imcagnghvsjlikslkupc` | VietNet database & auth |
| Local folder | `story-map/` | VietNet app |

The old StoryMap map app is gone from this repo; the same GitHub repo and Supabase project now power VietNet.

## Run locally

```bash
npm install
npm start
```

Press `i` (iOS Simulator), `a` (Android), or scan the QR code in Expo Go.

## Environment

Copy `.env.example` → `.env`:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_DEMO_USER_ID` — Supabase Auth user UID for demo posts / MyNet

## Database

In [Supabase SQL Editor](https://supabase.com/dashboard/project/imcagnghvsjlikslkupc/sql), run once:

`supabase/apply-vietnet.sql`

This drops legacy StoryMap tables and creates `feed_posts`, `feed_comments`, and `mynet_items`.

Optional: remove the unused `story-images` bucket under **Storage** in the dashboard (cannot delete via SQL).

## App Store builds

```bash
npm install -g eas-cli
eas build --platform ios --profile production
eas submit --platform ios
```

Bundle ID: `app.vietnet.mobile` (see `app.json`).
