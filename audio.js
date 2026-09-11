// ====================================================
// 🎵 BOLLYWOOD ROMANCE & PROCEDURAL AUDIO ENGINE FOR MAHI
// Features real iconic tracks by Arijit Singh, Atif Aslam, Karan Aujla,
// plus zero-latency Web Audio sound effects for interactions.
// ====================================================

const ROMANTIC_PLAYLIST = [
  {
    id: 'track_1',
    songName: 'Apna Bana Le',
    singer: 'Arijit Singh',
    title: 'Apna Bana Le',
    artist: 'Arijit Singh',
    dedication: 'Whispering what my heart never dared to say out loud...',
    src: 'assets/audio/apna_bana_le.mp3',
    icon: '💖'
  },
  {
    id: 'track_2',
    songName: 'Tum Hi Ho',
    singer: 'Arijit Singh',
    title: 'Tum Hi Ho',
    artist: 'Arijit Singh',
    dedication: 'Because out of 8 billion souls, it is always you...',
    src: 'assets/audio/tum_hi_ho.mp3',
    icon: '🌹'
  },
  {
    id: 'track_3',
    songName: 'Tere Sang Yaara',
    singer: 'Atif Aslam',
    title: 'Tere Sang Yaara',
    artist: 'Atif Aslam',
    dedication: 'With you, every single night feels like pure magic...',
    src: 'assets/audio/tere_sang_yaara.mp3',
    icon: '✨'
  },
  {
    id: 'track_4',
    songName: 'Pehli Nazar Mein',
    singer: 'Atif Aslam',
    title: 'Pehli Nazar Mein',
    artist: 'Atif Aslam',
    dedication: 'The very second my entire world paused for you...',
    src: 'assets/audio/pehli_nazar_mein.mp3',
    icon: '💫'
  },
  {
    id: 'track_5',
    songName: "Admirin' You",
    singer: 'Karan Aujla',
    title: "Admirin' You",
    artist: 'Karan Aujla',
    dedication: 'I can never take my eyes off your cute face...',
    src: 'assets/audio/admirin_you.mp3',
    icon: '👑'
  }
];

class RomanticAudioEngine {
  constructor() {
    this.ctx = null;
    this.audioEl = new Audio();
    this.playlist = ROMANTIC_PLAYLIST;
    this.currentIndex = 0;
    this.isPlaying = false;
    this.isMuted = false;
    this.listeners = [];

    // Full duration: each song plays its full 40-42 seconds for peaceful reading
    this.snippetDuration = 42;
    this.rotateTimer = null;
    this.isFading = false;
    this.loopCount = 0;
    this.startOffset = 0;

    // Audio element setup
    this.audioEl.preload = 'auto';
    this.audioEl.volume = 0.8;

    this.audioEl.addEventListener('ended', () => {
      this.nextTrack();
    });

    // Auto rotate after 40-42 seconds with soft fade in last 2.5s
    this.audioEl.addEventListener('timeupdate', () => {
      if (!this.isPlaying) return;
      const targetDur = (this.audioEl.duration && this.audioEl.duration > 20) ? this.audioEl.duration : this.snippetDuration;
      const t = this.audioEl.currentTime;

      // Soft fade in the last 2.5 seconds
      if (t >= targetDur - 2.5 && t < targetDur) {
        const remaining = targetDur - t;
        this.audioEl.volume = Math.max(0.06, 0.8 * (remaining / 2.5));
      }

      // Transition smoothly to next track when duration finishes
      if (t >= targetDur - 0.2 && !this.isFading) {
        this.isFading = true;
        this.nextTrack();
      }
    });

    this.audioEl.addEventListener('play', () => {
      this.isPlaying = true;
      this.scheduleRotateBackup();
      this.notifyState();
    });

    this.audioEl.addEventListener('pause', () => {
      this.isPlaying = false;
      this.clearRotateBackup();
      this.notifyState();
    });

    this.audioEl.addEventListener('error', (e) => {
      console.warn("Audio element error:", e);
    });

    // Set initial source
    if (this.playlist.length > 0) {
      this.audioEl.src = this.playlist[0].src;
    }
  }

  scheduleRotateBackup() {
    this.clearRotateBackup();
    const targetDur = (this.audioEl.duration && this.audioEl.duration > 20) ? this.audioEl.duration : this.snippetDuration;
    // Safety fallback timer if timeupdate is throttled by mobile backgrounding
    this.rotateTimer = setTimeout(() => {
      if (this.isPlaying && !this.isFading) {
        this.isFading = true;
        this.nextTrack();
      }
    }, (targetDur + 0.8) * 1000);
  }

  clearRotateBackup() {
    if (this.rotateTimer) {
      clearTimeout(this.rotateTimer);
      this.rotateTimer = null;
    }
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  getCurrentTrack() {
    return this.playlist[this.currentIndex] || this.playlist[0];
  }

  playTrack(index, startOffset = 0) {
    if (index < 0 || index >= this.playlist.length) return;
    this.currentIndex = index;
    const track = this.playlist[this.currentIndex];
    this.startOffset = startOffset;
    this.audioEl.src = track.src;
    this.audioEl.volume = 0.8;
    this.isFading = false;
    this.init();

    this.clearRotateBackup();
    this.notifyState();

    const applyOffset = () => {
      if (this.startOffset > 0) {
        try {
          this.audioEl.currentTime = this.startOffset;
        } catch (e) {}
      }
    };
    this.audioEl.addEventListener('loadedmetadata', applyOffset, { once: true });

    return this.audioEl.play().then(() => {
      this.isPlaying = true;
      applyOffset();
      this.scheduleRotateBackup();
      this.notifyState();
    }).catch(err => {
      console.log("Autoplay wait on mobile:", err);
    });
  }

  startBgm() {
    this.init();
    if (this.isPlaying) return Promise.resolve(true);

    if (!this.audioEl.src || this.audioEl.src.endsWith('/') || this.audioEl.src === window.location.href) {
      this.audioEl.src = this.playlist[this.currentIndex].src;
    }
    this.audioEl.volume = 0.8;
    this.isFading = false;

    return this.audioEl.play().then(() => {
      this.isPlaying = true;
      this.scheduleRotateBackup();
      this.notifyState();
      return true;
    }).catch(err => {
      console.log("Audio autoplay waiting for user interaction:", err);
      throw err;
    });
  }

  toggleBgm() {
    this.init();
    if (this.isPlaying) {
      this.audioEl.pause();
      this.isPlaying = false;
      this.clearRotateBackup();
      this.notifyState();
      return false;
    } else {
      if (!this.audioEl.src || this.audioEl.src.endsWith('/')) {
        this.audioEl.src = this.playlist[this.currentIndex].src;
      }
      this.audioEl.volume = 0.8;
      this.isFading = false;
      this.audioEl.play().then(() => {
        this.isPlaying = true;
        this.scheduleRotateBackup();
        this.notifyState();
      }).catch(err => {
        console.log("Audio play needs user interaction:", err);
      });
      return true;
    }
  }

  nextTrack() {
    this.clearRotateBackup();
    this.isFading = false;
    let nextIdx = this.currentIndex + 1;
    if (nextIdx >= this.playlist.length) {
      // Seamlessly loop back to start after Admirin' You
      nextIdx = 0;
      this.loopCount++;
    }
    this.playTrack(nextIdx, 0);
  }

  prevTrack() {
    this.clearRotateBackup();
    this.isFading = false;
    const prevIdx = (this.currentIndex - 1 + this.playlist.length) % this.playlist.length;
    this.playTrack(prevIdx, 0);
  }

  onStateChange(fn) {
    this.listeners.push(fn);
  }

  notifyState() {
    const current = this.getCurrentTrack();
    this.listeners.forEach(fn => {
      try {
        fn(this.isPlaying, current, this.currentIndex);
      } catch (e) {
        console.error("Audio state callback error:", e);
      }
    });
  }

  // ====================================================
  // 🔊 ZERO-LATENCY PROCEDURAL SOUND EFFECTS
  // ====================================================

  playPop() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(650, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.08);

      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) { }
  }

  playChime() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      freqs.forEach((freq, i) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime + i * 0.06;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.7);
      });
    } catch (e) { }
  }

  playBloom() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const chord = [261.63, 329.63, 392.00, 493.88, 587.33];
      chord.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime + idx * 0.04;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.12, now + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 1.2);
      });
    } catch (e) { }
  }

  playHeartbeat() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const times = [0, 0.16];
      times.forEach((offset) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime + offset;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(80, now);
        osc.frequency.exponentialRampToValueAtTime(45, now + 0.12);

        gain.gain.setValueAtTime(0.4, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.12);
      });
    } catch (e) { }
  }

  playCosmicSwoosh() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();
      const now = this.ctx.currentTime;

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.5);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, now);
      filter.frequency.exponentialRampToValueAtTime(2500, now + 0.5);

      gain.gain.setValueAtTime(0.01, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.25);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.6);
    } catch (e) { }
  }

  playCheer() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
      notes.forEach((freq, idx) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const now = this.ctx.currentTime + idx * 0.08;

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);

        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.2, now + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start(now);
        osc.stop(now + 0.9);
      });
    } catch (e) { }
  }

  playSparkle() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const now = this.ctx.currentTime;
      const freq = 1200 + Math.random() * 800;

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now);
      osc.stop(now + 0.15);
    } catch (e) { }
  }
}

window.soundEngine = new RomanticAudioEngine();
try {
  window.soundEngine.startBgm().catch(() => {});
} catch (e) {}
