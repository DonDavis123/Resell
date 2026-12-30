# ReSell

A local classifieds Progressive Web App. Sellers post ads with photos, even while offline, and buyers browse nearby items and chat with sellers.

**Live app:** https://resell-jb7r.vercel.app
**Repository:** https://github.com/DonDavis123/Resell

## Features

**Selling**
- Post an ad with up to 5 photos (camera or gallery), title, price, category and location
- Photos are compressed on the device to about 200 KB each
- Edit details and photos, mark as sold, delete
- Share photos from the Android gallery straight into "New ad"

**Buying**
- Browse by category and distance, sort by nearest or newest, search
- Save favourites
- Chat with a seller in real time, with push notifications for new messages
- Report an ad (only after messaging its seller)
- Rate a seller from 1 to 5 stars (only after messaging them)

**Admin**
- Add categories
- Review reports, remove or restore ads, block or unblock sellers

**PWA**
- Installable, with app shortcuts ("Sell Item" and "Browse Products") and manifest screenshots
- Update prompt when a new version is available
- Storage usage and persistent storage request on the Profile page

## Tech stack

React, TypeScript, Vite, Tailwind CSS, vite-plugin-pwa (Workbox), Dexie (IndexedDB), Supabase (Auth, PostgreSQL, Storage, Realtime, Edge Functions), Web Push, Geoapify, Vercel.

## Run locally

```bash
npm install
npm run dev
```

Create a `.env` file (never commit it):

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_VAPID_PUBLIC_KEY=
VITE_GEOAPIFY_KEY=
```

To test the service worker and install behaviour, use `npm run build` and `npm run preview`.

The `notify-message` Edge Function needs these Supabase secrets: `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `WEBHOOK_SECRET`. A database webhook on new `messages` rows calls it.

## Offline and sync

Changes are saved in IndexedDB first and uploaded later.

| Saved offline | Uploaded when |
| --- | --- |
| New ads and their photos | App start, submit, or reconnect |
| Ad edits, including "mark sold" | App start, save, or reconnect |
| Photo additions and removals | App start, save, or reconnect |
| Reports and seller ratings | App start, submit, or reconnect |

- Each new ad gets its ID on the device, so retrying an upload does not create a duplicate.
- A failed ad upload stays in the queue and Sync Status shows the error.
- Sync runs while the app is open.

### Conflict rule

**The last change to reach the server wins, for the fields that change sends.**

"Mark sold" sends only the status. The edit form sends all of its fields, so saving it can overwrite an earlier change made on another device.

## Security

- Row-level security controls access to the data.
- The admin role is stored in the account's `app_metadata`, which users cannot edit.
- Sign-up requires at least 8 characters with uppercase, lowercase, a number and a symbol.
- Ad and chat message limits are also enforced by database constraints.

## Lighthouse

![Lighthouse scores](docs/lighthouse.png)

![Web app manifest](docs/manifest.png)

![Shortcuts and screenshots](docs/manifest-shortcuts.png)

## Known limitations

- Chat messages cannot be sent offline.
- Deleting an ad and admin actions need a connection.
- The Edit page must be opened while online.
- Place search needs a connection; common areas and GPS coordinates do not.
- Distance is measured in a straight line.
- Price-drop alerts are not implemented.