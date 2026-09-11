// ============================================================
// 💖 FOR MAHI — INTERACTIVE STORY CONTROLLER
// Seamless 6-chapter flow, touch physics, garden blossoms,
// scratch card secrets & procedural audio
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Particle Canvas
  if (window.particleEngine) {
    window.particleEngine.init('fx-canvas');
  }

  // 📳 Mobile Haptic Feedback Helper (Safe with feature detection)
  function triggerHaptic(type = 'light') {
    try {
      if ('vibrate' in navigator && typeof navigator.vibrate === 'function') {
        switch (type) {
          case 'tick':
          case 'light':
            navigator.vibrate(15);
            break;
          case 'medium':
            navigator.vibrate([25, 35, 25]);
            break;
          case 'dodge':
            // Playful micro-buzz when button escapes
            navigator.vibrate([12, 20, 12]);
            break;
          case 'heartbeat':
            // Real physical double-heartbeat: lub-dub... lub-dub!
            navigator.vibrate([60, 80, 60, 160, 70, 90, 70]);
            break;
          case 'celebrate':
            navigator.vibrate([35, 50, 35, 70, 50]);
            break;
          default:
            navigator.vibrate(15);
        }
      }
    } catch (e) { }
  }

  // 💖 Cute Tab Title Magic when switching apps
  const originalTitle = document.title;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      document.title = "Come back, I miss you";
    } else {
      document.title = originalTitle;
    }
  });

  // App State
  let currentChapter = 1;
  const totalChapters = 6;
  let bloomedCount = 0;
  let sproutedCount = 0;
  let scratchRevealed = false;
  let loveCombo = 0;
  let runawayAttempts = 0;

  const chapterTitles = [
    "The Cosmic Odds",
    "The Eternal Garden",
    "Our Days Together",
    "Secrets & Confessions",
    "One Quick Question",
    "The Eternal Love Letter"
  ];

  // DOM Elements
  const progressBar = document.getElementById('progress-bar');
  const chapterNumEl = document.getElementById('chapter-num');
  const chapterTitleEl = document.getElementById('chapter-title');
  const headerNicknameEl = document.getElementById('header-nickname');
  // Audio & Jukebox DOM Elements
  const audioToggleBtn = document.getElementById('audio-toggle');
  const headerSongTitle = document.getElementById('header-song-title');
  const headerSongArtist = document.getElementById('header-song-artist');
  const btnOpenJukebox = document.getElementById('btn-open-jukebox');
  const jukeboxModal = document.getElementById('jukebox-modal');
  const btnCloseJukebox = document.getElementById('btn-close-jukebox');
  const modalVinylDisc = document.getElementById('modal-vinyl-disc');
  const metaTrackTitle = document.getElementById('meta-track-title');
  const metaArtistName = document.getElementById('meta-artist-name');
  const btnModalPlay = document.getElementById('btn-modal-play');
  const modalPlayIcon = document.getElementById('modal-play-icon');
  const btnPrevTrack = document.getElementById('btn-prev-track');
  const btnNextTrack = document.getElementById('btn-next-track');
  const playlistItemsContainer = document.getElementById('playlist-items');

  // Cycle nicknames in header
  let nicknameIndex = 0;
  setInterval(() => {
    if (CONFIG.nicknames && CONFIG.nicknames.length > 0) {
      nicknameIndex = (nicknameIndex + 1) % CONFIG.nicknames.length;
      headerNicknameEl.style.transform = 'scale(0.85)';
      headerNicknameEl.style.opacity = '0.5';
      setTimeout(() => {
        headerNicknameEl.textContent = CONFIG.nicknames[nicknameIndex];
        headerNicknameEl.style.transform = 'scale(1)';
        headerNicknameEl.style.opacity = '1';
      }, 150);
    }
  }, 3200);

  // Populate Jukebox Playlist Items
  function renderJukeboxPlaylist() {
    if (!window.soundEngine || !playlistItemsContainer) return;
    playlistItemsContainer.innerHTML = '';

    window.soundEngine.playlist.forEach((track, idx) => {
      const item = document.createElement('div');
      item.className = `playlist-item ${idx === window.soundEngine.currentIndex ? 'active' : ''}`;
      item.dataset.index = idx;
      item.innerHTML = `
        <div class="item-left">
          <span class="item-icon">${track.icon}</span>
          <div class="item-meta">
            <span class="item-title">${track.songName || track.title}</span>
            <span class="item-artist">${track.singer || track.artist}</span>
          </div>
        </div>
        <span class="item-status-badge">${idx === window.soundEngine.currentIndex && window.soundEngine.isPlaying ? 'Playing 🎵' : 'Play ▶'}</span>
      `;

      item.addEventListener('click', () => {
        window.soundEngine.playTrack(idx);
      });

      playlistItemsContainer.appendChild(item);
    });
  }

  // Update Jukebox & Header UI on playback changes
  if (window.soundEngine) {
    window.soundEngine.onStateChange((isPlaying, track, currentIndex) => {
      if (headerSongTitle) {
        headerSongTitle.textContent = track.songName || track.title || "Apna Bana Le";
      }
      if (headerSongArtist) {
        headerSongArtist.textContent = track.singer || track.artist || "Arijit Singh";
      }
      if (metaTrackTitle) metaTrackTitle.textContent = track.songName || track.title;
      if (metaArtistName) metaArtistName.textContent = track.singer || track.artist;

      if (audioToggleBtn) {
        audioToggleBtn.classList.toggle('playing', isPlaying);
      }
      if (modalVinylDisc) {
        modalVinylDisc.classList.toggle('spinning', isPlaying);
      }
      if (modalPlayIcon) {
        modalPlayIcon.textContent = isPlaying ? '⏸️' : '▶️';
      }

      if (playlistItemsContainer) {
        const items = playlistItemsContainer.querySelectorAll('.playlist-item');
        items.forEach((it, i) => {
          it.classList.toggle('active', i === currentIndex);
          const badge = it.querySelector('.item-status-badge');
          if (badge) {
            badge.textContent = (i === currentIndex && isPlaying) ? 'Playing 🎵' : 'Play ▶';
          }
        });
      }
    });

    renderJukeboxPlaylist();
  }

  // Audio Toggle Button (Header Pill)
  if (audioToggleBtn) {
    audioToggleBtn.addEventListener('click', () => {
      if (window.soundEngine) {
        window.soundEngine.toggleBgm();
      }
    });
  }

  // Open & Close Jukebox Modal
  if (btnOpenJukebox) {
    btnOpenJukebox.addEventListener('click', () => {
      renderJukeboxPlaylist();
      jukeboxModal.classList.add('show');
    });
  }

  if (btnCloseJukebox) {
    btnCloseJukebox.addEventListener('click', () => {
      jukeboxModal.classList.remove('show');
    });
  }

  if (jukeboxModal) {
    jukeboxModal.addEventListener('click', (e) => {
      if (e.target === jukeboxModal) {
        jukeboxModal.classList.remove('show');
      }
    });
  }

  // Modal Play/Pause, Next, Prev
  if (btnModalPlay) {
    btnModalPlay.addEventListener('click', () => {
      if (window.soundEngine) window.soundEngine.toggleBgm();
    });
  }

  if (btnNextTrack) {
    btnNextTrack.addEventListener('click', () => {
      if (window.soundEngine) window.soundEngine.nextTrack();
    });
  }

  if (btnPrevTrack) {
    btnPrevTrack.addEventListener('click', () => {
      if (window.soundEngine) window.soundEngine.prevTrack();
    });
  }

  // First user interaction anywhere unlocks audio on iOS/Android
  const unlockAudio = () => {
    if (window.soundEngine) {
      window.soundEngine.init();
      if (!window.soundEngine.isPlaying) {
        window.soundEngine.toggleBgm();
      }
    }
  };
  document.addEventListener('pointerdown', unlockAudio, { once: true });
  document.addEventListener('touchstart', unlockAudio, { once: true });

  // ============================================================
  // 🧭 CHAPTER NAVIGATION SYSTEM
  // ============================================================
  function goToChapter(chapterIndex) {
    if (chapterIndex < 1 || chapterIndex > totalChapters) return;

    const currentScreen = document.getElementById(`chapter-${currentChapter}`);
    const nextScreen = document.getElementById(`chapter-${chapterIndex}`);

    if (currentScreen && nextScreen && currentChapter !== chapterIndex) {
      currentScreen.classList.remove('active');
      currentScreen.classList.add('exit-left');

      setTimeout(() => {
        currentScreen.classList.remove('exit-left');
      }, 500);

      nextScreen.classList.add('active');
      currentChapter = chapterIndex;

      // Update progress UI
      const pct = (currentChapter / totalChapters) * 100;
      progressBar.style.width = `${pct}%`;
      chapterNumEl.textContent = `Chapter ${currentChapter} of ${totalChapters}`;
      chapterTitleEl.textContent = chapterTitles[currentChapter - 1];

      // Chapter-specific triggers
      if (currentChapter === 3) startRelationshipTimer();
      if (currentChapter === 4) initLoveCapsuleGachapon();
      if (currentChapter === 6) onReachFinale();

      triggerHaptic('light');
      if (window.soundEngine) window.soundEngine.playPop();
    }
  }

  // ============================================================
  // 🌌 CHAPTER 1: THE COSMIC ODDS
  // ============================================================
  function initChapter1() {
    const counterEl = document.getElementById('human-counter');
    const btn1 = document.getElementById('btn-chapter-1');
    const starA = document.getElementById('star-a');
    const starB = document.getElementById('star-b');
    const heart = document.getElementById('collision-heart');

    // Rolling counter to 8,000,000,000
    let startTime = null;
    const target = 8000000000;
    const duration = 2200;

    function countUp(timestamp) {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 4);
      const current = Math.floor(target * ease);
      counterEl.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(countUp);
      } else {
        counterEl.textContent = "8,000,000,000";
      }
    }
    requestAnimationFrame(countUp);

    // Connect stars action
    btn1.addEventListener('click', () => {
      triggerHaptic('medium');
      if (window.soundEngine) window.soundEngine.playCosmicSwoosh();

      // Star collision animation
      starA.style.top = '50%';
      starA.style.left = '50%';
      starA.style.transform = 'translate(-50%, -50%) scale(1.5)';

      starB.style.bottom = '50%';
      starB.style.right = '50%';
      starB.style.transform = 'translate(50%, 50%) scale(1.5)';

      setTimeout(() => {
        starA.style.opacity = '0';
        starB.style.opacity = '0';
        heart.classList.add('active');

        if (window.soundEngine) window.soundEngine.playChime();
        if (window.particleEngine) {
          window.particleEngine.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.35, 45);
        }

        setTimeout(() => {
          goToChapter(2);
        }, 1100);
      }, 750);
    });
  }

  // ============================================================
  // 🌹 CHAPTER 2: THE EXPANSIVE LIVING BOTANICAL GARDEN
  // ============================================================
  function initChapter2() {
    const stage = document.getElementById('garden-stage');
    const bed = document.getElementById('botanical-bed');
    const sproutedContainer = document.getElementById('sprouted-flowers-container');
    const toast = document.getElementById('reason-toast');
    const toastTitle = document.getElementById('toast-title');
    const toastMsg = document.getElementById('toast-msg');
    const toastBloomNum = document.getElementById('toast-bloom-num');
    const bloomCountEl = document.getElementById('garden-bloom-count');
    const nextBtn = document.getElementById('btn-chapter-2');

    bed.innerHTML = '';
    const reasons = CONFIG.flowerReasons;

    // Cute Storybook Flowers with Direct High-Vibrancy Hex Gradients
    const flowerSvgs = [
      // 1. Pink Blossom
      `
      <svg class="stalk-svg" viewBox="0 0 60 130">
        <path d="M30,130 Q22,90 30,60" stroke="#4ade80" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M29,95 Q14,90 18,80 Q26,85 29,95" fill="#86efac"/>
        <path d="M31,80 Q46,75 42,65 Q34,70 31,80" fill="#86efac"/>
        <g class="flower-bloom-head">
          <circle cx="30" cy="40" r="17" fill="#ff758f"/>
          <circle cx="18" cy="46" r="13" fill="#ff8fab"/>
          <circle cx="42" cy="46" r="13" fill="#ff8fab"/>
          <circle cx="23" cy="28" r="13" fill="#ffb3c6"/>
          <circle cx="37" cy="28" r="13" fill="#ffb3c6"/>
          <circle cx="30" cy="38" r="7.5" fill="#fde047"/>
          <circle cx="30" cy="38" r="3.5" fill="#f59e0b"/>
        </g>
      </svg>
      `,
      // 2. Peach Tulip
      `
      <svg class="stalk-svg" viewBox="0 0 60 130">
        <path d="M30,130 Q36,90 30,60" stroke="#4ade80" stroke-width="5.5" stroke-linecap="round" fill="none"/>
        <path d="M30,100 Q12,90 18,72 Q27,82 30,100" fill="#86efac"/>
        <g class="flower-bloom-head">
          <path d="M16,55 C16,28 26,18 30,18 C34,18 44,28 44,55 C44,68 16,68 16,55" fill="#fb7185"/>
          <path d="M22,58 C22,30 28,20 30,20 C32,20 38,30 38,58 Z" fill="#fda4af"/>
          <circle cx="30" cy="35" r="4" fill="#fff" opacity="0.6"/>
        </g>
      </svg>
      `,
      // 3. Blue Daisy
      `
      <svg class="stalk-svg" viewBox="0 0 60 130">
        <path d="M30,130 Q24,90 30,60" stroke="#4ade80" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M30,90 Q46,85 42,72 Q34,78 30,90" fill="#86efac"/>
        <g class="flower-bloom-head">
          <ellipse cx="30" cy="24" rx="7" ry="15" fill="#60a5fa"/>
          <ellipse cx="30" cy="54" rx="7" ry="15" fill="#60a5fa"/>
          <ellipse cx="15" cy="39" rx="15" ry="7" fill="#60a5fa"/>
          <ellipse cx="45" cy="39" rx="15" ry="7" fill="#60a5fa"/>
          <ellipse cx="19" cy="28" rx="13" ry="7" transform="rotate(45 19 28)" fill="#93c5fd"/>
          <ellipse cx="41" cy="50" rx="13" ry="7" transform="rotate(45 41 50)" fill="#93c5fd"/>
          <ellipse cx="41" cy="28" rx="13" ry="7" transform="rotate(-45 41 28)" fill="#93c5fd"/>
          <ellipse cx="19" cy="50" rx="13" ry="7" transform="rotate(-45 19 50)" fill="#93c5fd"/>
          <circle cx="30" cy="39" r="9" fill="#fde047"/>
          <circle cx="30" cy="39" r="5" fill="#f59e0b"/>
        </g>
      </svg>
      `,
      // 4. Yellow Sundrop
      `
      <svg class="stalk-svg" viewBox="0 0 60 130">
        <path d="M30,130 Q37,90 30,60" stroke="#4ade80" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M30,98 Q14,92 17,78 Q26,86 30,98" fill="#86efac"/>
        <path d="M30,82 Q46,76 43,62 Q34,70 30,82" fill="#86efac"/>
        <g class="flower-bloom-head">
          <circle cx="30" cy="38" r="18" fill="#fde047"/>
          <path d="M30,14 L34,24 L44,18 L42,28 L52,28 L46,36 L54,42 L44,46 L48,56 L38,52 L34,62 L30,52 L26,62 L22,52 L12,56 L16,46 L6,42 L14,36 L8,28 L18,28 L16,18 L26,24 Z" fill="#fbbf24"/>
          <circle cx="30" cy="38" r="9.5" fill="#b45309"/>
          <circle cx="30" cy="38" r="7" fill="#d97706"/>
        </g>
      </svg>
      `,
      // 5. Lavender Bell
      `
      <svg class="stalk-svg" viewBox="0 0 60 130">
        <path d="M30,130 Q22,90 30,50 Q34,35 25,28" stroke="#4ade80" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path d="M29,95 Q45,88 40,75 Q32,82 29,95" fill="#86efac"/>
        <g class="flower-bloom-head">
          <path d="M25,28 C12,30 10,54 6,60 C16,56 36,56 46,60 C42,54 40,30 25,28" fill="#c084fc"/>
          <path d="M25,32 C18,34 16,50 14,56 C20,53 32,53 38,56 C36,50 34,34 25,32" fill="#e9d5ff"/>
          <circle cx="16" cy="62" r="4.5" fill="#a855f7"/>
          <circle cx="26" cy="64" r="5" fill="#a855f7"/>
          <circle cx="36" cy="62" r="4.5" fill="#a855f7"/>
        </g>
      </svg>
      `
    ];

    // Render the 5 Grand Botanical Stalks
    reasons.forEach((flower, idx) => {
      const item = document.createElement('div');
      item.className = 'botanical-flower';
      item.id = `botanical-flower-${idx}`;
      item.innerHTML = `
        <div class="flower-tag-pill">
          <span class="tag-status">${flower.icon} Tap ✨</span>
        </div>
        ${flowerSvgs[idx]}
      `;

      item.addEventListener('click', () => {
        if (!item.classList.contains('bloomed')) {
          item.classList.add('bloomed');
          bloomedCount++;

          const tag = item.querySelector('.flower-tag-pill');
          if (tag) {
            tag.innerHTML = `<span class="tag-status">${flower.icon} Bloomed 💕</span>`;
          }

          if (window.soundEngine) window.soundEngine.playBloom();
          if (window.particleEngine) {
            const rect = item.getBoundingClientRect();
            window.particleEngine.burstConfetti(rect.left + rect.width / 2, rect.top + 20, 14);
          }

          // Update reason card
          if (toastTitle) toastTitle.textContent = `${flower.name} ${flower.icon}`;
          if (toastMsg) toastMsg.textContent = flower.message;
          if (bloomCountEl) bloomCountEl.textContent = bloomedCount;

          // Unlock advance button
          nextBtn.classList.add('pulse-anim');
          const txtEl = nextBtn.querySelector('.btn-text') || nextBtn;
          txtEl.textContent = "Step Into Our Forever Memories 📸 ✨";

          if (bloomedCount === reasons.length) {
            if (window.soundEngine) window.soundEngine.playCheer();
            if (window.particleEngine) {
              window.particleEngine.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 40);
            }
          }
        } else {
          // Re-show message if tapped again
          if (toastTitle) toastTitle.textContent = `${flower.name} ${flower.icon}`;
          if (toastMsg) toastMsg.textContent = flower.message;
          if (window.soundEngine) window.soundEngine.playPop();
        }
      });

      bed.appendChild(item);
    });

    nextBtn.addEventListener('click', () => {
      if (bloomedCount === 0) {
        // Auto-bloom the first flower as a gentle loving assist
        const firstFlower = document.getElementById('botanical-flower-0');
        if (firstFlower) {
          firstFlower.click();
        }
      } else {
        goToChapter(3);
      }
    });
  }

  // ============================================================
  // ⏳ CHAPTER 3: OUR DAYS & MEMORY POLAROID ALBUM
  // ============================================================
  let timerInterval = null;
  let currentPhotoIndex = 0;

  function startRelationshipTimer() {
    if (timerInterval) return;

    const daysEl = document.getElementById('count-days');
    const hoursEl = document.getElementById('count-hours');
    const minsEl = document.getElementById('count-mins');
    const secsEl = document.getElementById('count-secs');

    const start = new Date(CONFIG.startDate).getTime();

    function updateCounter() {
      const now = new Date().getTime();
      const diff = Math.max(0, now - start);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const mins = Math.floor((diff / 1000 / 60) % 60);
      const secs = Math.floor((diff / 1000) % 60);

      daysEl.textContent = days;
      hoursEl.textContent = String(hours).padStart(2, '0');
      minsEl.textContent = String(mins).padStart(2, '0');
      secsEl.textContent = String(secs).padStart(2, '0');
    }

    updateCounter();
    timerInterval = setInterval(updateCounter, 1000);

    // 3D Polaroid flip interaction
    const polaroid = document.getElementById('polaroid-card');
    polaroid.addEventListener('click', (e) => {
      if (e.target.closest('.polaroid-controls')) return;
      polaroid.classList.toggle('flipped');
      if (window.soundEngine) window.soundEngine.playPop();
    });

    // Setup Photo Album Carousel
    const polaroidImg = document.getElementById('polaroid-img');
    const polaroidCaption = document.getElementById('polaroid-caption');
    const polaroidDate = document.getElementById('polaroid-date');
    const scriptNote = document.getElementById('script-note');
    const dotsContainer = document.getElementById('photo-dots');
    const prevBtn = document.getElementById('btn-prev-photo');
    const nextBtn = document.getElementById('btn-next-photo');

    const photos = CONFIG.photos || [];

    // Create pagination dots
    dotsContainer.innerHTML = '';
    photos.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = `photo-dot ${idx === 0 ? 'active' : ''}`;
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        switchPhoto(idx);
      });
      dotsContainer.appendChild(dot);
    });

    function switchPhoto(index) {
      if (!photos[index]) return;
      currentPhotoIndex = index;

      if (polaroid.classList.contains('flipped')) {
        polaroid.classList.remove('flipped');
        setTimeout(() => applyPhotoData(index), 300);
      } else {
        applyPhotoData(index);
      }

      if (window.soundEngine) window.soundEngine.playPop();
    }

    function applyPhotoData(index) {
      const item = photos[index];
      polaroidImg.style.opacity = '0.35';
      setTimeout(() => {
        polaroidImg.src = item.url;
        polaroidCaption.textContent = item.caption;
        polaroidDate.textContent = item.date;
        scriptNote.textContent = `"${item.note}"`;
        polaroidImg.style.opacity = '1';
      }, 150);

      const allDots = dotsContainer.querySelectorAll('.photo-dot');
      allDots.forEach((d, i) => d.classList.toggle('active', i === index));
    }

    prevBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const newIdx = (currentPhotoIndex - 1 + photos.length) % photos.length;
      switchPhoto(newIdx);
    });

    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const newIdx = (currentPhotoIndex + 1) % photos.length;
      switchPhoto(newIdx);
    });

    // Touch swipe support for polaroid
    let touchStartX = 0;
    polaroid.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    polaroid.addEventListener('touchend', (e) => {
      const touchEndX = e.changedTouches[0].screenX;
      const diff = touchEndX - touchStartX;
      if (Math.abs(diff) > 40) {
        if (diff < 0) {
          switchPhoto((currentPhotoIndex + 1) % photos.length);
        } else {
          switchPhoto((currentPhotoIndex - 1 + photos.length) % photos.length);
        }
      }
    }, { passive: true });

    document.getElementById('btn-chapter-3').addEventListener('click', () => {
      goToChapter(4);
    });
  }

  // ============================================================
  // ============================================================
  // ============================================================
  // 🔮 CHAPTER 4: MAHI'S ROMANTIC LOVE CAPSULE GACHAPON
  // ============================================================
  let gachaponInitialized = false;
  function initLoveCapsuleGachapon() {
    if (gachaponInitialized) return;
    gachaponInitialized = true;

    const btnCrank = document.getElementById('btn-crank-turn');
    const crankDial = document.getElementById('crank-dial');
    const capsuleGlobe = document.getElementById('capsule-globe');
    const dispensedCapsule = document.getElementById('dispensed-capsule');
    const dropIcon = document.getElementById('drop-icon');
    const shelfCounter = document.getElementById('capsules-count');
    const shelfSlots = [
      document.getElementById('slot-0'),
      document.getElementById('slot-1'),
      document.getElementById('slot-2'),
      document.getElementById('slot-3')
    ];
    const revealModal = document.getElementById('capsule-reveal-modal');
    const modalBadge = document.getElementById('modal-capsule-badge');
    const modalTitle = document.getElementById('modal-secret-title');
    const modalDesc = document.getElementById('modal-secret-desc');
    const btnCloseCapsule = document.getElementById('btn-close-capsule');
    const nextBtn = document.getElementById('btn-chapter-4');

    const secrets = (CONFIG.scratchCard && CONFIG.scratchCard.facts) ? CONFIG.scratchCard.facts : [
      { icon: "💫", title: "Your smile gets me high", desc: "No feeling on earth compares to that split-second you look at me and break into that big, genuine smile. It resets my whole universe." },
      { icon: "🥺", title: "When you scold me like a cute kid", desc: "Whenever you get playfully annoyed or pout your lips, you try so hard to sound strict, but you just look adorable. I can never take my eyes off you." },
      { icon: "🫂", title: "You became my safest home", desc: "I used to think 'home' was a place with four walls. Then you came into my life, and I realized home was your arms, your warmth, and your voice." },
      { icon: "♾️", title: "It's you in every lifetime", desc: "I don't just love you when things are easy. I love you when you're tired, cranky, happy, quiet, or crying. Every version of you is my favorite." }
    ];
    const totalSecrets = secrets.length;
    let unlockedCount = 0;
    let isCrankTurning = false;
    let hasCapsuleWaiting = false;

    const capsuleIcons = ['💖', '🌸', '✨', '👑', '🎀'];

    function turnCrank() {
      if (isCrankTurning) return;
      if (hasCapsuleWaiting) {
        if (window.soundEngine) window.soundEngine.playPop();
        return;
      }

      if (unlockedCount >= totalSecrets) {
        if (window.particleEngine) {
          window.particleEngine.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 30);
        }
        return;
      }

      isCrankTurning = true;
      triggerHaptic('tick');
      if (crankDial) crankDial.classList.add('turning');
      if (capsuleGlobe) capsuleGlobe.classList.add('jumbling');

      if (window.soundEngine) {
        window.soundEngine.playPop();
      }

      setTimeout(() => {
        if (crankDial) crankDial.classList.remove('turning');
        if (capsuleGlobe) capsuleGlobe.classList.remove('jumbling');
        isCrankTurning = false;

        // Dispense capsule into tray
        hasCapsuleWaiting = true;
        triggerHaptic('medium');
        const currentIcon = capsuleIcons[unlockedCount % capsuleIcons.length];
        if (dropIcon) dropIcon.textContent = currentIcon;
        if (dispensedCapsule) dispensedCapsule.classList.remove('hidden');

        if (window.soundEngine) {
          window.soundEngine.playChime();
        }
      }, 700);
    }

    if (btnCrank) {
      btnCrank.addEventListener('click', turnCrank);
    }

    // Tap dropped capsule to pop open secret card
    if (dispensedCapsule) {
      dispensedCapsule.addEventListener('click', () => {
        if (!hasCapsuleWaiting) return;
        hasCapsuleWaiting = false;
        triggerHaptic('medium');
        dispensedCapsule.classList.add('hidden');

        const secret = secrets[unlockedCount];
        if (modalBadge) modalBadge.textContent = `LOVE CAPSULE #${unlockedCount + 1}`;
        if (modalTitle) modalTitle.textContent = secret.title;
        if (modalDesc) modalDesc.textContent = secret.desc;

        if (window.soundEngine) window.soundEngine.playBloom();
        if (window.particleEngine) {
          const rect = dispensedCapsule.getBoundingClientRect();
          window.particleEngine.burstConfetti(rect.left + 20, rect.top, 25);
        }

        if (revealModal) revealModal.classList.add('show');
      });
    }

    // Close secret note modal and add capsule to shelf
    if (btnCloseCapsule) {
      btnCloseCapsule.addEventListener('click', () => {
        if (revealModal) revealModal.classList.remove('show');

        // Fill shelf slot
        if (shelfSlots[unlockedCount]) {
          const slot = shelfSlots[unlockedCount];
          slot.classList.add('unlocked');
          slot.innerHTML = `<span class="slot-token">${capsuleIcons[unlockedCount % capsuleIcons.length]}</span>`;
        }

        unlockedCount++;
        if (shelfCounter) shelfCounter.textContent = `${unlockedCount} / ${totalSecrets}`;

        // Update action button
        const btnText = nextBtn ? nextBtn.querySelector('.btn-text') : null;
        if (btnText) {
          if (unlockedCount < totalSecrets) {
            btnText.textContent = `Turn Crank for Next Capsule (${unlockedCount}/${totalSecrets}) ✨`;
          } else {
            btnText.textContent = "Step Into Our Memories 💌";
            if (nextBtn) nextBtn.classList.add('pulse-anim');

            if (window.soundEngine) window.soundEngine.playCheer();
            if (window.particleEngine) {
              window.particleEngine.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 60);
              window.particleEngine.triggerFlowerShower(12);
            }
          }
        }
      });
    }

    // Bottom Action Button: Auto-assist if not finished
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (unlockedCount < totalSecrets) {
          if (hasCapsuleWaiting && dispensedCapsule) {
            dispensedCapsule.click();
          } else {
            turnCrank();
          }
        } else {
          goToChapter(5);
        }
      });
    }
  }

  // ============================================================
  // 🏃‍♀️ CHAPTER 5: THE PLAYFUL RUNAWAY BUTTON
  // ============================================================
  function initChapter5() {
    const btnYes = document.getElementById('btn-yes');
    const btnNo = document.getElementById('btn-no');
    const arena = document.getElementById('runaway-arena');
    const bubble = document.getElementById('playful-bubble');

    const quips = [
      "Nice try, marsh! You can't click no! 😂",
      "Physics says NO! You're stuck with me forever! 💨",
      "Error 404: 'No' is not available for Queen Mahi! 👑",
      "Too slow, my cute kid! 😜",
      "Only YES is accepted, bby doll! 🥰",
      "You know your heart already said YES! 💖"
    ];

    function dodgeNoButton(e) {
      if (e) e.preventDefault();
      runawayAttempts++;

      triggerHaptic('dodge');
      if (window.soundEngine) window.soundEngine.playPop();

      if (arena && btnNo) {
        const arenaRect = arena.getBoundingClientRect();
        const btnRect = btnNo.getBoundingClientRect();

        const maxX = Math.max(20, arenaRect.width - btnRect.width - 20);
        const maxY = Math.max(20, arenaRect.height - btnRect.height - 10);

        const randomX = Math.max(10, Math.floor(Math.random() * maxX));
        const randomY = Math.max(10, Math.floor(Math.random() * maxY));

        btnNo.style.left = `${randomX}px`;
        btnNo.style.top = `${randomY}px`;
        btnNo.style.bottom = 'auto';
      }

      if (bubble) {
        bubble.textContent = quips[runawayAttempts % quips.length];
        bubble.style.color = '#ffd166';
      }

      if (btnYes) {
        const scale = 1 + Math.min(runawayAttempts * 0.05, 0.22);
        btnYes.style.transform = `scale(${scale})`;
      }
    }

    if (btnNo) {
      btnNo.addEventListener('mouseenter', dodgeNoButton);
      btnNo.addEventListener('touchstart', dodgeNoButton, { passive: false });
      btnNo.addEventListener('pointerdown', dodgeNoButton);
    }

    let yesClicked = false;
    function handleYesChoice(e) {
      if (e) e.preventDefault();
      if (yesClicked) return;
      yesClicked = true;

      // Real physical double-heartbeat vibration on mobile!
      triggerHaptic('heartbeat');

      try {
        if (window.soundEngine) {
          window.soundEngine.playCheer();
          window.soundEngine.startBgm();
        }
        if (audioToggleBtn) {
          audioToggleBtn.classList.add('playing');
        }
      } catch (err) {
        console.warn("Sound trigger note:", err);
      }

      try {
        if (window.particleEngine) {
          window.particleEngine.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.5, 80);
          window.particleEngine.triggerFlowerShower(40);
        }
      } catch (err) {
        console.warn("Particle trigger note:", err);
      }

      setTimeout(() => {
        goToChapter(6);
      }, 500);
    }

    if (btnYes) {
      btnYes.addEventListener('click', handleYesChoice);
      btnYes.addEventListener('touchend', handleYesChoice);
    }
  }

  // ============================================================
  // 🎶 BULLETPROOF AUTO MUSIC PLAYBACK
  // ============================================================
  function setupAutoMusicPlayback() {
    if (!window.soundEngine) return;

    const banner = document.getElementById('audio-start-banner');

    function hideBanner() {
      if (banner) banner.classList.add('hidden');
    }

    function showBanner() {
      if (banner && !window.soundEngine.isPlaying) {
        banner.classList.remove('hidden');
      }
    }

    // 1. Attempt immediate playback on startup
    window.soundEngine.startBgm().then(() => {
      hideBanner();
    }).catch(() => {
      // Browser blocked unmuted autoplay -> show gentle tap invitation
      showBanner();
    });

    // 2. Global gesture unlocker (does not remove until audio actually starts playing!)
    function tryPlayAudio() {
      if (window.soundEngine && !window.soundEngine.isPlaying) {
        window.soundEngine.startBgm().then(() => {
          hideBanner();
          cleanupListeners();
        }).catch(() => { });
      } else {
        hideBanner();
        cleanupListeners();
      }
    }

    function cleanupListeners() {
      ['click', 'touchend', 'pointerup', 'keydown'].forEach(evt => {
        window.removeEventListener(evt, tryPlayAudio, true);
        document.removeEventListener(evt, tryPlayAudio, true);
      });
    }

    // Listen on window and document
    ['click', 'touchend', 'pointerup', 'keydown'].forEach(evt => {
      window.addEventListener(evt, tryPlayAudio, { capture: true });
      document.addEventListener(evt, tryPlayAudio, { capture: true });
    });

    if (banner) {
      banner.addEventListener('click', (e) => {
        e.stopPropagation();
        tryPlayAudio();
      });
    }

    // Automatically hide banner and clean up when audio starts
    window.soundEngine.onStateChange((isPlaying) => {
      if (isPlaying) {
        hideBanner();
        cleanupListeners();
      }
    });
  }

  // ============================================================
  // 💌 CHAPTER 6: GRAND FINALE & ONLY TWO OPTIONS (SNAPCHAT & REPLAY)
  // ============================================================
  let finaleInitialized = false;
  function onReachFinale() {
    const greetingEl = document.getElementById('letter-greeting');
    const tagsContainer = document.getElementById('nickname-tags');
    const bodyEl = document.getElementById('letter-body');

    if (greetingEl) greetingEl.textContent = CONFIG.loveLetter.greeting;

    if (tagsContainer) {
      tagsContainer.innerHTML = '';
      CONFIG.nicknames.forEach(tag => {
        const span = document.createElement('span');
        span.className = 'tag-bubble';
        span.textContent = `#${tag}`;
        tagsContainer.appendChild(span);
      });
    }

    if (bodyEl) {
      bodyEl.innerHTML = '';
      CONFIG.loveLetter.paragraphs.forEach(para => {
        const p = document.createElement('p');
        p.textContent = para;
        bodyEl.appendChild(p);
      });
    }

    if (!finaleInitialized) {
      finaleInitialized = true;

      // OPTION 1: "Talk to Me" -> Redirect to Snapchat App
      const snapBtn = document.getElementById('btn-talk-snapchat');
      if (snapBtn) {
        snapBtn.addEventListener('click', () => {
          triggerHaptic('celebrate');
          if (window.soundEngine) window.soundEngine.playCheer();
          if (window.particleEngine) {
            const rect = snapBtn.getBoundingClientRect();
            window.particleEngine.burstConfetti(rect.left + rect.width / 2, rect.top, 50);
            window.particleEngine.triggerFlowerShower(30);
          }

          const snapConfig = CONFIG.snapchat || {};
          const appUrl = snapConfig.appUrl || "snapchat://";
          const webUrl = snapConfig.webUrl || "https://www.snapchat.com";

          // Launch native Snapchat app
          const launchTime = Date.now();
          window.location.href = appUrl;

          // Fallback to web if app is not installed or on desktop
          setTimeout(() => {
            if (Date.now() - launchTime < 2500) {
              window.open(webUrl, "_blank");
            }
          }, 1400);
        });
      }

      // OPTION 2: "Restart From The Beginning" -> Relive from Chapter 1
      const replayBtn = document.getElementById('btn-replay');
      if (replayBtn) {
        replayBtn.addEventListener('click', () => {
          triggerHaptic('light');
          if (window.soundEngine) window.soundEngine.playPop();
          if (window.particleEngine) {
            window.particleEngine.burstConfetti(window.innerWidth / 2, window.innerHeight * 0.45, 35);
          }
          goToChapter(1);
        });
      }
    }
  }

  // Initialize auto audio & all chapters
  setupAutoMusicPlayback();
  initChapter1();
  initChapter2();
  initLoveCapsuleGachapon();
  initChapter5();

  // Support URL param ?ch=N for direct preview / testing
  try {
    const urlParams = new URLSearchParams(window.location.search);
    const initialCh = parseInt(urlParams.get('ch'), 10);
    if (initialCh && initialCh >= 1 && initialCh <= totalChapters) {
      goToChapter(initialCh);
    }
    if (urlParams.get('jukebox') === '1' && jukeboxModal) {
      renderJukeboxPlaylist();
      jukeboxModal.classList.add('show');
    }
    if (urlParams.get('card') === '1') {
      const modal = document.getElementById('capsule-reveal-modal');
      if (modal) modal.classList.add('show');
    }
  } catch (e) {
    console.warn("Could not parse query params:", e);
  }
});
