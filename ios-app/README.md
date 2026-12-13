# Winsome in Bloom — iPhone companion

This is a separate Expo application inside the existing website repository. It does not modify the GitHub Pages website.

## First milestone

- Native iPhone shell using the Winsome in Bloom purple/lavender identity.
- HealthKit permission request for steps, active energy, walking/running distance, exercise minutes and workout summaries.
- On-device display of today's activity and workouts.
- Read-only HealthKit access. The app does not write to Apple Health.

## Run locally

From this directory:

```bash
npm install
npx expo prebuild
npx expo run:ios
```

HealthKit requires a development build; it does not run in Expo Go. The HealthKit capability must also be enabled for the app identifier in the Apple Developer account.

## Cloud sync — next milestone

The existing website uses Neon Managed Auth and the `public.user_wellness_data` table. That table has row-level policies restricting each authenticated user to their own row. The native app must reuse the same identity and send only a compact, user-approved activity summary. Database credentials and service-role secrets must never be placed in this app.

The native sign-in/session bridge and authenticated sync path must be completed and verified before this app uploads HealthKit data. Until then, activity remains on the iPhone.

## Privacy

- Request only activity types needed by the dashboard.
- Do not request clinical records, reproductive health data or detailed heart-rate samples.
- Do not upload workout routes or location traces.
- Allow the user to disconnect and revoke Health access in iOS Settings.
