# Сборка Android APK / AAB и публикация в Google Play

В проект встроена полная система монетизации ([js/monetization.js](js/monetization.js)) и автоматическая сборка Android через Capacitor + AdMob.

## Что уже встроено в игру
1. **Баннер в главном меню** — показывается только в лобби (`#lobby-ad-banner` / AdMob `BOTTOM_CENTER`), никогда не перекрывает шахматную доску во время партии.
2. **Межстраничная реклама (Interstitial)** — срабатывает после завершения партии при нажатии «Реванш» или «В главное меню», с защитой от спама (минимум 2 минуты паузы, не показывается после 1-й партии).
3. **Реклама за награду (Rewarded)** —
   - `+60 🪙 монет` по кнопке в шапке лобби и в Магазине;
   - **Удвоение награды** после окончания партии;
   - **Магазин тем и фигур (`🛍️ Магазин`)**: покупка за монеты или открытие за просмотры рекламы (темы доски: *Изумрудная Роща*, *Ледяная Цитадель*, *Алый Трон*; стили фигур: *Имперское Золото*, *Кристаллы Севера*);
   - **Дополнительные слоты колод** (`+1 слот` за 90 монет или 1 рекламу);
   - **Пересдача стартовой руки против ИИ (Бота)** (`🎲 Пересдать руку`, 1 раз за партию).
4. **VIP «Без рекламы» (`chess_nova_remove_ads`)** — отключает всю рекламу и открывает все скины/слоты (поддерживает Google Play Digital Goods API и native `AndroidBilling`).

---

## Быстрая сборка APK без Android Studio (через GitHub Actions)
1. Откройте репозиторий на GitHub → вкладка **Actions** → **Build Android APK / AAB (Capacitor + AdMob)**.
2. Нажмите **Run workflow** (`debug-apk`) → через ~3 минуты скачайте готовый **`chess-nova-debug-apk`** (`app-debug.apk`) и установите на телефон для проверки.

---

## Подготовка к публикации в Google Play (.aab + реальные AdMob ID)
По умолчанию в коде прописаны **тестовые ID Google AdMob** (`ca-app-pub-3940256099942544/...`) — они безопасны для тестирования.

Перед релизом в Google Play:
1. Создайте приложение и 3 рекламных блока в [Google AdMob](https://admob.google.com):
   - **Banner** (баннер)
   - **Interstitial** (межстраничный)
   - **Rewarded** (с вознаграждением)
2. Добавьте их в **GitHub Repository Secrets** (`Settings → Secrets and variables → Actions`):
   - `ADMOB_APP_ID`
   - `ADMOB_BANNER_ID`
   - `ADMOB_INTERSTITIAL_ID`
   - `ADMOB_REWARDED_ID`
   *(или пропишите напрямую в `MONETIZATION_CONFIG` внутри `js/monetization.js` и `capacitor.config.json`).*
3. Для подписанного `.aab` добавьте в Secrets свой upload-ключ (`.jks` в base64):
   - `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`
   и запустите workflow с опцией **`release-aab`**.
4. В Google Play Console создайте внутренний товар (In-App Product) с ID **`chess_nova_remove_ads`**.
