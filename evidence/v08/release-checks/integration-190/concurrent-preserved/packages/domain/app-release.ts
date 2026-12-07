export const APP_RELEASE = {versionName: '0.9.27-test.20261207', versionCode: 96} as const;
const releaseTag = APP_RELEASE.versionName + '-v' + APP_RELEASE.versionCode;
const downloadBase = 'https://app.training-atlas.workers.dev/downloads/';
export const PHONE_APK_FILENAME = 'TrainingAtlas-' + releaseTag + '.apk';
export const WEAR_APK_FILENAME = 'TrainingAtlas-Wear-' + releaseTag + '.apk';
export const PHONE_APK_URL = downloadBase + PHONE_APK_FILENAME;
export const WEAR_APK_URL = downloadBase + WEAR_APK_FILENAME;
export const APP_UPDATE = {...APP_RELEASE,phoneUrl:PHONE_APK_URL,watchUrl:WEAR_APK_URL} as const;
