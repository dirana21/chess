(function (root) {
  'use strict';

  class AdsGateway {
    constructor(config, isAdFree) {
      this.config = config;
      this.isAdFree = isAdFree;
      this.initialization = null;
      this.nativeReady = false;
      this.pendingLoads = {};
      this.bannerChange = Promise.resolve();
    }

    getNativeRuntime() {
      if (typeof window === 'undefined') return 'node';
      if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) {
        return 'capacitor-admob';
      }
      if (window.AndroidAds && typeof window.AndroidAds.showRewarded === 'function') {
        return 'android-js-bridge';
      }
      return 'web-preview';
    }

    async init() {
      const runtime = this.getNativeRuntime();
      if (runtime !== 'capacitor-admob') return runtime;
      await root.chessAudience?.ready;
      if (root.chessAudience?.allowsNetworkAndStore() === false || this.isAdFree()) return runtime;
      if (!this.initialization) {
        const adMob = window.Capacitor.Plugins.AdMob;
        this.initialization = this._initializeNative(adMob)
          .then(ready => {
            this.nativeReady = ready;
            if (!ready || this.isAdFree()) return;
            this._prepare(adMob, 'interstitial').catch(() => {});
            this._prepare(adMob, 'rewarded').catch(() => {});
          })
          .catch(error => {
            this.initialization = null;
            root.logger?.warn('ADMOB', 'Init error', { err: String(error) });
          });
      }
      await this.initialization;
      return runtime;
    }

    async _initializeNative(adMob) {
      if (!this.config.useTestAds) {
        let consent = await adMob.requestConsentInfo();
        if (consent.status === 'REQUIRED' && consent.isConsentFormAvailable) {
          consent = await adMob.showConsentForm();
        }
        const privacyButton = typeof document === 'undefined' ? null : document.getElementById('btn-ad-privacy');
        if (privacyButton && consent.privacyOptionsRequirementStatus === 'REQUIRED') {
          privacyButton.classList.remove('hidden');
          privacyButton.onclick = async () => {
            await adMob.showPrivacyOptionsForm();
            this.nativeReady = false;
            this.initialization = null;
            this.pendingLoads = {};
            await this.init();
          };
        }
        if (!consent.canRequestAds) return false;
      }
      await adMob.initialize({
        initializeForTesting: this.config.useTestAds,
        maxAdContentRating: 'G'
      });
      return true;
    }

    _prepare(adMob, kind) {
      if (!this.pendingLoads[kind]) {
        const method = kind === 'rewarded' ? 'prepareRewardVideoAd' : 'prepareInterstitial';
        this.pendingLoads[kind] = adMob[method]({
          adId: this.config[kind + 'Id'],
          isTesting: this.config.useTestAds,
          npa: true
        }).catch(error => {
          delete this.pendingLoads[kind];
          throw error;
        });
      }
      return this.pendingLoads[kind];
    }

    showLobbyBanner() {
      return this._setLobbyBanner(true);
    }

    hideLobbyBanner() {
      return this._setLobbyBanner(false);
    }

    _setLobbyBanner(requestedVisible) {
      this.bannerChange = this.bannerChange.then(async () => {
        const visible = requestedVisible && !this.isAdFree();
        try {
          const runtime = await this.init();
          if (runtime === 'capacitor-admob') {
            const adMob = window.Capacitor.Plugins.AdMob;
            if (visible) {
              if (!this.nativeReady || this.isAdFree()) return false;
              await adMob.showBanner({
                adId: this.config.bannerId,
                adSize: 'ADAPTIVE_BANNER',
                position: 'BOTTOM_CENTER',
                margin: 0,
                isTesting: this.config.useTestAds,
                npa: true
              });
            } else {
              await adMob.hideBanner();
            }
          } else if (runtime === 'android-js-bridge') {
            if (visible) window.AndroidAds.showBanner?.(this.config.bannerId);
            else window.AndroidAds.hideBanner?.();
          }
          return visible;
        } catch (error) {
          root.logger?.warn('ADMOB', 'Banner error', { err: String(error) });
          return false;
        }
      });
      return this.bannerChange;
    }

    async showInterstitial() {
      const runtime = this.getNativeRuntime();

      if (runtime === 'capacitor-admob') {
        try {
          const AdMob = window.Capacitor.Plugins.AdMob;
          await this.init();
          if (!this.nativeReady || this.isAdFree()) return { shown: false, runtime };
          await this._prepare(AdMob, 'interstitial');
          await AdMob.showInterstitial();
          return { shown: true, runtime };
        } catch (e) {
          return { shown: false, error: String(e) };
        } finally {
          delete this.pendingLoads.interstitial;
        }
      }

      if (runtime === 'android-js-bridge' && typeof window.AndroidAds.showInterstitial === 'function') {
        try {
          window.AndroidAds.showInterstitial(this.config.interstitialId);
          return { shown: true, runtime };
        } catch (e) {
          return { shown: false, error: String(e) };
        }
      }

      // Clean non-intrusive web ad simulation preview
      if (typeof this.webAdModalHandler === 'function') {
        await this.webAdModalHandler({
          type: 'interstitial',
          durationSec: 3,
          title: 'Рекламная пауза после партии',
          rewardText: 'Отключите всю рекламу в Магазине (VIP)'
        });
        return { shown: true, runtime: 'web-preview' };
      }

      return { shown: false, runtime: 'headless' };
    }

    async showRewardedAd(purposeTitle = 'Получить награду') {
      const runtime = this.getNativeRuntime();

      if (runtime === 'capacitor-admob') {
        try {
          const AdMob = window.Capacitor.Plugins.AdMob;
          await this.init();
          if (!this.nativeReady || this.isAdFree()) return { rewarded: false, runtime };
          await this._prepare(AdMob, 'rewarded');
          const reward = await this._waitForNativeReward(AdMob);
          if (reward) {
            return { rewarded: true, runtime };
          }
          return { rewarded: false, cancelled: true, runtime };
        } catch (e) {
          return { rewarded: false, error: String(e), runtime };
        } finally {
          delete this.pendingLoads.rewarded;
        }
      }

      if (runtime === 'android-js-bridge') {
        return new Promise((resolve) => {
          window.__onAndroidRewardedAdResult = (ok) => {
            delete window.__onAndroidRewardedAdResult;
            resolve({ rewarded: Boolean(ok), runtime });
          };
          try {
            window.AndroidAds.showRewarded(this.config.rewardedId);
          } catch (e) {
            delete window.__onAndroidRewardedAdResult;
            resolve({ rewarded: false, error: String(e), runtime });
          }
        });
      }

      if (typeof this.webAdModalHandler === 'function') {
        const completed = await this.webAdModalHandler({
          type: 'rewarded',
          durationSec: 4,
          title: purposeTitle,
          rewardText: 'Досмотрите ролик до конца, чтобы получить награду'
        });
        if (completed) {
          return { rewarded: true, runtime: 'web-preview' };
        }
        return { rewarded: false, cancelled: true, runtime: 'web-preview' };
      }

      return { rewarded: false, runtime };
    }

    async _waitForNativeReward(adMob) {
      let dismiss;
      const dismissed = new Promise(resolve => { dismiss = () => resolve(null); });
      const handles = [];
      try {
        // AdMob 6 emits a dismissal event even when showRewardVideoAd stays pending.
        handles.push(await adMob.addListener('onRewardedVideoAdDismissed', dismiss));
        handles.push(await adMob.addListener('onRewardedVideoAdFailedToShow', dismiss));
        return await Promise.race([adMob.showRewardVideoAd(), dismissed]);
      } finally {
        await Promise.allSettled(handles.map(handle => handle.remove()));
      }
    }
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = AdsGateway;
  else root.ChessNovaAds = AdsGateway;
})(typeof window !== 'undefined' ? window : globalThis);
