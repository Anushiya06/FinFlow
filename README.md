# FinFlow

## Setup
Install Node.js 22 LTS (22.13 or newer), then run `npm ci`.

## Run with a development build (expo-dev-client)
Needed from step 3 on, because SQLCipher is not available in Expo Go.

Local (needs Android Studio, an SDK and a JDK; USB debugging or an emulator):
    npx expo run:android
Cloud (needs a free Expo account):
    npx eas-cli@latest build --profile development --platform android
Install the build on the phone, then start the server with:
    npx expo start --dev-client

## Encrypted database
The app opens only in builds with SQLCipher. Expo Go and web show an error by design.
After installing a build, verify it with: `maestro test .maestro/encrypted-launch.yaml`

## Checks
    npm run typecheck
    npm run lint
    npm test
