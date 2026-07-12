# Kindly — Weight Loss Companion

Kindly is a calm, local-first progressive web app for sustainable food habits without calorie counting or shame. It offers daily intentions, customizable habits and in-app reminders, progress summaries, editable history, optional weekly weight tracking, and portable backups.

## Try Kindly

**[Open the live app](https://weight-loss-companion.vercel.app)**

Scan this QR code with your phone to open Kindly:

[![QR code for the Kindly app](public/kindly-qr.svg)](https://weight-loss-companion.vercel.app)

## Development

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

The app uses React, TypeScript, Vite, Vitest, and `vite-plugin-pwa`. Persistence is isolated behind `StorageAdapter` in `src/storage.ts` so local browser storage can later be replaced by cloud synchronization.

## Install on a phone

Open the deployed HTTPS URL, then:

- **iPhone/iPad:** Safari → Share → **Add to Home Screen**.
- **Android:** Chrome → menu → **Install app** or **Add to Home screen**.

The installed app updates from the same URL and displays **Update now** when a new cached release is ready.

## Privacy and backups

Progress stays in the browser on the current device. There is no account or cloud sync. Clearing website data, uninstalling, or changing devices can remove progress. Use **Settings → Export backup**, then **Restore backup** on another installation.

## Release workflow

1. Create a feature branch: `git switch -c feature/short-description`.
2. Run `npm test` and `npm run build`.
3. Push and test the Vercel preview URL on a phone.
4. Merge accepted changes into `main`; Vercel updates the stable URL automatically.

Kindly supports general wellness and is not medical advice.
