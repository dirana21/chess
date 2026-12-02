// Sound Manager with Real Audio Files (Lichess + Kenney CC0) & HTML5 Audio Fallback
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = localStorage.getItem('chess_muted') === 'true';
    this.buffers = {};
    this.rawBuffers = {};
    this.decoding = {};
    this.prefetchStarted = false;

    this.soundPaths = {
      move: 'assets/sounds/Move.mp3',
      capture: 'assets/sounds/Capture.mp3',
      castle: 'assets/sounds/Castles.mp3',
      check: 'assets/sounds/Check.mp3',
      victory: 'assets/sounds/Victory.mp3',
      defeat: 'assets/sounds/Defeat.mp3',
      draw: 'assets/sounds/Draw.mp3',
      gameover: 'assets/sounds/Victory.mp3',
      card_play: 'assets/sounds/CardPlay.mp3',
      card_draw: 'assets/sounds/CardDraw.wav',
      curse: 'assets/sounds/Curse.mp3',
      curse_trigger: 'assets/sounds/Curse.mp3',
      freeze: 'assets/sounds/Freeze.mp3',
      divine_shield: 'assets/sounds/Shield.mp3',
      explosion: 'assets/sounds/Explosion.mp3',
      thunder: 'assets/sounds/Thunder.mp3',
      notify: 'assets/sounds/GenericNotify.mp3',
      select: 'assets/sounds/Select.mp3',
      button_click: 'assets/sounds/ButtonClick.wav',
      confirm: 'assets/sounds/Confirmation.mp3',
      illegal: 'assets/sounds/Error.mp3',
      error: 'assets/sounds/Error.mp3'
    };

    this.volumes = {
      move: 0.72,
      capture: 0.78,
      castle: 0.75,
      check: 0.68,
      victory: 0.65,
      defeat: 0.65,
      draw: 0.60,
      gameover: 0.65,
      card_play: 0.65,
      card_draw: 0.75,
      curse: 0.55,
      curse_trigger: 0.60,
      freeze: 0.60,
      divine_shield: 0.62,
      explosion: 0.55,
      thunder: 0.52,
      notify: 0.50,
      select: 0.42,
      button_click: 0.45,
      confirm: 0.60,
      illegal: 0.42,
      error: 0.42
    };

    this._bindUnlockEvents();
    this.prefetchAll();
  }

  _bindUnlockEvents() {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    const unlock = () => {
      this.init();
      document.removeEventListener('pointerdown', unlock, true);
      document.removeEventListener('touchstart', unlock, true);
      document.removeEventListener('click', unlock, true);
      document.removeEventListener('keydown', unlock, true);
    };
    document.addEventListener('pointerdown', unlock, true);
    document.addEventListener('touchstart', unlock, true);
    document.addEventListener('click', unlock, true);
    document.addEventListener('keydown', unlock, true);
  }

  async prefetchAll() {
    if (this.prefetchStarted || typeof fetch !== 'function') return;
    this.prefetchStarted = true;

    // Deduplicate fetches by file path
    const uniquePaths = Array.from(new Set(Object.values(this.soundPaths)));
    await Promise.all(uniquePaths.map(async (path) => {
      try {
        const resp = await fetch(path);
        if (resp.ok) {
          this.rawBuffers[path] = await resp.arrayBuffer();
        }
      } catch (_) {
        // Offline or non-HTTP environment
      }
    }));

    if (this.ctx) {
      this.decodeAllAvailable();
    }
  }

  init() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (this.ctx) {
      this.decodeAllAvailable();
    }
  }

  async decodeAllAvailable() {
    if (!this.ctx) return;
    for (const [key, path] of Object.entries(this.soundPaths)) {
      if (this.buffers[key] || this.decoding[path]) continue;
      const raw = this.rawBuffers[path];
      if (!raw) continue;
      this.decoding[path] = (async () => {
        try {
          // Clone ArrayBuffer because decodeAudioData detaches its input
          const decoded = await this.ctx.decodeAudioData(raw.slice(0));
          for (const [k, p] of Object.entries(this.soundPaths)) {
            if (p === path) this.buffers[k] = decoded;
          }
        } catch (_) {
          // Handled via HTML5 Audio fallback on playback
        }
      })();
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    localStorage.setItem('chess_muted', this.muted);
    return this.muted;
  }

  play(type) {
    if (this.muted) return;
    this.init();

    const key = this.soundPaths[type] ? type : 'move';
    const gainLevel = this.volumes[key] !== undefined ? this.volumes[key] : 0.65;

    if (this.ctx && this.buffers[key]) {
      try {
        const source = this.ctx.createBufferSource();
        source.buffer = this.buffers[key];
        const gainNode = this.ctx.createGain();
        gainNode.gain.setValueAtTime(gainLevel, this.ctx.currentTime);
        source.connect(gainNode);
        gainNode.connect(this.ctx.destination);
        source.start(0);
        return;
      } catch (_) {
        // Fall through to HTML5 Audio element
      }
    }

    const path = this.soundPaths[key];
    if (path && typeof Audio !== 'undefined') {
      try {
        const audio = new Audio(path);
        audio.volume = gainLevel;
        const p = audio.play();
        if (p && typeof p.catch === 'function') p.catch(() => {});
      } catch (_) {
        // Ignore playback blocked before user gesture
      }
    }
  }
}

window.sounds = new SoundManager();
