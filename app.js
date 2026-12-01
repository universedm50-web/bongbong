(() => {
  'use strict';

  // =========================================================================
  // 1. KHO NỘI DUNG & LỜI CHÚC TỰ ĐỘNG (AUTO-CAPTION ENGINE)
  // =========================================================================
  const CAPTION_GROUPS = [
    {
      min: 0,
      max: 0.15,
      captions: [
        'Chào thế giới! Ngày bé Bông chính thức đến bên gia đình mình.',
        'Bàn tay nhỏ xíu, tiếng khóc đầu tiên và niềm hạnh phúc vỡ òa.',
        'Từ giây phút ấy, thế giới của cả nhà bỗng dưng bé lại vừa bằng một cái ôm.',
      ],
    },
    {
      min: 0.15,
      max: 0.35,
      captions: [
        'Mừng Bông tròn đầy tháng — thiên thần nhỏ ngủ say như chú mèo con.',
        'Mỗi ngày lớn khôn là một điều kỳ diệu bé mang đến cho cả nhà.',
        'Đôi mắt tròn xoe ngập tràn tò mò ngắm nhìn thế giới rộng lớn.',
      ],
    },
    {
      min: 0.35,
      max: 0.65,
      captions: [
        'Cột mốc đầu đời: Lần đầu biết lẫy, biết lật với nụ cười rạng rỡ.',
        'Chiếc răng sữa đầu tiên nhú lên cùng bao tiếng cười giòn tan.',
        'Hành trình ăn dặm đầy màu sắc — lem luốc một chút nhưng mà vui!',
        'Ngồi vững vàng rồi này! Chỉ cần Bông cười là cả nhà tan chảy.',
      ],
    },
    {
      min: 0.65,
      max: 0.85,
      captions: [
        'Những bước chân chập chững đầu tiên khám phá thế giới.',
        'Mỗi khoảnh khắc bên Bông đều là thước phim đẹp nhất của thanh xuân.',
        'Cảm ơn Bông vì đã luôn khỏe mạnh, ngoan ngoãn và đáng yêu như thế.',
      ],
    },
    {
      min: 0.85,
      max: 1.0001,
      captions: [
        'Chúc mừng sinh nhật đầu tiên của bé Bông yêu dấu!',
        '12 tháng • 52 tuần • 365 ngày ngập tràn tiếng cười và yêu thương.',
        'Chúc Bông tuổi mới hay ăn chóng lớn, bình an và luôn rạng rỡ như ánh mặt trời!',
      ],
    },
  ];

  function assignCaptionsSequentially(totalCount) {
    if (totalCount <= 0) return [];
    return new Array(totalCount).fill('Chúc mừng sinh nhật Bông tròn 1 tuổi');
  }

  // =========================================================================
  // 2. DOM ELEMENTS & APP STATE
  // =========================================================================
  const setupScreen = document.getElementById('setup-screen');
  const curtainScreen = document.getElementById('curtain-screen');
  const cinemaScreen = document.getElementById('cinema-screen');

  const photoInput = document.getElementById('photo-input');
  const audioInput = document.getElementById('audio-input');
  const photoDropzone = document.getElementById('photo-dropzone');
  const audioDropzone = document.getElementById('audio-dropzone');
  const btnSelectPhotos = document.getElementById('btn-select-photos');
  const btnSelectAudio = document.getElementById('btn-select-audio');
  const btnClearPhotos = document.getElementById('btn-clear-photos');
  const btnClearAudio = document.getElementById('btn-clear-audio');
  const photoStatus = document.getElementById('photo-status');
  const audioStatus = document.getElementById('audio-status');
  const thumbStrip = document.getElementById('thumb-strip');
  const audioList = document.getElementById('audio-list');
  const btnDemo = document.getElementById('btn-demo');
  const btnToCurtain = document.getElementById('btn-to-curtain');

  const curtainCanvas = document.getElementById('curtain-canvas');
  const curtainMeta = document.getElementById('curtain-meta');
  const btnStartShow = document.getElementById('btn-start-show');
  const btnBackSetup = document.getElementById('btn-back-setup');

  const cinemaCanvas = document.getElementById('cinema-canvas');
  const backdropA = document.getElementById('backdrop-a');
  const backdropB = document.getElementById('backdrop-b');
  const slotA = document.getElementById('slot-a');
  const slotB = document.getElementById('slot-b');
  const lightBloom = document.getElementById('light-bloom');
  const captionText = document.getElementById('caption-text');
  const slideCounter = document.getElementById('slide-counter');

  const btnPlayPause = document.getElementById('btn-play-pause');
  const btnMute = document.getElementById('btn-mute');
  const volumeSlider = document.getElementById('volume-slider');
  const btnFullscreen = document.getElementById('btn-fullscreen');
  const btnExitCinema = document.getElementById('btn-exit-cinema');
  const audioUnlockHint = document.getElementById('audio-unlock-hint');

  const SLIDE_DURATION_MS = 5500;
  const TRANSITIONS = [
    'tx-cross-dissolve',
    'tx-parallax-3d',
    'tx-polaroid',
    'tx-zoom-through',
    'tx-soft-morph',
  ];

  const appState = {
    photos: [], // { url, caption, isDemo }
    audioFiles: [], // { name, url }
    isDemoAudio: true,
    currentSlideIndex: 0,
    activeSlot: 'a',
    activeBackdrop: 'a',
    lastTransition: '',
    isPlaying: false,
    isPaused: false,
    slideTimer: null,
    slideRemainingMs: SLIDE_DURATION_MS,
    slideStartedAt: 0,
    idleTimer: null,
    currentAnimations: [],
    volume: 0.75,
    isMuted: false,
  };

  // =========================================================================
  // 3. STATE NAVIGATION
  // =========================================================================
  function showScreen(target) {
    [setupScreen, curtainScreen, cinemaScreen].forEach((el) => {
      el.classList.toggle('active', el === target);
    });
  }

  // =========================================================================
  // 4. DEMO SAMPLE GENERATOR (8 ẢNH MẪU NGANG & DỌC + PIANO WEB AUDIO)
  // =========================================================================
  const DEMO_SCENES = [
    {
      w: 1280,
      h: 800,
      bg1: '#FFF5F7',
      bg2: '#F7E7CE',
      accent: '#E8A5B2',
      emoji: '👶',
      title: 'Ngày Đầu Tiên',
      sub: 'Chào thế giới • Bé Bông',
    },
    {
      w: 800,
      h: 1060,
      bg1: '#FDF4E7',
      bg2: '#FADADD',
      accent: '#D8A47F',
      emoji: '🌙',
      title: 'Tròn Đầy Tháng',
      sub: 'Giấc ngủ thiên thần',
    },
    {
      w: 1280,
      h: 800,
      bg1: '#FFF0F3',
      bg2: '#FCE8D5',
      accent: '#E5989B',
      emoji: '👀',
      title: 'Đôi Mắt Tròn Xoe',
      sub: 'Ngắm nhìn thế giới',
    },
    {
      w: 800,
      h: 1060,
      bg1: '#FAF0CA',
      bg2: '#FADADD',
      accent: '#C99E67',
      emoji: '🦷',
      title: 'Răng Sữa Đầu Tiên',
      sub: 'Nụ cười giòn tan',
    },
    {
      w: 1280,
      h: 800,
      bg1: '#FDE8E9',
      bg2: '#FFF6E6',
      accent: '#E29578',
      emoji: '🥣',
      title: 'Ăn Dặm Vui Vẻ',
      sub: 'Sắc màu tuổi thơ',
    },
    {
      w: 1280,
      h: 800,
      bg1: '#FFFDF9',
      bg2: '#F7D6E0',
      accent: '#D49A89',
      emoji: '🧸',
      title: 'Ngồi Vững Vàng',
      sub: 'Cả nhà tan chảy',
    },
    {
      w: 800,
      h: 1060,
      bg1: '#F8EDEB',
      bg2: '#FCD5CE',
      accent: '#B5838D',
      emoji: '👣',
      title: 'Bước Chân Đầu Đời',
      sub: 'Chập chững khám phá',
    },
    {
      w: 1280,
      h: 800,
      bg1: '#FFF3E2',
      bg2: '#FADADD',
      accent: '#C98A4B',
      emoji: '🎂',
      title: 'Thôi Nôi 1 Tuổi',
      sub: 'Happy 1st Birthday • Bé Bông',
    },
  ];

  function createSamplePhotoUrl(scene, index) {
    const canvas = document.createElement('canvas');
    canvas.width = scene.w;
    canvas.height = scene.h;
    const ctx = canvas.getContext('2d');

    // Warm gradient background
    const grad = ctx.createLinearGradient(0, 0, scene.w, scene.h);
    grad.addColorStop(0, scene.bg1);
    grad.addColorStop(1, scene.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, scene.w, scene.h);

    // Soft decorative bokeh circles
    const seedColors = [
      'rgba(255, 253, 249, 0.55)',
      'rgba(247, 231, 206, 0.45)',
      'rgba(250, 218, 221, 0.45)',
    ];
    for (let i = 0; i < 18; i++) {
      const rx = ((i * 197 + index * 73) % 100) / 100 * scene.w;
      const ry = ((i * 263 + index * 41) % 100) / 100 * scene.h;
      const rr = 30 + ((i * 53) % 90);
      ctx.beginPath();
      ctx.arc(rx, ry, rr, 0, Math.PI * 2);
      ctx.fillStyle = seedColors[i % seedColors.length];
      ctx.fill();
    }

    // Inner champagne frame
    const pad = Math.min(scene.w, scene.h) * 0.07;
    ctx.strokeStyle = 'rgba(201, 158, 103, 0.45)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(pad, pad, scene.w - pad * 2, scene.h - pad * 2, 28);
    ctx.stroke();

    // Central medallion
    const cx = scene.w / 2;
    const cy = scene.h * 0.43;
    const medR = Math.min(scene.w, scene.h) * 0.16;

    ctx.beginPath();
    ctx.arc(cx, cy, medR + 14, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 253, 249, 0.72)';
    ctx.fill();
    ctx.strokeStyle = scene.accent;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Emoji illustration
    ctx.font = `${Math.round(medR * 0.95)}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(scene.emoji, cx, cy + 4);

    // Title
    ctx.fillStyle = '#4A3525';
    ctx.font = `700 ${Math.round(Math.min(scene.w, scene.h) * 0.068)}px "Dancing Script", Georgia, serif`;
    ctx.fillText(scene.title, cx, cy + medR + Math.min(scene.w, scene.h) * 0.10);

    // Subtitle
    ctx.fillStyle = '#755843';
    ctx.font = `500 ${Math.round(Math.min(scene.w, scene.h) * 0.03)}px "Be Vietnam Pro", sans-serif`;
    ctx.fillText(scene.sub, cx, cy + medR + Math.min(scene.w, scene.h) * 0.165);

    return canvas.toDataURL('image/jpeg', 0.92);
  }

  function loadDemoData() {
    revokePhotoUrls();
    const captions = assignCaptionsSequentially(DEMO_SCENES.length);
    appState.photos = DEMO_SCENES.map((scene, idx) => ({
      url: createSamplePhotoUrl(scene, idx),
      caption: captions[idx],
      isDemo: true,
    }));

    if (appState.audioFiles.length === 0) {
      appState.isDemoAudio = true;
    }

    renderSetupPreviews();
    updateCurtainMeta();
    showScreen(curtainScreen);
  }

  // =========================================================================
  // 5. FILE UPLOAD HANDLERS & INDEXEDDB PERSISTENCE
  // =========================================================================
  const MediaStore = {
    dbName: 'BeBongBirthdayDB',
    storeName: 'media',
    open() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('No IndexedDB'));
        const req = indexedDB.open(this.dbName, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(this.storeName)) {
            db.createObjectStore(this.storeName);
          }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    },
    async save(key, value) {
      try {
        const db = await this.open();
        return new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readwrite');
          tx.objectStore(this.storeName).put(value, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch {}
    },
    async load(key) {
      try {
        const db = await this.open();
        return new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readonly');
          const req = tx.objectStore(this.storeName).get(key);
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        });
      } catch {
        return null;
      }
    },
    async remove(key) {
      try {
        const db = await this.open();
        return new Promise((resolve) => {
          const tx = db.transaction(this.storeName, 'readwrite');
          tx.objectStore(this.storeName).delete(key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        });
      } catch {}
    },
  };
  function revokePhotoUrls() {
    appState.photos.forEach((p) => {
      if (!p.isDemo && p.url.startsWith('blob:')) {
        URL.revokeObjectURL(p.url);
      }
    });
  }

  function revokeAudioUrls() {
    appState.audioFiles.forEach((a) => {
      if (a.url.startsWith('blob:')) {
        URL.revokeObjectURL(a.url);
      }
    });
  }

  function handlePhotoFiles(fileList) {
    const validFiles = Array.from(fileList).filter((f) =>
      /\.(jpe?g|png|webp)$/i.test(f.name) ||
      ['image/jpeg', 'image/png', 'image/webp'].includes(f.type)
    );
    if (validFiles.length === 0) return;

    revokePhotoUrls();
    const captions = assignCaptionsSequentially(validFiles.length);
    appState.photos = validFiles.map((file, idx) => ({
      url: URL.createObjectURL(file),
      caption: captions[idx],
      isDemo: false,
    }));

    MediaStore.save('photos', validFiles);
    renderSetupPreviews();
  }

  function handleAudioFiles(fileList) {
    const validFiles = Array.from(fileList).filter((f) =>
      /\.(mp3|wav)$/i.test(f.name) ||
      ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav'].includes(f.type)
    );
    if (validFiles.length === 0) return;

    revokeAudioUrls();
    appState.audioFiles = validFiles.map((file) => ({
      name: file.name,
      url: URL.createObjectURL(file),
    }));
    appState.isDemoAudio = false;

    MediaStore.save('audio', validFiles);
    renderSetupPreviews();
  }

  function renderSetupPreviews() {
    // Photos
    thumbStrip.innerHTML = '';
    if (appState.photos.length > 0) {
      photoStatus.textContent = `Đã sẵn sàng ${appState.photos.length} ảnh kỷ niệm`;
      btnToCurtain.disabled = false;
      btnClearPhotos.hidden = false;
      appState.photos.slice(0, 18).forEach((p) => {
        const img = document.createElement('img');
        img.src = p.url;
        img.alt = 'Ảnh xem trước';
        thumbStrip.appendChild(img);
      });
    } else {
      photoStatus.textContent = 'Chưa có ảnh nào được chọn';
      btnToCurtain.disabled = true;
      btnClearPhotos.hidden = true;
    }

    // Audio
    audioList.innerHTML = '';
    if (appState.audioFiles.length > 0) {
      audioStatus.textContent = `Đã chọn ${appState.audioFiles.length} bài nhạc nền (lặp vô tận)`;
      btnClearAudio.hidden = false;
      appState.audioFiles.forEach((a, i) => {
        const li = document.createElement('li');
        li.textContent = `🎵 ${i + 1}. ${a.name}`;
        audioList.appendChild(li);
      });
    } else {
      audioStatus.textContent = 'Mặc định: Giai điệu Piano nhẹ (Web Audio API)';
      btnClearAudio.hidden = true;
    }
  }

  function updateCurtainMeta() {
    const photoCount = appState.photos.length;
    const audioText =
      !appState.isDemoAudio && appState.audioFiles.length > 0
        ? `${appState.audioFiles.length} bản nhạc nền`
        : 'Giai điệu Piano nhẹ';
    curtainMeta.innerHTML = `<span>${photoCount} khoảnh khắc</span> • <span>${audioText}</span>`;
  }

  function bindDropzone(zone, onFiles) {
    ['dragenter', 'dragover'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evt) => {
      zone.addEventListener(evt, (e) => {
        e.preventDefault();
        zone.classList.remove('drag-over');
      });
    });
    zone.addEventListener('drop', (e) => {
      if (e.dataTransfer?.files?.length) {
        onFiles(e.dataTransfer.files);
      }
    });
  }

  function clearAllPhotos() {
    revokePhotoUrls();
    appState.photos = [];
    photoInput.value = '';
    MediaStore.remove('photos');
    renderSetupPreviews();
  }

  function clearAllAudio() {
    revokeAudioUrls();
    appState.audioFiles = [];
    appState.isDemoAudio = true;
    audioInput.value = '';
    MediaStore.remove('audio');
    renderSetupPreviews();
  }

  btnSelectPhotos.addEventListener('click', () => photoInput.click());
  btnSelectAudio.addEventListener('click', () => audioInput.click());
  btnClearPhotos.addEventListener('click', clearAllPhotos);
  btnClearAudio.addEventListener('click', clearAllAudio);
  photoInput.addEventListener('change', (e) => handlePhotoFiles(e.target.files));
  audioInput.addEventListener('change', (e) => handleAudioFiles(e.target.files));
  bindDropzone(photoDropzone, handlePhotoFiles);
  bindDropzone(audioDropzone, handleAudioFiles);

  btnDemo.addEventListener('click', loadDemoData);
  btnToCurtain.addEventListener('click', () => {
    if (appState.photos.length === 0) return;
    updateCurtainMeta();
    showScreen(curtainScreen);
  });
  btnBackSetup.addEventListener('click', () => showScreen(setupScreen));

  // =========================================================================
  // 6. AUDIO ENGINE (MP3/WAV GAPLESS INFINITE LOOP + CROSSFADE 2S + PIANO)
  // =========================================================================
  class AudioEngine {
    constructor() {
      const primaryEl = document.getElementById('primary-audio');
      this.players = [primaryEl || new Audio(), new Audio()];
      this.players.forEach((p, idx) => {
        p.preload = 'auto';
        p.addEventListener('ended', () => this.handleTrackEnded(idx));
        p.addEventListener('error', () => this.handleTrackError(idx));
      });
      this.files = [];
      this.activeIdx = 0;
      this.trackIdx = 0;
      this.isCrossfading = false;
      this.isPaused = false;
      this.monitorTimer = null;
      this.fadeTimer = null;
      this.crossfadeDuration = 2000; // 2 giây crossfade
      this.masterVolume = 0.75;
      this.muted = false;
      this.mode = 'none'; // 'files' | 'piano'

      // Web Audio Piano state
      this.audioCtx = null;
      this.pianoMasterGain = null;
      this.pianoTimer = null;
      this.pianoStep = 0;
    }

    getEffectiveVolume() {
      return this.muted ? 0 : this.masterVolume;
    }

    setVolume(val) {
      this.masterVolume = Math.max(0, Math.min(1, val));
      const eff = this.getEffectiveVolume();
      if (this.mode === 'files' && !this.isCrossfading) {
        this.players[this.activeIdx].volume = eff;
      }
      if (this.pianoMasterGain && this.audioCtx) {
        this.pianoMasterGain.gain.setTargetAtTime(
          eff * 0.45,
          this.audioCtx.currentTime,
          0.08
        );
      }
    }

    setMuted(muted) {
      this.muted = muted;
      this.setVolume(this.masterVolume);
    }

    start(files, useDemoPiano) {
      this.isPaused = false;
      if (!useDemoPiano && files.length > 0) {
        const primary = this.players[0];
        const firstAbsUrl = new URL(files[0].url, window.location.href).href;
        const alreadyPlayingFirst =
          primary.src === firstAbsUrl && !primary.paused && primary.currentTime > 0;

        if (!alreadyPlayingFirst) {
          this.stop();
        }

        this.mode = 'files';
        this.files = files;
        this.trackIdx = 0;
        this.activeIdx = 0;

        if (alreadyPlayingFirst) {
          primary.volume = this.getEffectiveVolume();
          if (audioUnlockHint) audioUnlockHint.hidden = true;
        } else {
          // Phát bài đầu tiên trên player 0
          this.playTrackOnPlayer(primary, this.files[0].url, this.getEffectiveVolume(), true);
        }

        // Nạp sẵn bài kế tiếp trên player 1 để chuyển bài không bị trễ
        this.preloadNextTrack();
        this.startMonitorLoop();
      } else {
        this.stop();
        this.mode = 'piano';
        this.startPiano();
      }
    }

    preloadNextTrack() {
      if (this.mode !== 'files' || this.files.length === 0) return;
      const standby = this.players[1 - this.activeIdx];
      const nextTrackIdx = (this.trackIdx + 1) % this.files.length;
      const nextAbsUrl = new URL(this.files[nextTrackIdx].url, window.location.href).href;
      if (standby.src !== nextAbsUrl) {
        standby.src = this.files[nextTrackIdx].url;
        standby.load();
      }
    }

    playTrackOnPlayer(player, url, volume, keepIfSameSrc = false) {
      const absUrl = new URL(url, window.location.href).href;
      if (player.src !== absUrl) {
        player.src = url;
        player.currentTime = 0;
      } else if (!keepIfSameSrc) {
        player.currentTime = 0;
      }
      player.volume = Math.max(0, Math.min(1, volume));
      const playPromise = player.play();
      if (playPromise && typeof playPromise.then === 'function') {
        playPromise
          .then(() => {
            if (audioUnlockHint) audioUnlockHint.hidden = true;
          })
          .catch(() => {
            this.waitForUserUnlock();
          });
      }
    }

    waitForUserUnlock() {
      if (this._unlockBound) return;
      this._unlockBound = true;
      if (audioUnlockHint) audioUnlockHint.hidden = false;

      const unlock = () => {
        this._unlockBound = false;
        window.removeEventListener('pointerdown', unlock, true);
        window.removeEventListener('keydown', unlock, true);
        window.removeEventListener('touchstart', unlock, true);
        if (audioUnlockHint) audioUnlockHint.hidden = true;
        if (this.mode === 'files' && !this.isPaused) {
          this.players[this.activeIdx].play().catch(() => {});
        } else if (this.mode === 'piano' && this.audioCtx) {
          this.audioCtx.resume().catch(() => {});
        }
      };

      window.addEventListener('pointerdown', unlock, true);
      window.addEventListener('keydown', unlock, true);
      window.addEventListener('touchstart', unlock, true);
    }

    startMonitorLoop() {
      clearInterval(this.monitorTimer);
      this.monitorTimer = setInterval(() => {
        if (this.mode !== 'files' || this.isPaused || this.isCrossfading) return;
        const current = this.players[this.activeIdx];
        if (current.ended) {
          this.switchImmediatelyToNext();
          return;
        }
        if (
          !current.paused &&
          Number.isFinite(current.duration) &&
          current.duration > 0
        ) {
          const remaining = current.duration - current.currentTime;
          const fadeSec = current.duration > 4 ? 2.05 : Math.min(0.6, current.duration * 0.25);
          if (remaining <= fadeSec) {
            this.triggerCrossfade(Math.max(400, Math.min(this.crossfadeDuration, remaining * 1000)));
          }
        }
      }, 100);
    }

    handleTrackEnded(playerIdx) {
      if (this.mode !== 'files' || this.isPaused) return;
      if (playerIdx === this.activeIdx && !this.isCrossfading) {
        this.switchImmediatelyToNext();
      }
    }

    handleTrackError(playerIdx) {
      if (this.mode !== 'files' || this.files.length <= 1) return;
      if (playerIdx === this.activeIdx) {
        this.switchImmediatelyToNext();
      }
    }

    switchImmediatelyToNext() {
      if (this.mode !== 'files' || this.files.length === 0) return;
      clearInterval(this.fadeTimer);
      this.fadeTimer = null;
      this.isCrossfading = false;

      const outPlayer = this.players[this.activeIdx];
      outPlayer.pause();
      outPlayer.currentTime = 0;

      this.activeIdx = 1 - this.activeIdx;
      this.trackIdx = (this.trackIdx + 1) % this.files.length;
      const inPlayer = this.players[this.activeIdx];
      this.playTrackOnPlayer(inPlayer, this.files[this.trackIdx].url, this.getEffectiveVolume());
      this.preloadNextTrack();
    }

    triggerCrossfade(durationMs = this.crossfadeDuration) {
      if (this.isCrossfading || this.mode !== 'files' || this.files.length === 0) return;
      this.isCrossfading = true;
      const outIdx = this.activeIdx;
      const inIdx = 1 - outIdx;
      const outPlayer = this.players[outIdx];
      const inPlayer = this.players[inIdx];

      this.trackIdx = (this.trackIdx + 1) % this.files.length;
      this.playTrackOnPlayer(inPlayer, this.files[this.trackIdx].url, 0);

      const startTime = performance.now();
      clearInterval(this.fadeTimer);
      this.fadeTimer = setInterval(() => {
        if (this.mode !== 'files') {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
          return;
        }
        if (this.isPaused) return;

        const t = Math.min(1, (performance.now() - startTime) / durationMs);
        const eff = this.getEffectiveVolume();
        outPlayer.volume = Math.max(0, eff * (1 - t));
        inPlayer.volume = Math.min(1, eff * t);

        if (t >= 1) {
          clearInterval(this.fadeTimer);
          this.fadeTimer = null;
          outPlayer.pause();
          outPlayer.currentTime = 0;
          this.activeIdx = inIdx;
          this.isCrossfading = false;
          this.preloadNextTrack();
        }
      }, 30);
    }

    // Web Audio API: Giai điệu Piano nhẹ nhàng (Lullaby Waltz in C Major)
    startPiano() {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) {
        this.audioCtx = new AudioCtx();
      }
      if (this.audioCtx.state === 'suspended') {
        this.audioCtx.resume();
      }

      this.pianoMasterGain = this.audioCtx.createGain();
      this.pianoMasterGain.gain.value = this.getEffectiveVolume() * 0.45;

      // Warm low-pass filter for soft felt-piano tone
      const filter = this.audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 1800;
      filter.Q.value = 0.7;

      // Gentle delay echo
      const delay = this.audioCtx.createDelay();
      delay.delayTime.value = 0.36;
      const feedback = this.audioCtx.createGain();
      feedback.gain.value = 0.24;

      filter.connect(this.pianoMasterGain);
      filter.connect(delay);
      delay.connect(feedback);
      feedback.connect(delay);
      delay.connect(this.pianoMasterGain);
      this.pianoMasterGain.connect(this.audioCtx.destination);
      this.pianoFilter = filter;

      // Warm birthday/lullaby arpeggio & melody (Hz)
      const melody = [
        [261.63, 392.0], // C4 + G4
        [329.63],        // E4
        [523.25],        // C5
        [493.88],        // B4
        [440.0],         // A4
        [392.0],         // G4
        [174.61, 349.23],// F3 + F4
        [440.0],         // A4
        [523.25],        // C5
        [440.0],         // A4
        [392.0],         // G4
        [329.63],        // E4
        [196.0, 392.0],  // G3 + G4
        [493.88],        // B4
        [587.33],        // D5
        [523.25],        // C5
        [493.88],        // B4
        [440.0],         // A4
        [261.63, 392.0], // C4 + G4
        [329.63],        // E4
        [523.25],        // C5
        [659.25],        // E5
        [587.33],        // D5
        [523.25],        // C5
      ];

      this.pianoStep = 0;
      const playStep = () => {
        if (this.mode !== 'piano') return;
        const notes = melody[this.pianoStep % melody.length];
        notes.forEach((freq, idx) => {
          this.triggerPianoNote(freq, idx === 0 && notes.length > 1 ? 0.22 : 0.34, 2.2);
        });
        this.pianoStep++;
      };

      playStep();
      this.pianoTimer = setInterval(playStep, 680);
    }

    triggerPianoNote(freq, gainAmount, duration) {
      if (!this.audioCtx || !this.pianoFilter) return;
      const now = this.audioCtx.currentTime;
      const osc = this.audioCtx.createOscillator();
      const oscHarm = this.audioCtx.createOscillator();
      const env = this.audioCtx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      oscHarm.type = 'sine';
      oscHarm.frequency.setValueAtTime(freq * 2, now);

      const harmGain = this.audioCtx.createGain();
      harmGain.gain.value = 0.16;

      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gainAmount, now + 0.035);
      env.gain.exponentialRampToValueAtTime(0.0008, now + duration);

      osc.connect(env);
      oscHarm.connect(harmGain);
      harmGain.connect(env);
      env.connect(this.pianoFilter);

      osc.start(now);
      oscHarm.start(now);
      osc.stop(now + duration + 0.05);
      oscHarm.stop(now + duration + 0.05);
    }

    pause() {
      this.isPaused = true;
      if (this.mode === 'files') {
        this.players.forEach((p) => p.pause());
      } else if (this.mode === 'piano' && this.audioCtx) {
        this.audioCtx.suspend();
      }
    }

    resume() {
      this.isPaused = false;
      if (this.mode === 'files') {
        if (this.isCrossfading) {
          this.players.forEach((p) => {
            if (p.src) p.play().catch(() => {});
          });
        } else {
          this.players[this.activeIdx].play().catch(() => {});
        }
      } else if (this.mode === 'piano' && this.audioCtx) {
        this.audioCtx.resume();
      }
    }

    stop() {
      this.mode = 'none';
      this.isCrossfading = false;
      this.isPaused = false;
      if (this.monitorTimer) {
        clearInterval(this.monitorTimer);
        this.monitorTimer = null;
      }
      if (this.fadeTimer) {
        clearInterval(this.fadeTimer);
        this.fadeTimer = null;
      }
      this.players.forEach((p) => {
        p.pause();
        p.currentTime = 0;
      });
      if (this.pianoTimer) {
        clearInterval(this.pianoTimer);
        this.pianoTimer = null;
      }
    }
  }

  const audioEngine = new AudioEngine();

  // =========================================================================
  // 7. LỚP 2: HTML5 CANVAS 60FPS (BOKEH, BÓNG BAY 3D CHI TIẾT, SPARKLE, CONFETTI)
  // =========================================================================
  const BALLOON_PALETTES = [
    // Hồng pastel ngọc trai
    { light: '#FFF5F7', mid: '#FADADD', dark: '#D98B9B', rim: '#FFE8EC', knot: '#D98B9B', string: 'rgba(247, 231, 206, 0.72)' },
    // Vàng champagne ánh kim
    { light: '#FFFDF5', mid: '#F7E7CE', dark: '#C8A26A', rim: '#FFF6E0', knot: '#C8A26A', string: 'rgba(255, 253, 249, 0.68)' },
    // Kem ngọc trai sữa
    { light: '#FFFFFF', mid: '#FFF6EA', dark: '#DEC4A5', rim: '#FFFDF9', knot: '#D6B894', string: 'rgba(247, 231, 206, 0.7)' },
    // Đào pastel ấm
    { light: '#FFF4EE', mid: '#FCD5CE', dark: '#D88C7E', rim: '#FFEBE5', knot: '#D88C7E', string: 'rgba(255, 245, 235, 0.68)' },
    // Hồng phấn rực nhẹ
    { light: '#FFF0F5', mid: '#F4BAC6', dark: '#C77286', rim: '#FFE0EA', knot: '#C77286', string: 'rgba(247, 231, 206, 0.75)' },
    // Vàng hồng (Rose Gold)
    { light: '#FFF5F0', mid: '#EFC3B8', dark: '#BA7E71', rim: '#FDE8E2', knot: '#BA7E71', string: 'rgba(247, 231, 206, 0.75)' },
  ];

  class ParticleCanvas {
    constructor(canvas, { enableConfetti = true } = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.enableConfetti = enableConfetti;
      this.bokeh = [];
      this.balloons = [];
      this.sparkles = [];
      this.confetti = [];
      this.running = false;
      this.rafId = null;
      this.resize();
      window.addEventListener('resize', () => this.resize());
    }

    resize() {
      const rect = this.canvas.parentElement?.getBoundingClientRect();
      const w = rect?.width || window.innerWidth;
      const h = rect?.height || window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.w = w;
      this.h = h;
      this.canvas.width = w * dpr;
      this.canvas.height = h * dpr;
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (this.bokeh.length === 0) this.initAmbient();
    }

    createBalloon(initialSpread = false) {
      const depth = 0.55 + Math.random() * 0.65; // Độ sâu xa-gần
      const baseRadius = (20 + Math.random() * 20) * depth;
      // Ưu tiên phân bổ đẹp mắt cả 2 bên rìa và khắp khung hình
      const x = Math.random() * this.w;
      const y = initialSpread
        ? Math.random() * (this.h + 260) - 60
        : this.h + baseRadius * 2.4 + Math.random() * 140;

      // 4 kiểu bóng: classic (latex 3D), confetti (trong suốt có kim tuyến), heart (trái tim), star (ngôi sao ánh kim)
      const roll = Math.random();
      let type = 'classic';
      if (roll > 0.84) type = 'star';
      else if (roll > 0.68) type = 'heart';
      else if (roll > 0.50) type = 'confetti';

      const palette = BALLOON_PALETTES[Math.floor(Math.random() * BALLOON_PALETTES.length)];
      const innerDots =
        type === 'confetti'
          ? Array.from({ length: 12 }, () => ({
              angle: Math.random() * Math.PI * 2,
              dist: 0.15 + Math.random() * 0.62,
              size: 1.8 + Math.random() * 2.6,
              color: ['#F7E7CE', '#FADADD', '#E5C69B', '#FFFDF9', '#F2B5C0'][
                Math.floor(Math.random() * 5)
              ],
              rot: Math.random() * Math.PI,
            }))
          : null;

      return {
        x,
        y,
        r: baseRadius,
        depth,
        type,
        palette,
        innerDots,
        vy: -(0.38 + Math.random() * 0.45) * depth,
        swayAmp: (14 + Math.random() * 22) * depth,
        swaySpeed: 0.55 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        baseX: x,
        stringLen: baseRadius * (2.2 + Math.random() * 1.1),
        hasBow: Math.random() > 0.45,
        alpha: 0.52 + depth * 0.34,
      };
    }

    initAmbient() {
      // Đốm sáng Bokeh vàng ấm lơ lửng
      this.bokeh = Array.from({ length: 24 }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        r: 12 + Math.random() * 44,
        vx: (Math.random() - 0.5) * 0.28,
        vy: -0.15 - Math.random() * 0.25,
        alpha: 0.12 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
      }));

      // Bóng bay sinh nhật 3D chi tiết (sắp xếp theo độ sâu để bóng gần nổi lên trước)
      this.balloons = Array.from({ length: 22 }, () => this.createBalloon(true)).sort(
        (a, b) => a.depth - b.depth
      );

      // Ngôi sao lấp lánh 4 cánh
      this.sparkles = Array.from({ length: 26 }, () => ({
        x: Math.random() * this.w,
        y: Math.random() * this.h,
        size: 3 + Math.random() * 5.5,
        phase: Math.random() * Math.PI * 2,
        speed: 1.2 + Math.random() * 2.0,
      }));
    }

    burstConfetti() {
      if (!this.enableConfetti) return;
      const colors = ['#FADADD', '#F7E7CE', '#FFFDF9', '#F2B5C0', '#E5C69B', '#FCD5CE'];
      const count = 42;
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        this.confetti.push({
          x: fromLeft ? this.w * (0.12 + Math.random() * 0.26) : this.w * (0.62 + Math.random() * 0.26),
          y: this.h * (0.62 + Math.random() * 0.28),
          vx: (fromLeft ? 1 : -1) * (1.2 + Math.random() * 2.8) + (Math.random() - 0.5) * 2,
          vy: -(3.2 + Math.random() * 4.4),
          gravity: 0.062,
          size: 5 + Math.random() * 7.5,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          tiltPhase: Math.random() * Math.PI * 2,
          alpha: 0.92,
          color: colors[i % colors.length],
          shape: i % 3 === 0 ? 'circle' : 'ribbon',
        });
      }
    }

    start() {
      if (this.running) return;
      this.running = true;
      const loop = (t) => {
        if (!this.running) return;
        this.draw(t * 0.001);
        this.rafId = requestAnimationFrame(loop);
      };
      this.rafId = requestAnimationFrame(loop);
    }

    stop() {
      this.running = false;
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    drawWavyString(ctx, b, sec, knotY) {
      const len = b.stringLen;
      const wave1 = Math.sin(sec * 2.2 + b.phase) * (5 * b.depth);
      const wave2 = Math.cos(sec * 1.9 + b.phase) * (7 * b.depth);
      const wave3 = Math.sin(sec * 1.6 + b.phase + 1.2) * (6 * b.depth);

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, knotY);
      ctx.bezierCurveTo(
        wave1,
        knotY + len * 0.32,
        wave2,
        knotY + len * 0.66,
        wave3,
        knotY + len
      );
      ctx.strokeStyle = b.palette.string;
      ctx.lineWidth = Math.max(1, 1.35 * b.depth);
      ctx.lineCap = 'round';
      ctx.stroke();

      // Nơ ruy-băng nhỏ xinh ở nút buộc
      if (b.hasBow) {
        const bw = 5.5 * b.depth;
        const bh = 3.2 * b.depth;
        ctx.fillStyle = '#F7E7CE';
        ctx.strokeStyle = 'rgba(200, 162, 106, 0.7)';
        ctx.lineWidth = 0.8;

        ctx.beginPath();
        ctx.ellipse(-bw * 0.85, knotY + 1, bw, bh, -0.25, 0, Math.PI * 2);
        ctx.ellipse(bw * 0.85, knotY + 1, bw, bh, 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, knotY + 1, 1.8 * b.depth, 0, Math.PI * 2);
        ctx.fillStyle = '#E5C69B';
        ctx.fill();
      }
      ctx.restore();
    }

    drawClassicBalloonBody(ctx, r, palette, isClearConfetti, innerDots, sec, phase) {
      const rx = r * 0.92;
      const ry = r * 1.14;

      // Dáng bóng bay giọt nước chuẩn (hơi thon về phía đuôi)
      ctx.beginPath();
      ctx.moveTo(0, -ry);
      ctx.bezierCurveTo(rx * 1.28, -ry, rx * 1.18, ry * 0.35, 0, ry);
      ctx.bezierCurveTo(-rx * 1.18, ry * 0.35, -rx * 1.28, -ry, 0, -ry);
      ctx.closePath();

      if (isClearConfetti) {
        // Bóng trong suốt lấp lánh
        const clearGrad = ctx.createRadialGradient(-rx * 0.32, -ry * 0.36, r * 0.08, 0, 0, ry * 1.1);
        clearGrad.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
        clearGrad.addColorStop(0.55, 'rgba(255, 250, 244, 0.16)');
        clearGrad.addColorStop(0.88, 'rgba(250, 218, 221, 0.32)');
        clearGrad.addColorStop(1, 'rgba(247, 231, 206, 0.55)');
        ctx.fillStyle = clearGrad;
        ctx.fill();

        // Hạt kim tuyến trôi bên trong bóng
        ctx.save();
        ctx.clip();
        if (innerDots) {
          for (const d of innerDots) {
            const dx = Math.cos(d.angle + sec * 0.25) * rx * d.dist;
            const dy = Math.sin(d.angle + sec * 0.2) * ry * d.dist * 0.85 + ry * 0.12;
            ctx.save();
            ctx.translate(dx, dy);
            ctx.rotate(d.rot + sec * 0.5 + phase);
            ctx.fillStyle = d.color;
            ctx.globalAlpha = 0.85;
            ctx.beginPath();
            ctx.arc(0, 0, d.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
        ctx.restore();

        ctx.strokeStyle = 'rgba(255, 253, 249, 0.58)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      } else {
        // Bóng latex ngọc trai 3D với đổ bóng khối + ánh sáng viền (rim light)
        const grad = ctx.createRadialGradient(-rx * 0.35, -ry * 0.38, r * 0.06, 0, 0, ry * 1.15);
        grad.addColorStop(0, palette.light);
        grad.addColorStop(0.38, palette.mid);
        grad.addColorStop(0.84, palette.dark);
        grad.addColorStop(1, palette.rim);
        ctx.fillStyle = grad;
        ctx.fill();

        ctx.strokeStyle = 'rgba(255, 253, 249, 0.25)';
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }

      // Vệt bóng sáng cong (Specular Highlight) chân thực góc trên-trái
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(-rx * 0.38, -ry * 0.36, rx * 0.16, ry * 0.28, 0.38, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(-rx * 0.22, -ry * 0.64, rx * 0.065, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fill();
      ctx.restore();

      // Nút buộc bóng ở đáy
      const knotY = ry + 1;
      ctx.beginPath();
      ctx.moveTo(-3.2, knotY + 4.5);
      ctx.lineTo(3.2, knotY + 4.5);
      ctx.lineTo(1.2, knotY - 1);
      ctx.lineTo(-1.2, knotY - 1);
      ctx.closePath();
      ctx.fillStyle = palette.knot;
      ctx.fill();

      return knotY + 4.5;
    }

    drawHeartBalloonBody(ctx, r, palette) {
      const s = r * 1.08;
      ctx.beginPath();
      ctx.moveTo(0, s * 0.92);
      ctx.bezierCurveTo(-s * 1.3, s * 0.15, -s * 1.25, -s * 0.95, 0, -s * 0.32);
      ctx.bezierCurveTo(s * 1.25, -s * 0.95, s * 1.3, s * 0.15, 0, s * 0.92);
      ctx.closePath();

      const grad = ctx.createRadialGradient(-s * 0.32, -s * 0.32, s * 0.08, 0, 0, s * 1.2);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.28, palette.light);
      grad.addColorStop(0.65, palette.mid);
      grad.addColorStop(1, palette.dark);
      ctx.fillStyle = grad;
      ctx.fill();

      // Viền bóng giấy kiếng (Foil seam)
      ctx.strokeStyle = 'rgba(255, 253, 249, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Ánh bóng trên 2 bầu tim
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.ellipse(-s * 0.42, -s * 0.32, s * 0.16, s * 0.24, 0.45, 0, Math.PI * 2);
      ctx.fill();

      return s * 0.94;
    }

    drawStarBalloonBody(ctx, r, palette) {
      const outer = r * 1.15;
      const inner = r * 0.54;
      const points = 5;

      ctx.beginPath();
      for (let i = 0; i < points * 2; i++) {
        const rad = i % 2 === 0 ? outer : inner;
        const ang = (i * Math.PI) / points - Math.PI / 2;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();

      // Gradient vàng champagne ánh kim
      const grad = ctx.createRadialGradient(-outer * 0.22, -outer * 0.25, outer * 0.06, 0, 0, outer);
      grad.addColorStop(0, '#FFFFFF');
      grad.addColorStop(0.35, '#FFF2CC');
      grad.addColorStop(0.72, '#E5C69B');
      grad.addColorStop(1, '#B88A4F');
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 253, 249, 0.65)';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      return outer * 0.78;
    }

    drawBalloon(ctx, b, sec) {
      const swayOffset = Math.sin(sec * b.swaySpeed + b.phase) * b.swayAmp;
      const swayVel = Math.cos(sec * b.swaySpeed + b.phase) * b.swaySpeed;
      const drawX = b.baseX + swayOffset;
      const tilt = Math.max(-0.16, Math.min(0.16, swayVel * 0.085));

      ctx.save();
      ctx.translate(drawX, b.y);
      ctx.rotate(tilt);
      ctx.globalAlpha = b.alpha;

      let knotY;
      if (b.type === 'heart') {
        knotY = this.drawHeartBalloonBody(ctx, b.r, b.palette);
      } else if (b.type === 'star') {
        knotY = this.drawStarBalloonBody(ctx, b.r, b.palette);
      } else {
        knotY = this.drawClassicBalloonBody(
          ctx,
          b.r,
          b.palette,
          b.type === 'confetti',
          b.innerDots,
          sec,
          b.phase
        );
      }

      this.drawWavyString(ctx, b, sec, knotY);
      ctx.restore();
    }

    drawSparkle(ctx, x, y, size, alpha) {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#FFF7E0';
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(0, 0, size, 0);
      ctx.quadraticCurveTo(0, 0, 0, size);
      ctx.quadraticCurveTo(0, 0, -size, 0);
      ctx.quadraticCurveTo(0, 0, 0, -size);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    draw(sec) {
      const { ctx, w, h } = this;
      ctx.clearRect(0, 0, w, h);

      // 1. Bokeh vàng ấm
      for (const b of this.bokeh) {
        b.x += b.vx;
        b.y += b.vy;
        if (b.y < -b.r * 2) b.y = h + b.r * 2;
        if (b.x < -b.r * 2) b.x = w + b.r * 2;
        if (b.x > w + b.r * 2) b.x = -b.r * 2;

        const pulse = 0.75 + 0.25 * Math.sin(sec * 1.4 + b.phase);
        const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        grad.addColorStop(0, `rgba(255, 236, 190, ${b.alpha * pulse})`);
        grad.addColorStop(0.55, `rgba(247, 231, 206, ${b.alpha * 0.45 * pulse})`);
        grad.addColorStop(1, 'rgba(247, 231, 206, 0)');

        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = grad;
        ctx.fill();
      }

      // 2. Ngôi sao lấp lánh 4 cánh
      for (const s of this.sparkles) {
        const twinkle = Math.max(0, Math.sin(sec * s.speed + s.phase));
        if (twinkle > 0.08) {
          this.drawSparkle(ctx, s.x, s.y, s.size * (0.55 + twinkle * 0.6), twinkle * 0.65);
        }
      }

      // 3. Bóng bay sinh nhật 3D chi tiết bay chậm từ dưới lên
      for (let i = 0; i < this.balloons.length; i++) {
        const b = this.balloons[i];
        b.y += b.vy;
        if (b.y < -(b.r * 2 + b.stringLen + 40)) {
          this.balloons[i] = this.createBalloon(false);
          continue;
        }
        this.drawBalloon(ctx, b, sec);
      }

      // 4. Soft Confetti (xoay 3D lật cánh)
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.vy += c.gravity;
        c.vx *= 0.99;
        c.x += c.vx;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tiltPhase += 0.12;
        c.alpha -= 0.0052;

        if (c.alpha <= 0 || c.y > h + 40) {
          this.confetti.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.cos(c.tiltPhase));
        ctx.globalAlpha = Math.max(0, c.alpha);
        ctx.fillStyle = c.color;
        if (c.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, c.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-c.size / 2, -c.size * 0.34, c.size, c.size * 0.68);
        }
        ctx.restore();
      }
    }
  }

  const curtainParticles = new ParticleCanvas(curtainCanvas, { enableConfetti: false });
  const cinemaParticles = new ParticleCanvas(cinemaCanvas, { enableConfetti: true });
  curtainParticles.start();

  // =========================================================================
  // 8. CINEMA SLIDESHOW ENGINE (4 LỚP + KEN BURNS + 5 HIỆU ỨNG CHUYỂN CẢNH)
  // =========================================================================
  function pickRandomTransition() {
    const candidates = TRANSITIONS.filter((t) => t !== appState.lastTransition);
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    appState.lastTransition = chosen;
    return chosen;
  }

  function clearSlotClasses(slot) {
    slot.classList.remove('is-current', 'is-leaving');
    TRANSITIONS.forEach((tx) => {
      slot.classList.remove(`${tx}-enter`, `${tx}-leave`);
    });
  }

  function animateKenBurnsAndBackdrop(imgEl, backdropEl) {
    // Cancel previous if any on these elements
    const zoomIn = Math.random() > 0.45;
    const sFrom = zoomIn ? 1.0 : 1.12;
    const sTo = zoomIn ? 1.12 : 1.0;

    // Hướng lia nhẹ của ảnh chính
    const panX = (Math.random() - 0.5) * 4.5; // %
    const panY = (Math.random() - 0.5) * 3.5; // %

    const imgAnim = imgEl.animate(
      [
        { transform: `translate3d(${-panX}%, ${-panY}%, 0) scale(${sFrom})` },
        { transform: `translate3d(${panX}%, ${panY}%, 0) scale(${sTo})` },
      ],
      {
        duration: SLIDE_DURATION_MS + 1200,
        easing: 'linear',
        fill: 'forwards',
      }
    );

    // Lớp 1 (Backdrop) trôi ngược chiều ảnh chính
    const bgAnim = backdropEl.animate(
      [
        { transform: `translate3d(${panX * 1.4}%, ${panY * 1.4}%, 0) scale(1.06)` },
        { transform: `translate3d(${-panX * 1.4}%, ${-panY * 1.4}%, 0) scale(1.0)` },
      ],
      {
        duration: SLIDE_DURATION_MS + 1200,
        easing: 'linear',
        fill: 'forwards',
      }
    );

    appState.currentAnimations.push(imgAnim, bgAnim);
    if (appState.currentAnimations.length > 8) {
      appState.currentAnimations.splice(0, appState.currentAnimations.length - 8);
    }
  }

  function updateCaption(text) {
    captionText.classList.add('updating');
    setTimeout(() => {
      captionText.textContent = text;
      captionText.classList.remove('updating');
    }, 260);
  }

  function renderSlide(index, isFirst = false) {
    const photo = appState.photos[index];
    if (!photo) return;

    const incomingSlotId = appState.activeSlot;
    const outgoingSlotId = incomingSlotId === 'a' ? 'b' : 'a';
    const incomingSlot = incomingSlotId === 'a' ? slotA : slotB;
    const outgoingSlot = outgoingSlotId === 'a' ? slotA : slotB;

    const incomingBd = appState.activeBackdrop === 'a' ? backdropA : backdropB;
    const outgoingBd = appState.activeBackdrop === 'a' ? backdropB : backdropA;

    // Set image & backdrop source + auto-fit lớn nhất theo tỷ lệ khung 9:16
    const frameEl = incomingSlot.querySelector('.photo-frame');
    const imgEl = incomingSlot.querySelector('.hero-img');
    const applyMaxFit = () => {
      if (!imgEl.naturalWidth || !imgEl.naturalHeight) return;
      const stageRect = incomingSlot.getBoundingClientRect();
      if (!stageRect.width || !stageRect.height) return;
      const imgRatio = imgEl.naturalWidth / imgEl.naturalHeight;
      const boxRatio = stageRect.width / stageRect.height;
      frameEl.classList.remove('fit-width', 'fit-height');
      frameEl.classList.add(imgRatio >= boxRatio ? 'fit-width' : 'fit-height');
    };
    frameEl.classList.remove('fit-width', 'fit-height');
    imgEl.onload = applyMaxFit;
    imgEl.src = photo.url;
    if (imgEl.complete) applyMaxFit();
    incomingBd.style.backgroundImage = `url("${photo.url}")`;

    // Backdrop crossfade
    outgoingBd.classList.remove('active');
    incomingBd.classList.add('active');

    // Reset classes
    clearSlotClasses(incomingSlot);
    clearSlotClasses(outgoingSlot);

    if (isFirst) {
      incomingSlot.classList.add('is-current', 'tx-cross-dissolve-enter');
      outgoingSlot.style.opacity = '0';
    } else {
      const tx = pickRandomTransition();
      outgoingSlot.classList.add('is-leaving', `${tx}-leave`);
      incomingSlot.classList.add('is-current', `${tx}-enter`);

      if (tx === 'tx-cross-dissolve') {
        lightBloom.classList.remove('flash');
        void lightBloom.offsetWidth;
        lightBloom.classList.add('flash');
      }
    }

    // Ken Burns 60fps GPU + ngược chiều backdrop
    animateKenBurnsAndBackdrop(imgEl, incomingBd);

    // Soft Confetti bung nhẹ mỗi lần chuyển ảnh
    cinemaParticles.burstConfetti();

    // Layer 4 Caption + Counter
    updateCaption(photo.caption);
    slideCounter.textContent = `${index + 1} / ${appState.photos.length}`;

    // Flip active slots for next transition
    appState.activeSlot = outgoingSlotId;
    appState.activeBackdrop = appState.activeBackdrop === 'a' ? 'b' : 'a';

    // Tải trước ảnh kế tiếp để trình chiếu qua mạng không bị khựng
    const nextIdx = (index + 1) % appState.photos.length;
    if (appState.photos[nextIdx]) {
      const pre = new Image();
      pre.src = appState.photos[nextIdx].url;
    }
  }

  function scheduleNextSlide(delayMs = SLIDE_DURATION_MS) {
    clearTimeout(appState.slideTimer);
    appState.slideStartedAt = performance.now();
    appState.slideRemainingMs = delayMs;

    appState.slideTimer = setTimeout(() => {
      if (!appState.isPlaying || appState.isPaused) return;
      appState.currentSlideIndex =
        (appState.currentSlideIndex + 1) % appState.photos.length;
      renderSlide(appState.currentSlideIndex, false);
      scheduleNextSlide(SLIDE_DURATION_MS);
    }, delayMs);
  }

  // =========================================================================
  // 9. HANDS-FREE CINEMA MODE CONTROLS & 3S AUTO-HIDE IDLE CURSOR
  // =========================================================================
  function resetIdleTimer() {
    cinemaScreen.classList.remove('idle');
    clearTimeout(appState.idleTimer);
    if (appState.isPlaying) {
      appState.idleTimer = setTimeout(() => {
        cinemaScreen.classList.add('idle');
      }, 3000);
    }
  }

  function requestFullscreenSafe() {
    const el = document.documentElement;
    if (!document.fullscreenElement && el.requestFullscreen) {
      el.requestFullscreen().catch(() => {});
    }
  }

  function exitFullscreenSafe() {
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }

  function startCinemaShow() {
    if (appState.photos.length === 0) return;

    curtainParticles.stop();
    showScreen(cinemaScreen);
    cinemaParticles.resize();
    cinemaParticles.start();

    requestFullscreenSafe();

    appState.isPlaying = true;
    appState.isPaused = false;
    appState.currentSlideIndex = 0;
    btnPlayPause.textContent = '⏸';

    audioEngine.setVolume(parseFloat(volumeSlider.value));
    audioEngine.start(appState.audioFiles, appState.isDemoAudio);

    renderSlide(0, true);
    scheduleNextSlide(SLIDE_DURATION_MS);
    resetIdleTimer();
  }

  function stopCinemaShow() {
    appState.isPlaying = false;
    appState.isPaused = false;
    clearTimeout(appState.slideTimer);
    clearTimeout(appState.idleTimer);
    cinemaScreen.classList.remove('idle');

    audioEngine.stop();
    cinemaParticles.stop();
    exitFullscreenSafe();

    curtainParticles.start();
    showScreen(curtainScreen);
  }

  function togglePause() {
    if (!appState.isPlaying) return;
    if (!appState.isPaused) {
      appState.isPaused = true;
      const elapsed = performance.now() - appState.slideStartedAt;
      appState.slideRemainingMs = Math.max(400, appState.slideRemainingMs - elapsed);
      clearTimeout(appState.slideTimer);
      appState.currentAnimations.forEach((a) => {
        try { a.pause(); } catch {}
      });
      audioEngine.pause();
      btnPlayPause.textContent = '▶';
    } else {
      appState.isPaused = false;
      appState.currentAnimations.forEach((a) => {
        try { a.play(); } catch {}
      });
      audioEngine.resume();
      scheduleNextSlide(appState.slideRemainingMs);
      btnPlayPause.textContent = '⏸';
    }
  }

  btnStartShow.addEventListener('click', startCinemaShow);
  btnExitCinema.addEventListener('click', stopCinemaShow);
  btnPlayPause.addEventListener('click', togglePause);

  btnFullscreen.addEventListener('click', () => {
    if (document.fullscreenElement) {
      exitFullscreenSafe();
    } else {
      requestFullscreenSafe();
    }
  });

  volumeSlider.addEventListener('input', (e) => {
    const val = parseFloat(e.target.value);
    appState.isMuted = val === 0;
    btnMute.textContent = appState.isMuted ? '🔇' : '🔊';
    audioEngine.setMuted(appState.isMuted);
    audioEngine.setVolume(val);
  });

  btnMute.addEventListener('click', () => {
    appState.isMuted = !appState.isMuted;
    btnMute.textContent = appState.isMuted ? '🔇' : '🔊';
    audioEngine.setMuted(appState.isMuted);
  });

  cinemaScreen.addEventListener('mousemove', resetIdleTimer);
  cinemaScreen.addEventListener('mousedown', resetIdleTimer);
  cinemaScreen.addEventListener('touchstart', resetIdleTimer, { passive: true });

  // Khôi phục dữ liệu khóa cố định trên web (LOCKED_MEDIA) hoặc từ IndexedDB
  (async function initMedia() {
    const locked = window.LOCKED_MEDIA;
    if (locked && locked.locked && Array.isArray(locked.photos) && locked.photos.length > 0) {
      const captions = assignCaptionsSequentially(locked.photos.length);
      appState.photos = locked.photos.map((url, idx) => ({
        url,
        caption: captions[idx],
        isDemo: true,
      }));

      if (Array.isArray(locked.audio) && locked.audio.length > 0) {
        appState.audioFiles = locked.audio.map((a) => ({
          name: a.name,
          url: a.url,
        }));
        appState.isDemoAudio = false;
      }

      // Ẩn nút quay lại chọn ảnh để khóa cố định dữ liệu trên web
      btnBackSetup.hidden = true;
      updateCurtainMeta();

      // Tải trước 5 ảnh đầu tiên để bắt đầu trình chiếu mượt ngay lập tức
      appState.photos.slice(0, 5).forEach((p) => {
        const pre = new Image();
        pre.src = p.url;
      });

      // Vào trang web là chạy trình chiếu ngay lập tức, không cần bấm nút
      startCinemaShow();
      return;
    }

    showScreen(setupScreen);

    const savedPhotos = await MediaStore.load('photos');
    if (Array.isArray(savedPhotos) && savedPhotos.length > 0) {
      const captions = assignCaptionsSequentially(savedPhotos.length);
      appState.photos = savedPhotos.map((file, idx) => ({
        url: URL.createObjectURL(file),
        caption: captions[idx],
        isDemo: false,
      }));
    }

    const savedAudio = await MediaStore.load('audio');
    if (Array.isArray(savedAudio) && savedAudio.length > 0) {
      appState.audioFiles = savedAudio.map((file) => ({
        name: file.name,
        url: URL.createObjectURL(file),
      }));
      appState.isDemoAudio = false;
    }

    renderSetupPreviews();
  })();
})();
