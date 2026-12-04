import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';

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
let nextManifest = existing.test(manifest)
  ? manifest.replace(existing, metadata)
  : manifest.replace('</application>', `    ${metadata}\n    </application>`);
const delayAds = '<meta-data android:name="com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT" android:value="true" />';
if (!nextManifest.includes('com.google.android.gms.ads.DELAY_APP_MEASUREMENT_INIT')) {
  nextManifest = nextManifest.replace('</application>', `    ${delayAds}\n    </application>`);
}
if (!nextManifest.includes('com.google.android.gms.permission.AD_ID')) {
  nextManifest = nextManifest.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ')
    .replace('</manifest>', '    <uses-permission android:name="com.google.android.gms.permission.AD_ID" tools:node="remove" />\n</manifest>');
}
const launcher = new URL('../web/assets/icons/icon-512.png', import.meta.url);
if (existsSync(launcher)) {
  const drawables = new URL('res/drawable-nodpi/', base);
  mkdirSync(drawables, { recursive: true });
  copyFileSync(launcher, new URL('nova_launcher.png', drawables));
  nextManifest = nextManifest.replaceAll(/@mipmap\/ic_launcher(?:_round)?/g, '@drawable/nova_launcher');
}
writeFileSync(manifestPath, nextManifest);

const packageJson = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const versionCode = process.env.CHESS_ANDROID_VERSION_CODE || '2';
if (!/^[1-9]\d*$/.test(versionCode) || Number(versionCode) > 2100000000) {
  throw new Error('Invalid Android version code.');
}
const gradlePath = new URL('../../build.gradle', base);
const gradle = readFileSync(gradlePath, 'utf8')
  .replace(/versionCode \d+/, `versionCode ${versionCode}`)
  .replace(/versionName "[^"]+"/, `versionName "${packageJson.version}"`);
const billingDependency = '    implementation "com.android.billingclient:billing:8.3.0"';
writeFileSync(gradlePath, gradle.includes(billingDependency)
  ? gradle
  : gradle.replace('dependencies {', `dependencies {\n${billingDependency}`));
for (const name of ['MainActivity.java', 'NovaBillingPlugin.java']) {
  copyFileSync(new URL(`../native/android/${name}`, import.meta.url), new URL(`java/com/chessnova/cards/${name}`, base));
}
