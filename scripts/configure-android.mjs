import { readFileSync, writeFileSync } from 'node:fs';

const base = new URL('../android/app/src/main/', import.meta.url);
const manifestPath = new URL('AndroidManifest.xml', base);
const catalogPath = new URL('assets/public/js/monetization/catalog.js', base);
const demoPublisher = 'ca-app-pub-3940256099942544';
const testAppId = demoPublisher + '~3347511713';
const appId = process.env.ADMOB_APP_ID || testAppId;
const units = [
  [demoPublisher + '/6300978111', process.env.ADMOB_BANNER_ID],
  [demoPublisher + '/1033173712', process.env.ADMOB_INTERSTITIAL_ID],
  [demoPublisher + '/5224354917', process.env.ADMOB_REWARDED_ID]
];

if (appId !== testAppId || units.some(([, id]) => id)) {
  if (appId === testAppId || !/^ca-app-pub-\d+~\d+$/.test(appId) ||
      !units.every(([testId, id]) => /^ca-app-pub-\d+\/\d+$/.test(id ?? '') && id !== testId)) {
    throw new Error('Configure the production AdMob app ID and all three production ad unit IDs together.');
  }
}

let catalog = readFileSync(catalogPath, 'utf8');
if (appId !== testAppId) {
  catalog = catalog.replace(testAppId, appId).replace('useTestAds: true', 'useTestAds: false');
  for (const [testId, id] of units) catalog = catalog.replace(testId, id);
  writeFileSync(catalogPath, catalog);
}

const manifest = readFileSync(manifestPath, 'utf8');
const metadata = `<meta-data android:name="com.google.android.gms.ads.APPLICATION_ID" android:value="${appId}" />`;
const existing = /<meta-data\b[^>]*android:name="com\.google\.android\.gms\.ads\.APPLICATION_ID"[^>]*\/>/;
const nextManifest = existing.test(manifest)
  ? manifest.replace(existing, metadata)
  : manifest.replace('</application>', `    ${metadata}\n    </application>`);
writeFileSync(manifestPath, nextManifest);
