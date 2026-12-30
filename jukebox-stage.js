/* ==========================================================================
   UMA JUKEBOX & CONCERT STAGE ENGINE (jukebox-stage.js)
   Strictly uses V7.2-V7.5 Standard 3D Uma Models (auto-detected)
   ========================================================================== */
(function () {
  'use strict';

  const STD_VERSION_RE = /[?&]v=v(7\d)[a-z0-9]*/i;

  function parseStdVersion(url) {
    const m = String(url || '').match(STD_VERSION_RE);
    if (!m) return null;
    const code = m[1]; // e.g. '75', '74', '73', '72'
    return 'V' + code[0] + '.' + code.slice(1);
  }

  function isStandardModel(m) {
    return !!(m && m.url && STD_VERSION_RE.test(m.url));
  }

  // Built-in tracks available in the repository
  const DEFAULT_TRACKS = [
    { id: 'mpoi',    title: 'Mpoi (Classic Theme)',       artist: 'Uma Jukebox Mix', src: 'mpoi.mp3',                bpm: 132, cover: '1.png', vibe: 'Pop' },
    { id: 'gacha',   title: 'Uma Musume OST - Gacha',     artist: 'Tracen Academy',  src: 'ost-uma-gacha-menu.mp3',  bpm: 124, cover: '1.png', vibe: 'Bright' },
    { id: 'uma',     title: 'UMA Classic Theme',          artist: 'Winning Live',    src: 'UMA.mp3',                 bpm: 128, cover: '1.png', vibe: 'Hype' },
    { id: 'tachyon', title: 'Agnes Tachyon — Lab Mix',    artist: 'Character Voice', src: 'tachyon.mp3',             bpm: 126, cover: '1.png', vibe: 'Electro' },
    { id: 'cafe',    title: 'Manhattan Cafe — Midnight',  artist: 'Character Voice', src: 'cafe.mp3',                bpm: 118, cover: '1.png', vibe: 'Chill' },
    { id: 'teio',    title: 'Tokai Teio — Peak Joy',      artist: 'Character Voice', src: 'teio.mp3',                bpm: 134, cover: '1.png', vibe: 'Cheer' },
    { id: 'golshi',  title: 'Gold Ship — Chaos Anthem',   artist: 'Character Voice', src: 'goldship.mp3',            bpm: 138, cover: '1.png', vibe: 'Party' },
    { id: 'kitasan', title: 'Kitasan Black — Festival',   artist: 'Character Voice', src: 'KITASAN.mp3',             bpm: 130, cover: '1.png', vibe: 'Festival' }
  ];

  // Iconic presets strictly using Standard V7.2-V7.5 Umas
  const ICONIC_PRESETS = [
    { id: 'tachyonCafe',  label: '🧪☕ Tachyon × Cafe',    mode: 'duo',  slots: ['tachyonRace', 'cafeRace'],               bg: 'disco',   jukebox: true,  lasers: true,  snow: true  },
    { id: 'chevalSatono', label: '⚓💎 Cheval × Satono',   mode: 'duo',  slots: ['chevalRace', 'satonoRace'],              bg: 'disco',   jukebox: true,  lasers: true,  snow: false },
    { id: 'kitasanSatono',label: '🔥⚡ Kitasan × Satono',  mode: 'duo',  slots: ['kitasanRace', 'satonoNewYear'],          bg: 'live',    jukebox: true,  lasers: true,  snow: false },
    { id: 'teioSuzuka',   label: '👑🌿 Teio × Suzuka',     mode: 'duo',  slots: ['teioRace', 'suzukaRace'],                bg: 'raceday', jukebox: true,  lasers: false, snow: false },
    { id: 'chevalAlmond', label: '⚓👑 Cheval × Almond',   mode: 'duo',  slots: ['chevalCasual', 'almondCasual'],          bg: 'karaoke', jukebox: true,  lasers: true,  snow: false },
    { id: 'golshiRice',   label: '🚢🌹 Golshi × Rice',     mode: 'duo',  slots: ['goldshipRace', 'riceHalloween'],         bg: 'winter',  jukebox: true,  lasers: true,  snow: true  },
    { id: 'trioStars',    label: '🌟 Trio Concert',        mode: 'trio', slots: ['chevalRace', 'teioRace', 'goldshipRace'], bg: 'live',   jukebox: true,  lasers: true,  snow: false }
  ];

  const BACKDROP_META = {
    disco:   { name: 'Dark Disco Club',    emoji: '🪩' },
    raceday: { name: 'Race Day Turf',      emoji: '🏇' },
    live:    { name: 'Outdoor Live Stage', emoji: '🎤' },
    winter:  { name: 'Winter Holiday',     emoji: '❄️' },
    karaoke: { name: 'Karaoke Neon Room',  emoji: '🌈' }
  };

  const GROOVE_META = {
    off:     { name: 'Pure Blender',   emoji: '✨' },
    bounce:  { name: 'Beat Bounce',    emoji: '🥁' },
    groove:  { name: 'Concert Groove', emoji: '💃' },
    party:   { name: 'Party Jump',     emoji: '🚀' }
  };

  let initialized = false;
  let stdModels = {};
  let stdChars = []; // [{ charId, charName, version, keys: [...] }]
  let tracks = DEFAULT_TRACKS.slice();

  // Live state
  const state = {
    pageMode: 'free',         // 'free' | 'daily'
    formation: 'duo',         // 'solo' | 'duo' | 'trio'
    activeSlot: 0,            // 0 | 1 | 2
    slotKeys: ['tachyonRace', 'cafeRace', 'chevalRace'],
    anim: 'Idle',             // 'Idle' | 'Cheer' | 'Wink' | 'Pose'
    backdrop: 'disco',        // 'disco' | 'raceday' | 'live' | 'winter' | 'karaoke'
    ratio: 'wide',            // 'wide' | 'reels'
    groove: 'groove',         // 'off' | 'bounce' | 'groove' | 'party'
    cleanUi: false,
    showJukebox: true,
    showHudPill: true,
    autoRotate: false,
    exposure: 1.08,
    fx: {
      disco: true,
      lasers: true,
      spotlights: true,
      notes: true,
      snow: false,
      floorGlow: true
    },
    trackIdx: 0,
    isPlaying: false,
    volume: 0.72,
    quakeUntil: 0,
    launchBoost: [0, 0, 0]
  };

  // Audio & Web Audio API Beat Analyser
  let audioEl = null;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let audioConnected = false;

  // FX Canvas & Particles
  let rafId = null;
  let lastTs = 0;
  let fxTime = 0;
  let notesPool = [];
  let snowPool = [];
  let confettiPool = [];
  let noteSpawnAccum = 0;
  let currentBeatEnergy = 0;

  // WebM Recorder state
  let mediaRecorder = null;
  let recordedChunks = [];
  let recordCanvas = null;
  let recordCtx = null;
  let recordRaf = null;
  let isRecording = false;
  let recordStartTs = 0;

  // Daily Roll state
  let currentDailyResult = null;
  let dailyCountdownTimer = null;

  function qs(id) { return document.getElementById(id); }

  function toast(msg) {
    if (typeof window.showToast === 'function') window.showToast(msg);
  }

  function buildStandardCatalog() {
    const api = window.UMA_3D_GALLERY_API;
    if (!api || !api.models || !api.outfitsByChar) return;
    stdModels = {};
    stdChars = [];

    for (const [charId, keys] of Object.entries(api.outfitsByChar)) {
      const validKeys = (keys || []).filter((k) => isStandardModel(api.models[k]));
      if (!validKeys.length) continue;
      validKeys.forEach((k) => { stdModels[k] = api.models[k]; });
      const first = api.models[validKeys[0]];
      const ver = parseStdVersion(first.url) || 'V7.2';
      stdChars.push({
        charId,
        charName: first.charName || charId.toUpperCase(),
        version: ver,
        keys: validKeys
      });
    }

    // Fallback safe slot keys if defaults ever change
    const allKeys = Object.keys(stdModels);
    if (allKeys.length) {
      state.slotKeys = state.slotKeys.map((k, i) => stdModels[k] ? k : allKeys[i % allKeys.length]);
    }
  }

  function getViewerEls() {
    return [qs('jbMv0'), qs('jbMv1'), qs('jbMv2')];
  }

  function getSlotEls() {
    return [qs('jbSlot0'), qs('jbSlot1'), qs('jbSlot2')];
  }

  function getDancerWraps() {
    return [qs('jbWrap0'), qs('jbWrap1'), qs('jbWrap2')];
  }

  function getVisibleSlotCount() {
    return state.formation === 'solo' ? 1 : (state.formation === 'trio' ? 3 : 2);
  }

  function getCurrentTrack() {
    return tracks[state.trackIdx] || tracks[0];
  }

  function applyStandardBadgeCount() {
    const badge = qs('jbStdRosterBadge');
    if (!badge) return;
    const outfitCount = Object.keys(stdModels).length;
    badge.textContent = `★ ${stdChars.length} STANDARD UMAS • ${outfitCount} OUTFITS (V7.2–V7.5)`;
  }

  function syncFormationAndSlots() {
    const row = qs('jbViewersRow');
    const slots = getSlotEls();
    const viewers = getViewerEls();
    const count = getVisibleSlotCount();

    if (row) {
      row.classList.remove('mode-solo', 'mode-duo', 'mode-trio', 'has-jukebox');
      row.classList.add('mode-' + state.formation);
      if (state.showJukebox) row.classList.add('has-jukebox');
    }

    if (state.activeSlot >= count) state.activeSlot = 0;

    slots.forEach((slotEl, idx) => {
      if (!slotEl) return;
      const visible = idx < count;
      slotEl.classList.toggle('slot-hidden', !visible);
      slotEl.classList.toggle('active-slot', visible && idx === state.activeSlot);

      const mv = viewers[idx];
      const key = state.slotKeys[idx];
      const m = stdModels[key];
      const pill = qs('jbSlotPill' + idx);
      if (pill && m) {
        const nums = ['①', '②', '③'];
        pill.textContent = `${nums[idx]} ${m.charName}`;
      }
      if (mv && visible && m) {
        const curSrc = mv.getAttribute('src') || '';
        if (curSrc !== m.url) {
          mv.setAttribute('src', m.url);
          mv.setAttribute('alt', m.label);
        }
        mv.setAttribute('exposure', String(state.exposure));
        if (state.autoRotate) mv.setAttribute('auto-rotate', '');
        else mv.removeAttribute('auto-rotate');
      }
    });

    const jbUnit = qs('jbCenterMachine');
    if (jbUnit) jbUnit.classList.toggle('is-hidden', !state.showJukebox);

    // Sync slot selector buttons & formation buttons
    document.querySelectorAll('#jbFormationBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-form') === state.formation);
    });
    document.querySelectorAll('#jbSlotSelectBtns .jb-chip-btn').forEach((b) => {
      const sIdx = Number(b.getAttribute('data-slot'));
      b.style.display = sIdx < count ? '' : 'none';
      b.classList.toggle('active', sIdx === state.activeSlot);
    });

    updateReelHudPill();
    renderUmaPickerActiveState();
    renderOutfitPillsForActiveSlot();
    applyAnimationToAll();
  }

  function updateReelHudPill() {
    const line1 = qs('jbReelHudLine1');
    const line2 = qs('jbReelHudLine2');
    const pill = qs('jbReelHudPill');
    const topBadge = qs('jbTopStageBadge');
    const count = getVisibleSlotCount();

    const parts = [];
    for (let i = 0; i < count; i++) {
      const m = stdModels[state.slotKeys[i]];
      if (m) {
        const niceName = m.charName.split(' ').map((w) => w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
        parts.push(`${niceName} · ${m.outfitName}`);
      }
    }
    if (line1) line1.textContent = parts.join('  /  ');
    const tr = getCurrentTrack();
    if (line2 && tr) line2.textContent = `♪ ${tr.title}`;
    if (pill) pill.classList.toggle('is-hidden', !state.showHudPill);

    const bgMeta = BACKDROP_META[state.backdrop] || BACKDROP_META.disco;
    const grMeta = GROOVE_META[state.groove] || GROOVE_META.groove;
    if (topBadge) {
      topBadge.textContent = `${bgMeta.emoji} ${bgMeta.name} • ${grMeta.emoji} ${grMeta.name}`;
    }
  }

  function applyAnimationToAll() {
    const count = getVisibleSlotCount();
    const viewers = getViewerEls();
    for (let i = 0; i < count; i++) {
      const mv = viewers[i];
      if (!mv) continue;
      mv.setAttribute('animation-name', state.anim);
      try {
        mv.animationName = state.anim;
        if (typeof mv.play === 'function') mv.play();
      } catch (_) {}
    }
    document.querySelectorAll('#jbAnimBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-anim') === state.anim);
    });
  }

  function renderUmaGrid() {
    const grid = qs('jbUmaGrid');
    if (!grid) return;
    grid.innerHTML = '';
    stdChars.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jb-uma-card';
      btn.setAttribute('data-char-id', ch.charId);
      btn.innerHTML = `
        <div class="jb-uma-card__top">
          <span class="jb-uma-card__name">${ch.charName}</span>
          <span class="jb-uma-card__ver">${ch.version}</span>
        </div>
        <div class="jb-uma-card__sub">${ch.keys.length} ${ch.keys.length === 1 ? 'Outfit' : 'Outfits'} • Standard</div>
      `;
      btn.addEventListener('click', () => {
        state.slotKeys[state.activeSlot] = ch.keys[0];
        syncFormationAndSlots();
        triggerSlotHop(state.activeSlot, 0.75);
      });
      grid.appendChild(btn);
    });
    renderUmaPickerActiveState();
    renderOutfitPillsForActiveSlot();
  }

  function renderUmaPickerActiveState() {
    const activeModel = stdModels[state.slotKeys[state.activeSlot]];
    const activeCharId = activeModel ? activeModel.charId : '';
    document.querySelectorAll('#jbUmaGrid .jb-uma-card').forEach((card) => {
      card.classList.toggle('active', card.getAttribute('data-char-id') === activeCharId);
    });
  }

  function renderOutfitPillsForActiveSlot() {
    const wrap = qs('jbOutfitPills');
    if (!wrap) return;
    wrap.innerHTML = '';
    const activeKey = state.slotKeys[state.activeSlot];
    const activeModel = stdModels[activeKey];
    if (!activeModel) return;
    const ch = stdChars.find((c) => c.charId === activeModel.charId);
    if (!ch) return;

    ch.keys.forEach((k) => {
      const m = stdModels[k];
      if (!m) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jb-chip-btn pink-active' + (k === activeKey ? ' active' : '');
      btn.textContent = m.outfitName;
      btn.addEventListener('click', () => {
        state.slotKeys[state.activeSlot] = k;
        syncFormationAndSlots();
      });
      wrap.appendChild(btn);
    });
  }

  function renderPresetsRow() {
    const wrap = qs('jbPresetRow');
    if (!wrap) return;
    wrap.innerHTML = '';
    ICONIC_PRESETS.forEach((p) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jb-chip-btn';
      btn.textContent = p.label;
      btn.addEventListener('click', () => {
        state.formation = p.mode;
        p.slots.forEach((k, idx) => {
          if (stdModels[k]) state.slotKeys[idx] = k;
        });
        state.backdrop = p.bg;
        state.showJukebox = p.jukebox;
        state.fx.lasers = p.lasers;
        state.fx.snow = p.snow;
        applyBackdropAndFxUI();
        syncFormationAndSlots();
        spawnConfettiBurst(60);
        toast(`✨ Loaded ${p.label}!`);
      });
      wrap.appendChild(btn);
    });
  }

  function applyBackdropAndFxUI() {
    const vp = qs('jbViewport');
    if (vp) {
      vp.classList.remove('bg-disco', 'bg-raceday', 'bg-live', 'bg-winter', 'bg-karaoke');
      vp.classList.add('bg-' + state.backdrop);
      vp.classList.toggle('ratio-reels', state.ratio === 'reels');
      vp.classList.toggle('clean-ui', state.cleanUi);
      vp.classList.toggle('no-floor-glow', !state.fx.floorGlow);
    }

    document.querySelectorAll('#jbBackdropBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-bg') === state.backdrop);
    });
    document.querySelectorAll('#jbFxToggleBtns .jb-chip-btn').forEach((b) => {
      const key = b.getAttribute('data-fx');
      if (key && key in state.fx) b.classList.toggle('active', !!state.fx[key]);
    });
    document.querySelectorAll('#jbGrooveBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-groove') === state.groove);
    });
    document.querySelectorAll('#jbRatioBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-ratio') === state.ratio);
    });

    const toggleJbBtn = qs('jbToggleMachineBtn');
    if (toggleJbBtn) {
      toggleJbBtn.classList.toggle('active', state.showJukebox);
      toggleJbBtn.textContent = `📻 Uma-Eared Jukebox: ${state.showJukebox ? 'ON' : 'OFF'}`;
    }
    const toggleHudBtn = qs('jbToggleHudBtn');
    if (toggleHudBtn) {
      toggleHudBtn.classList.toggle('active', state.showHudPill);
      toggleHudBtn.textContent = `🏷️ Bottom Reel HUD: ${state.showHudPill ? 'ON' : 'OFF'}`;
    }
    const jbUnit = qs('jbCenterMachine');
    if (jbUnit) jbUnit.classList.toggle('is-hidden', !state.showJukebox);

    updateReelHudPill();
  }

  /* ========================================================================
     AUDIO ENGINE + WEB AUDIO API ANALYSER + TRACK LIST
     ======================================================================== */
  function ensureAudioSetup() {
    if (!audioEl) {
      audioEl = document.createElement('audio');
      audioEl.loop = true;
      audioEl.preload = 'none';
      audioEl.volume = state.volume;
      audioEl.crossOrigin = 'anonymous';
    }
    if (!audioConnected) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (AC) {
          audioCtx = new AC();
          const srcNode = audioCtx.createMediaElementSource(audioEl);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 128;
          analyser.smoothingTimeConstant = 0.78;
          srcNode.connect(analyser);
          analyser.connect(audioCtx.destination);
          freqData = new Uint8Array(analyser.frequencyBinCount);
          audioConnected = true;
        }
      } catch (_) {
        analyser = null;
      }
    }
  }

  function renderTrackList() {
    const wrap = qs('jbTrackList');
    if (!wrap) return;
    wrap.innerHTML = '';
    tracks.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jb-chip-btn pink-active' + (idx === state.trackIdx ? ' active' : '');
      btn.textContent = `${idx === state.trackIdx && state.isPlaying ? '🔊' : '♪'} ${t.title}`;
      btn.addEventListener('click', () => selectJukeboxTrack(idx, true));
      wrap.appendChild(btn);
    });
    syncMusicDeckUI();
  }

  function syncMusicDeckUI() {
    const tr = getCurrentTrack();
    const titleEl = qs('jbMusicDeckTitle');
    const subEl = qs('jbMusicDeckSub');
    const playBtn = qs('jbPlayPauseBtn');
    const coverImg = qs('jbAlbumCoverImg');
    const jbUnit = qs('jbCenterMachine');
    const playOverlay = qs('jbPlayOverlayIcon');

    if (titleEl && tr) titleEl.textContent = tr.title;
    if (subEl && tr) subEl.textContent = `${tr.artist} • ${tr.bpm} BPM • ${tr.vibe}`;
    if (playBtn) playBtn.textContent = state.isPlaying ? '⏸ Pause' : '▶ Play';
    if (playOverlay) playOverlay.textContent = state.isPlaying ? '⏸' : '▶';
    if (coverImg && tr) coverImg.src = tr.cover || '1.png';
    if (jbUnit) jbUnit.classList.toggle('is-playing', state.isPlaying);
    updateReelHudPill();
  }

  function selectJukeboxTrack(idx, autoPlay) {
    state.trackIdx = (idx + tracks.length) % tracks.length;
    ensureAudioSetup();
    const tr = getCurrentTrack();
    if (audioEl && tr) {
      audioEl.src = tr.src;
      if (autoPlay || state.isPlaying) {
        playJukeboxAudio();
      } else {
        renderTrackList();
      }
    }
  }

  function playJukeboxAudio() {
    ensureAudioSetup();
    const tr = getCurrentTrack();
    if (!audioEl || !tr) return;
    // Pause global site BGM so tracks never overlap
    const globalBgm = qs('bg-music');
    if (globalBgm && !globalBgm.paused) {
      try { globalBgm.pause(); } catch (_) {}
    }
    if (!audioEl.src || !audioEl.src.includes(tr.src)) {
      audioEl.src = tr.src;
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    audioEl.play().then(() => {
      state.isPlaying = true;
      renderTrackList();
      spawnMusicNoteBurst(6);
    }).catch(() => {
      state.isPlaying = false;
      renderTrackList();
    });
  }

  function pauseJukeboxAudio() {
    if (audioEl && !audioEl.paused) {
      try { audioEl.pause(); } catch (_) {}
    }
    state.isPlaying = false;
    renderTrackList();
  }

  function toggleJukeboxAudio() {
    if (state.isPlaying) pauseJukeboxAudio();
    else playJukeboxAudio();
  }

  /* ========================================================================
     FUN TOYS & TAP REACTIONS
     ======================================================================== */
  function spawnConfettiBurst(count) {
    const fg = qs('jbFgFxCanvas');
    const w = fg ? fg.width : 900;
    const h = fg ? fg.height : 560;
    const palette = ['#ff3b9a', '#38bdf8', '#fde047', '#34d399', '#a855f7', '#fb7185', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const angle = fromLeft ? (-Math.PI * 0.18 - Math.random() * 0.72) : (-Math.PI * 0.82 + Math.random() * 0.72);
      const speed = 260 + Math.random() * 380;
      confettiPool.push({
        x: fromLeft ? w * 0.08 : w * 0.92,
        y: h * 0.88,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 120,
        size: 6 + Math.random() * 7,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 11,
        color: palette[i % palette.length],
        life: 1.0
      });
    }
  }

  function spawnMusicNoteBurst(count) {
    const fg = qs('jbFgFxCanvas');
    const w = fg ? fg.width : 900;
    const h = fg ? fg.height : 560;
    const glyphs = ['♪', '♫', '♬', '♩', '★'];
    const colors = ['#ff5cb8', '#38bdf8', '#fde047', '#c084fc', '#34d399'];
    for (let i = 0; i < count; i++) {
      notesPool.push({
        x: w * 0.5 + (Math.random() - 0.5) * (state.showJukebox ? 120 : w * 0.55),
        y: h * (0.64 + Math.random() * 0.14),
        vx: (Math.random() - 0.5) * 44,
        vy: -(52 + Math.random() * 68),
        glyph: glyphs[Math.floor(Math.random() * glyphs.length)],
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 18 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        life: 1.0
      });
    }
  }

  function triggerStageQuake() {
    const vp = qs('jbViewport');
    state.quakeUntil = performance.now() + 1400;
    if (vp) vp.classList.add('is-quaking');
    setTimeout(() => {
      if (performance.now() >= state.quakeUntil - 40 && vp) {
        vp.classList.remove('is-quaking');
      }
    }, 1420);
    spawnConfettiBurst(36);
  }

  function triggerSlotHop(slotIdx, power) {
    if (slotIdx === -1) {
      state.launchBoost = [power, power, power];
    } else if (slotIdx >= 0 && slotIdx < 3) {
      state.launchBoost[slotIdx] = Math.max(state.launchBoost[slotIdx], power);
    }
  }

  function spawnTapPop(clientX, clientY) {
    const layer = qs('jbTapLayer');
    const vp = qs('jbViewport');
    if (!layer || !vp) return;
    const rect = vp.getBoundingClientRect();
    const x = Math.max(24, Math.min(rect.width - 24, clientX - rect.left));
    const y = Math.max(28, Math.min(rect.height - 28, clientY - rect.top));
    ['💛', '✨', '🎵', '💖'].forEach((em, idx) => {
      const s = document.createElement('span');
      s.className = 'jb-tap-pop';
      s.textContent = em;
      s.style.left = `${x + (idx - 1.5) * 14}px`;
      s.style.top = `${y}px`;
      s.style.setProperty('--tx', `${(idx - 1.5) * 20}px`);
      layer.appendChild(s);
      setTimeout(() => s.remove(), 1080);
    });
  }

  /* ========================================================================
     DUAL-CANVAS CONCERT FX LOOP (DISCO BALL, LASERS, SPOTLIGHTS, NOTES, SNOW)
     ======================================================================== */
  function resizeFxCanvases() {
    const vp = qs('jbViewport');
    const bg = qs('jbBgFxCanvas');
    const fg = qs('jbFgFxCanvas');
    if (!vp || !bg || !fg) return;
    const w = Math.max(300, Math.round(vp.clientWidth));
    const h = Math.max(300, Math.round(vp.clientHeight));
    if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; }
    if (fg.width !== w || fg.height !== h) { fg.width = w; fg.height = h; }
  }

  function initSnowPool(w, h) {
    if (snowPool.length) return;
    for (let i = 0; i < 68; i++) {
      snowPool.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.6 + Math.random() * 3.4,
        vy: 28 + Math.random() * 48,
        drift: Math.random() * Math.PI * 2,
        alpha: 0.45 + Math.random() * 0.5
      });
    }
  }

  function computeBeatEnergy(tSec) {
    const tr = getCurrentTrack();
    const bpm = (tr && tr.bpm) || 128;
    const beatHz = bpm / 60;
    const synthPulse = Math.pow(0.5 + 0.5 * Math.sin(tSec * Math.PI * 2 * beatHz), 2.2);

    if (state.isPlaying && analyser && freqData) {
      try {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        const bins = Math.min(10, freqData.length);
        for (let i = 0; i < bins; i++) sum += freqData[i];
        const avg = sum / (bins * 255);
        if (avg > 0.02) {
          return Math.min(1, avg * 1.45);
        }
      } catch (_) {}
    }
    return state.isPlaying ? synthPulse * 0.85 : synthPulse * 0.36;
  }

  function drawDiscoBall(ctx, w, t, beat) {
    const cx = w * 0.5;
    const cy = 54;
    const R = Math.min(34, Math.max(22, w * 0.042));

    // Hanging rod
    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - R);
    ctx.stroke();

    // Outer glow
    const glow = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 2.4);
    glow.addColorStop(0, `rgba(255, 255, 255, ${0.32 + beat * 0.25})`);
    glow.addColorStop(0.5, 'rgba(244, 114, 182, 0.16)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Sphere base
    const sph = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    sph.addColorStop(0, '#ffffff');
    sph.addColorStop(0.45, '#cbd5e1');
    sph.addColorStop(1, '#334155');
    ctx.fillStyle = sph;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Mirrored rotating tiles clipped to sphere
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const rows = 6;
    const cols = 10;
    const tileColors = ['#ffffff', '#e0f2fe', '#fbcfe8', '#fef08a', '#94a3b8'];
    for (let r = 0; r < rows; r++) {
      const y = cy - R + (r / rows) * (R * 2);
      const tileH = (R * 2) / rows - 1;
      for (let c = 0; c < cols; c++) {
        const ang = (c / cols) * Math.PI * 2 + t * 0.9;
        const cosA = Math.cos(ang);
        if (cosA < -0.1) continue;
        const x = cx + Math.sin(ang) * R * 0.96 - 4;
        const shimmer = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(ang * 2 + r * 1.1 + t * 2.4)), 2);
        ctx.fillStyle = tileColors[(r * 3 + c) % tileColors.length];
        ctx.globalAlpha = shimmer * 0.85;
        ctx.fillRect(x, y, 7, tileH);
      }
    }
    ctx.restore();

    // Bright specular star glints
    ctx.save();
    for (let i = 0; i < 4; i++) {
      const a = t * 1.3 + i * 1.57;
      const gx = cx + Math.cos(a) * R * 0.55;
      const gy = cy + Math.sin(a * 0.8) * R * 0.45;
      const sz = 5 + beat * 7;
      ctx.strokeStyle = 'rgba(255,255,255,0.92)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(gx - sz, gy); ctx.lineTo(gx + sz, gy);
      ctx.moveTo(gx, gy - sz); ctx.lineTo(gx, gy + sz);
      ctx.stroke();
    }
    ctx.restore();
  }

  function stepFxLoop(now) {
    rafId = requestAnimationFrame(stepFxLoop);
    const page = qs('page-jukebox');
    if (!page || page.style.display === 'none' || state.pageMode !== 'free') return;

    const dt = Math.min(0.04, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    fxTime += dt;

    resizeFxCanvases();
    const bgCanvas = qs('jbBgFxCanvas');
    const fgCanvas = qs('jbFgFxCanvas');
    if (!bgCanvas || !fgCanvas) return;
    const bg = bgCanvas.getContext('2d');
    const fg = fgCanvas.getContext('2d');
    const w = bgCanvas.width;
    const h = bgCanvas.height;

    const beat = computeBeatEnergy(fxTime);
    currentBeatEnergy += (beat - currentBeatEnergy) * Math.min(1, dt * 14);

    // 1. Update Jukebox Equalizer Bars & Beat Pulse
    const eqBars = document.querySelectorAll('#jbEqBars .jb-eq-bar');
    eqBars.forEach((bar, idx) => {
      let val = 0.22 + currentBeatEnergy * 0.78 * Math.abs(Math.sin(fxTime * 7.5 + idx * 0.78));
      if (state.isPlaying && analyser && freqData && freqData.length > idx * 2) {
        val = Math.max(0.18, freqData[idx * 2] / 255);
      }
      bar.style.height = `${Math.round(4 + val * 18)}px`;
    });

    const jbUnit = qs('jbCenterMachine');
    if (jbUnit && state.showJukebox) {
      const s = 1 + currentBeatEnergy * (state.groove === 'off' ? 0.015 : 0.048);
      jbUnit.style.transform = `scale(${s.toFixed(4)})`;
    }

    const floorGlow = qs('jbFloorGlow');
    if (floorGlow && state.fx.floorGlow) {
      const fs = 1 + currentBeatEnergy * 0.06;
      floorGlow.style.transform = `translateX(-50%) scale(${fs.toFixed(4)})`;
    }

    // 2. Drive Dancer Groove & Launch Physics
    const wraps = getDancerWraps();
    const count = getVisibleSlotCount();
    const tr = getCurrentTrack();
    const bpm = (tr && tr.bpm) || 128;
    const beatRad = fxTime * Math.PI * 2 * (bpm / 60);

    for (let i = 0; i < count; i++) {
      const wrap = wraps[i];
      if (!wrap) continue;
      state.launchBoost[i] *= Math.pow(0.06, dt);
      const launchY = -state.launchBoost[i] * 78;

      let tx = 0, ty = 0, rot = 0, scY = 1, scX = 1;
      const phaseSign = (i === 1) ? -1 : 1; // Mirror-synced Duo sway!
      if (state.groove === 'bounce') {
        const b = Math.abs(Math.sin(beatRad * 0.5));
        ty = -b * (8 + currentBeatEnergy * 12);
        scY = 1 + (b - 0.5) * 0.03;
        scX = 1 - (b - 0.5) * 0.018;
      } else if (state.groove === 'groove') {
        const sway = Math.sin(beatRad * 0.5);
        const hop = Math.abs(Math.sin(beatRad));
        tx = sway * 11 * phaseSign;
        ty = -hop * (9 + currentBeatEnergy * 11);
        rot = sway * 2.6 * phaseSign;
        scY = 1 + (hop - 0.5) * 0.028;
      } else if (state.groove === 'party') {
        const sway = Math.sin(beatRad * 0.5);
        const hop = Math.pow(Math.abs(Math.sin(beatRad)), 0.75);
        tx = sway * 16 * phaseSign;
        ty = -hop * (18 + currentBeatEnergy * 16);
        rot = sway * 4.2 * phaseSign;
        scY = 1 + (hop - 0.4) * 0.045;
      }
      ty += launchY;
      wrap.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scX.toFixed(4)}, ${scY.toFixed(4)})`;
    }

    // 3. Draw Background FX Canvas (Spotlights, Neon Lasers, Disco Wall Dots)
    bg.clearRect(0, 0, w, h);

    if (state.fx.spotlights) {
      bg.save();
      bg.globalCompositeOperation = 'screen';
      const beams = [
        { ox: w * 0.14, color: 'rgba(244, 114, 182, 0.24)', speed: 0.7, spread: 0.22 },
        { ox: w * 0.38, color: 'rgba(251, 191, 36, 0.20)',  speed: 0.9, spread: 0.18 },
        { ox: w * 0.62, color: 'rgba(56, 189, 248, 0.22)',  speed: -0.8, spread: 0.19 },
        { ox: w * 0.86, color: 'rgba(192, 132, 252, 0.22)', speed: -0.65, spread: 0.22 }
      ];
      beams.forEach((bm, idx) => {
        const ang = Math.sin(fxTime * bm.speed + idx * 1.4) * 0.32;
        const targetX = bm.ox + Math.sin(ang) * h * 0.9;
        const halfW = w * bm.spread * (0.85 + currentBeatEnergy * 0.25);
        const grad = bg.createLinearGradient(bm.ox, 0, targetX, h);
        grad.addColorStop(0, bm.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        bg.fillStyle = grad;
        bg.beginPath();
        bg.moveTo(bm.ox - 12, 0);
        bg.lineTo(bm.ox + 12, 0);
        bg.lineTo(targetX + halfW, h);
        bg.lineTo(targetX - halfW, h);
        bg.closePath();
        bg.fill();
      });
      bg.restore();
    }

    if (state.fx.lasers) {
      // Exact Reel 2 (@anime_doodles_art) Criss-Crossing Pink & Cyan Neon Laser Beams!
      bg.save();
      bg.globalCompositeOperation = 'lighter';
      const sources = [
        { x: w * 0.06, y: 12, color: '#ff2e93', glow: 'rgba(255, 46, 147, 0.55)', dir: 1 },
        { x: w * 0.94, y: 12, color: '#22d3ee', glow: 'rgba(34, 211, 238, 0.55)', dir: -1 }
      ];
      sources.forEach((src) => {
        for (let k = 0; k < 5; k++) {
          const sweep = Math.sin(fxTime * (1.25 + k * 0.18) + k * 1.1) * 0.28;
          const baseAng = src.dir > 0 ? (0.42 + k * 0.19 + sweep) : (Math.PI - 0.42 - k * 0.19 - sweep);
          const len = Math.hypot(w, h) * 1.05;
          const ex = src.x + Math.cos(baseAng) * len;
          const ey = src.y + Math.sin(baseAng) * len;

          bg.strokeStyle = src.glow;
          bg.lineWidth = 6 + currentBeatEnergy * 4;
          bg.beginPath();
          bg.moveTo(src.x, src.y);
          bg.lineTo(ex, ey);
          bg.stroke();

          bg.strokeStyle = '#ffffff';
          bg.globalAlpha = 0.65 + currentBeatEnergy * 0.3;
          bg.lineWidth = 1.6;
          bg.beginPath();
          bg.moveTo(src.x, src.y);
          bg.lineTo(ex, ey);
          bg.stroke();
          bg.globalAlpha = 1;
        }
      });
      bg.restore();
    }

    if (state.fx.disco) {
      // Swirling disco reflections across background wall
      bg.save();
      const dotCols = ['#fbcfe8', '#7dd3fc', '#fef08a', '#d8b4fe', '#ffffff'];
      for (let i = 0; i < 28; i++) {
        const px = ((i * 73 + fxTime * (34 + (i % 4) * 12)) % (w + 40)) - 20;
        const py = 50 + ((i * 41) % Math.max(80, h * 0.68)) + Math.sin(fxTime * 1.8 + i) * 12;
        const alpha = 0.16 + 0.28 * Math.abs(Math.sin(fxTime * 2.5 + i));
        bg.fillStyle = dotCols[i % dotCols.length];
        bg.globalAlpha = alpha;
        bg.beginPath();
        bg.arc(px, py, 2.2 + (i % 3) * 1.4, 0, Math.PI * 2);
        bg.fill();
      }
      bg.restore();
    }

    // 4. Draw Foreground FX Canvas (Disco Ball, Music Notes, Snowflakes, Confetti)
    fg.clearRect(0, 0, w, h);

    if (state.fx.disco) {
      drawDiscoBall(fg, w, fxTime, currentBeatEnergy);
    }

    // Floating Glowing Music Notes
    if (state.fx.notes) {
      noteSpawnAccum += dt * (state.isPlaying ? 3.8 : 1.4);
      while (noteSpawnAccum >= 1) {
        noteSpawnAccum -= 1;
        spawnMusicNoteBurst(1);
      }
    }
    if (notesPool.length) {
      fg.save();
      fg.textAlign = 'center';
      fg.textBaseline = 'middle';
      for (let i = notesPool.length - 1; i >= 0; i--) {
        const n = notesPool[i];
        n.x += (n.vx + Math.sin(fxTime * 3.2 + n.phase) * 26) * dt;
        n.y += n.vy * dt;
        n.life -= dt * 0.32;
        if (n.life <= 0 || n.y < -30) {
          notesPool.splice(i, 1);
          continue;
        }
        fg.globalAlpha = Math.min(1, n.life * 1.4);
        fg.font = `900 ${Math.round(n.size)}px sans-serif`;
        fg.shadowColor = n.color;
        fg.shadowBlur = 14;
        fg.fillStyle = n.color;
        fg.fillText(n.glyph, n.x, n.y);
      }
      fg.restore();
    }

    // Falling Snowflakes (Reel 2 Holiday Snow!)
    if (state.fx.snow) {
      initSnowPool(w, h);
      fg.save();
      for (let i = 0; i < snowPool.length; i++) {
        const s = snowPool[i];
        s.y += s.vy * dt;
        s.x += Math.sin(fxTime * 1.3 + s.drift) * 24 * dt;
        if (s.y > h + 10) { s.y = -10; s.x = Math.random() * w; }
        if (s.x < -10) s.x = w + 10;
        if (s.x > w + 10) s.x = -10;
        fg.fillStyle = `rgba(255, 255, 255, ${s.alpha})`;
        fg.shadowColor = 'rgba(186, 230, 253, 0.8)';
        fg.shadowBlur = 6;
        fg.beginPath();
        fg.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        fg.fill();
      }
      fg.restore();
    }

    // Confetti Burst
    if (confettiPool.length) {
      fg.save();
      for (let i = confettiPool.length - 1; i >= 0; i--) {
        const c = confettiPool[i];
        c.vy += 420 * dt;
        c.vx *= Math.pow(0.55, dt);
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.rot += c.vrot * dt;
        c.life -= dt * 0.34;
        if (c.life <= 0 || c.y > h + 24) {
          confettiPool.splice(i, 1);
          continue;
        }
        fg.save();
        fg.translate(c.x, c.y);
        fg.rotate(c.rot);
        fg.globalAlpha = Math.min(1, c.life * 1.5);
        fg.fillStyle = c.color;
        fg.fillRect(-c.size * 0.5, -c.size * 0.3, c.size, c.size * 0.6);
        fg.restore();
      }
      fg.restore();
    }
  }

  /* ========================================================================
     SNAPSHOT PNG & WEBM VIDEO COMPOSITOR
     ======================================================================== */
  function compositeStageToCanvas(outCanvas) {
    const vp = qs('jbViewport');
    const bgCanvas = qs('jbBgFxCanvas');
    const fgCanvas = qs('jbFgFxCanvas');
    if (!vp || !outCanvas) return;
    const w = outCanvas.width;
    const h = outCanvas.height;
    const ctx = outCanvas.getContext('2d');

    // 1. Paint backdrop base
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (state.backdrop === 'raceday') {
      grad.addColorStop(0, '#6ec9ff');
      grad.addColorStop(0.64, '#dcf5ff');
      grad.addColorStop(0.645, '#4fb94c');
      grad.addColorStop(1, '#2f9639');
    } else if (state.backdrop === 'winter') {
      grad.addColorStop(0, '#06132b');
      grad.addColorStop(0.6, '#0e2447');
      grad.addColorStop(1, '#081529');
    } else if (state.backdrop === 'karaoke') {
      grad.addColorStop(0, '#120624');
      grad.addColorStop(0.55, '#200a3d');
      grad.addColorStop(1, '#0b071c');
    } else if (state.backdrop === 'live') {
      grad.addColorStop(0, '#0f102c');
      grad.addColorStop(0.55, '#24184e');
      grad.addColorStop(1, '#090d1e');
    } else {
      grad.addColorStop(0, '#070917');
      grad.addColorStop(0.56, '#10142d');
      grad.addColorStop(1, '#070914');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // 2. Background FX Canvas
    if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, w, h);

    // 3. Draw live <model-viewer> WebGL canvases
    const vpRect = vp.getBoundingClientRect();
    const scaleX = w / Math.max(1, vpRect.width);
    const scaleY = h / Math.max(1, vpRect.height);
    const viewers = getViewerEls();
    const count = getVisibleSlotCount();
    for (let i = 0; i < count; i++) {
      const mv = viewers[i];
      if (!mv) continue;
      try {
        const mvCanvas = mv.shadowRoot && mv.shadowRoot.querySelector('canvas');
        if (mvCanvas && mvCanvas.width > 0 && mvCanvas.height > 0) {
          const r = mv.getBoundingClientRect();
          const dx = (r.left - vpRect.left) * scaleX;
          const dy = (r.top - vpRect.top) * scaleY;
          const dw = r.width * scaleX;
          const dh = r.height * scaleY;
          ctx.drawImage(mvCanvas, dx, dy, dw, dh);
        }
      } catch (_) {}
    }

    // 4. Foreground FX Canvas
    if (fgCanvas) ctx.drawImage(fgCanvas, 0, 0, w, h);

    // 5. Reel Bottom HUD Pill
    if (state.showHudPill) {
      const l1 = qs('jbReelHudLine1')?.textContent || '';
      const l2 = qs('jbReelHudLine2')?.textContent || '';
      const pillW = Math.min(w - 48, 520);
      const pillH = 54;
      const px = (w - pillW) * 0.5;
      const py = h - pillH - 18;
      ctx.save();
      ctx.fillStyle = 'rgba(9, 12, 26, 0.8)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 16);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 14px Raleway, sans-serif';
      ctx.fillText(l1, w * 0.5, py + 23);
      ctx.fillStyle = '#f9a8d4';
      ctx.font = '700 12.5px Raleway, sans-serif';
      ctx.fillText(l2, w * 0.5, py + 41);
      ctx.restore();
    }
  }

  function exportSnapshotPng() {
    const vp = qs('jbViewport');
    if (!vp) return;
    const c = document.createElement('canvas');
    c.width = Math.max(640, Math.round(vp.clientWidth * 1.5));
    c.height = Math.max(480, Math.round(vp.clientHeight * 1.5));
    compositeStageToCanvas(c);
    const a = document.createElement('a');
    a.download = `uma-jukebox-stage-${Date.now()}.png`;
    a.href = c.toDataURL('image/png');
    a.click();
    toast('📸 Stage Snapshot PNG downloaded!');
  }

  function toggleRecordWebm() {
    const recBtn = qs('jbRecordBtn');
    const recBadge = qs('jbRecBadge');
    if (isRecording) {
      isRecording = false;
      if (recordRaf) cancelAnimationFrame(recordRaf);
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        try { mediaRecorder.stop(); } catch (_) {}
      }
      if (recBtn) { recBtn.textContent = '🎥 Record WebM Clip'; recBtn.classList.remove('active'); }
      if (recBadge) recBadge.style.display = 'none';
      return;
    }

    const vp = qs('jbViewport');
    if (!vp || typeof MediaRecorder === 'undefined') {
      toast('⚠️ Browser does not support WebM recording.');
      return;
    }

    recordCanvas = document.createElement('canvas');
    recordCanvas.width = Math.max(640, Math.round(vp.clientWidth));
    recordCanvas.height = Math.max(480, Math.round(vp.clientHeight));
    recordCtx = recordCanvas.getContext('2d');
    recordedChunks = [];

    try {
      const stream = recordCanvas.captureStream(30);
      mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
      };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `uma-jukebox-reel-${Date.now()}.webm`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast('🎬 WebM Concert Clip saved!');
      };
      mediaRecorder.start(200);
      isRecording = true;
      recordStartTs = performance.now();
      if (recBtn) { recBtn.textContent = '⏹ Stop & Save WebM'; recBtn.classList.add('active'); }
      if (recBadge) recBadge.style.display = 'inline-flex';

      const pump = () => {
        if (!isRecording) return;
        compositeStageToCanvas(recordCanvas);
        const sec = Math.floor((performance.now() - recordStartTs) / 1000);
        const tEl = qs('jbRecTime');
        if (tEl) tEl.textContent = `REC 00:${String(sec).padStart(2, '0')}`;
        if (sec >= 30) {
          toggleRecordWebm();
          return;
        }
        recordRaf = requestAnimationFrame(pump);
      };
      pump();
      toast('🎥 Recording WebM clip (max 30s)...');
    } catch (_) {
      toast('⚠️ Could not start WebM recording.');
    }
  }

  /* ========================================================================
     DAILY UMA ROLL MODE (UMADLE DAILY TICKET — STRICTLY STANDARD UMAS!)
     ======================================================================== */
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function computeRollFromSeed(seedNum, isDaily) {
    const rand = seededRand(seedNum);
    const allStdKeys = Object.keys(stdModels);
    const pickedKey = allStdKeys[Math.floor(rand() * allStdKeys.length)];
    const pickedCharId = stdModels[pickedKey]?.charId;
    const diffCharKeys = allStdKeys.filter((k) => stdModels[k]?.charId !== pickedCharId);
    const partnerPool = diffCharKeys.length ? diffCharKeys : allStdKeys;
    const partnerKey = partnerPool[Math.floor(rand() * partnerPool.length)];
    const bgKeys = Object.keys(BACKDROP_META);
    const pickedBg = bgKeys[Math.floor(rand() * bgKeys.length)];
    const grooveKeys = ['bounce', 'groove', 'party'];
    const pickedGroove = grooveKeys[Math.floor(rand() * grooveKeys.length)];
    const pickedTrackIdx = Math.floor(rand() * tracks.length);

    // Weighted 0-1000 Umadle Compatibility Score
    const sUma = Math.round(145 + rand() * 85);       // / 230
    const sTempo = Math.round(125 + rand() * 75);     // / 200
    const sSong = Math.round(120 + rand() * 80);      // / 200
    const sPers = Math.round(115 + rand() * 75);      // / 190
    const sStyle = Math.round(110 + rand() * 70);     // / 180
    const total = Math.min(1000, sUma + sTempo + sSong + sPers + sStyle);
    const rank = total >= 900 ? 'SS+' : total >= 820 ? 'S' : total >= 740 ? 'A+' : total >= 660 ? 'A' : 'B+';

    return {
      isDaily,
      dateKey: getTodayKey(),
      modelKey: pickedKey,
      partnerKey: partnerKey === pickedKey ? allStdKeys[(allStdKeys.indexOf(pickedKey) + 1) % allStdKeys.length] : partnerKey,
      backdrop: pickedBg,
      groove: pickedGroove,
      trackIdx: pickedTrackIdx,
      total,
      rank,
      breakdown: [
        { label: 'Uma & Outfit Harmony', val: sUma, max: 230 },
        { label: 'Tempo BPM Match',      val: sTempo, max: 200 },
        { label: 'Song Energy Vibe',     val: sSong, max: 200 },
        { label: 'Personality Synergy',  val: sPers, max: 190 },
        { label: 'Concert Stage Style',  val: sStyle, max: 180 }
      ]
    };
  }

  function renderDailyResult(res) {
    if (!res || !stdModels[res.modelKey]) return;
    currentDailyResult = res;
    const m = stdModels[res.modelKey];
    const tr = tracks[res.trackIdx] || tracks[0];
    const bgM = BACKDROP_META[res.backdrop] || BACKDROP_META.disco;
    const grM = GROOVE_META[res.groove] || GROOVE_META.groove;
    const ver = parseStdVersion(m.url) || 'V7.2';

    const mv = qs('jbDailyMv');
    if (mv) {
      mv.setAttribute('src', m.url);
      mv.setAttribute('alt', m.label);
    }
    const barLabel = qs('jbDailyModelLabel');
    if (barLabel) barLabel.textContent = `⭐ ${m.charName} • ${m.outfitName} (${ver})`;

    const scoreEl = qs('jbTicketScore');
    if (scoreEl) scoreEl.textContent = String(res.total);
    const rankEl = qs('jbTicketRank');
    if (rankEl) rankEl.textContent = res.rank;
    const tagEl = qs('jbTicketModeTag');
    if (tagEl) tagEl.textContent = res.isDaily ? `DAILY TICKET • ${res.dateKey}` : 'FREE REROLL TICKET';

    const cUma = qs('jbComboUma');
    const cOutfit = qs('jbComboOutfit');
    const cStage = qs('jbComboStage');
    const cTrack = qs('jbComboTrack');
    if (cUma) cUma.textContent = `${m.charName} (${ver})`;
    if (cOutfit) cOutfit.textContent = m.outfitName;
    if (cStage) cStage.textContent = `${bgM.emoji} ${bgM.name} · ${grM.name}`;
    if (cTrack) cTrack.textContent = `♪ ${tr.title}`;

    const barsWrap = qs('jbScoreBars');
    if (barsWrap) {
      barsWrap.innerHTML = '';
      res.breakdown.forEach((item) => {
        const pct = Math.min(100, Math.round((item.val / item.max) * 100));
        const row = document.createElement('div');
        row.className = 'jb-sbar-row';
        row.innerHTML = `
          <div class="jb-sbar-top">
            <span>${item.label}</span>
            <span>${item.val} / ${item.max}</span>
          </div>
          <div class="jb-sbar-track">
            <div class="jb-sbar-fill" style="width:${pct}%"></div>
          </div>
        `;
        barsWrap.appendChild(row);
      });
    }
  }

  function loadOrRollDaily(forceFreeReroll) {
    const today = getTodayKey();
    const storeKey = 'umaJukeboxDaily_v1';
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(storeKey) || 'null'); } catch (_) {}

    if (forceFreeReroll) {
      const seed = Math.floor(Math.random() * 0xffffffff);
      renderDailyResult(computeRollFromSeed(seed, false));
      toast('✨ Rolled a fresh Standard Uma combo!');
      return;
    }

    const seed = hashSeed('UMA_JUKEBOX_DAILY_' + today);
    const res = computeRollFromSeed(seed, true);
    let streak = 1;
    if (saved && saved.lastDate) {
      if (saved.lastDate === today) {
        streak = saved.streak || 1;
      } else {
        const prev = new Date(saved.lastDate + 'T00:00:00');
        const cur = new Date(today + 'T00:00:00');
        const diffDays = Math.round((cur - prev) / 86400000);
        streak = diffDays === 1 ? (saved.streak || 0) + 1 : 1;
      }
    }
    try {
      localStorage.setItem(storeKey, JSON.stringify({ lastDate: today, streak }));
    } catch (_) {}

    const streakEl = qs('jbDailyStreak');
    if (streakEl) streakEl.textContent = `🔥 Streak: ${streak} ${streak === 1 ? 'Day' : 'Days'}`;
    renderDailyResult(res);
  }

  function updateDailyCountdown() {
    const el = qs('jbDailyCountdown');
    if (!el) return;
    const now = new Date();
    const next = new Date(now);
    next.setHours(24, 0, 0, 0);
    const diff = Math.max(0, Math.floor((next - now) / 1000));
    const hh = String(Math.floor(diff / 3600)).padStart(2, '0');
    const mm = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
    const ss = String(diff % 60).padStart(2, '0');
    el.textContent = `⏱ Next Daily in ${hh}:${mm}:${ss}`;
  }

  /* ========================================================================
     EVENT BINDING & LIFECYCLE
     ======================================================================== */
  function bindEvents() {
    // Mode Switch: Free Stage vs Daily Uma Roll
    document.querySelectorAll('#jbModeSwitch .jb-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-jbmode') || 'free';
        state.pageMode = mode;
        document.querySelectorAll('#jbModeSwitch .jb-mode-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        const freePane = qs('jbFreePane');
        const dailyPane = qs('jbDailyPane');
        if (freePane) freePane.style.display = mode === 'free' ? '' : 'none';
        if (dailyPane) dailyPane.style.display = mode === 'daily' ? '' : 'none';
        if (mode === 'daily' && !currentDailyResult) {
          loadOrRollDaily(false);
        }
      });
    });

    // Aspect Ratio (16:9 Wide vs 9:16 Reels)
    document.querySelectorAll('#jbRatioBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ratio = btn.getAttribute('data-ratio') || 'wide';
        applyBackdropAndFxUI();
        setTimeout(resizeFxCanvases, 340);
      });
    });

    // Hide UI (Clean Record Mode)
    qs('jbHideUiBtn')?.addEventListener('click', () => {
      state.cleanUi = !state.cleanUi;
      applyBackdropAndFxUI();
      if (state.cleanUi) toast('👁️ Clean Record Mode ON — hover top-right to exit');
    });
    qs('jbExitCleanBtn')?.addEventListener('click', () => {
      state.cleanUi = false;
      applyBackdropAndFxUI();
    });

    // Drawer 7-Tab Switcher
    document.querySelectorAll('#jbDrawerTabs .jb-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tab = btn.getAttribute('data-jbtab') || 'umas';
        document.querySelectorAll('#jbDrawerTabs .jb-tab-btn').forEach((b) => {
          b.classList.toggle('active', b === btn);
        });
        document.querySelectorAll('#jbDrawer .jb-tab-pane').forEach((p) => {
          p.classList.toggle('active', p.getAttribute('data-jbpane') === tab);
        });
      });
    });

    // Formation (Solo / Duo / Trio)
    document.querySelectorAll('#jbFormationBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.formation = btn.getAttribute('data-form') || 'duo';
        syncFormationAndSlots();
      });
    });

    // Active Slot Picker (both in drawer and floating slot pills)
    document.querySelectorAll('#jbSlotSelectBtns .jb-chip-btn, .jb-slot-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeSlot = Number(btn.getAttribute('data-slot')) || 0;
        syncFormationAndSlots();
      });
    });

    // Animation Clip Selector
    document.querySelectorAll('#jbAnimBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.anim = btn.getAttribute('data-anim') || 'Idle';
        applyAnimationToAll();
      });
    });

    // Stage Backdrops
    document.querySelectorAll('#jbBackdropBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.backdrop = btn.getAttribute('data-bg') || 'disco';
        if (state.backdrop === 'winter') state.fx.snow = true;
        applyBackdropAndFxUI();
      });
    });

    // Jukebox & HUD Toggles
    qs('jbToggleMachineBtn')?.addEventListener('click', () => {
      state.showJukebox = !state.showJukebox;
      applyBackdropAndFxUI();
      syncFormationAndSlots();
    });
    qs('jbToggleHudBtn')?.addEventListener('click', () => {
      state.showHudPill = !state.showHudPill;
      applyBackdropAndFxUI();
    });

    // Click Jukebox Unit directly to Play/Pause + burst notes!
    qs('jbCenterMachine')?.addEventListener('click', () => {
      toggleJukeboxAudio();
      spawnMusicNoteBurst(7);
    });

    // FX Layer Toggles
    document.querySelectorAll('#jbFxToggleBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-fx');
        if (key && key in state.fx) {
          state.fx[key] = !state.fx[key];
          applyBackdropAndFxUI();
        }
      });
    });

    // Groove Mode Buttons
    document.querySelectorAll('#jbGrooveBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.groove = btn.getAttribute('data-groove') || 'groove';
        applyBackdropAndFxUI();
      });
    });

    // Fun Toys
    qs('jbToyConfetti')?.addEventListener('click', () => spawnConfettiBurst(110));
    qs('jbToyQuake')?.addEventListener('click', triggerStageQuake);
    qs('jbToyLaunch')?.addEventListener('click', () => {
      triggerSlotHop(-1, 1.15);
      spawnMusicNoteBurst(8);
    });
    qs('jbToySyncCheer')?.addEventListener('click', () => {
      state.anim = 'Cheer';
      applyAnimationToAll();
      triggerSlotHop(-1, 0.7);
      spawnConfettiBurst(50);
    });
    qs('jbToySyncWink')?.addEventListener('click', () => {
      state.anim = 'Wink';
      applyAnimationToAll();
    });
    qs('jbToySyncReset')?.addEventListener('click', () => {
      state.anim = 'Idle';
      applyAnimationToAll();
      getViewerEls().forEach((mv) => {
        if (!mv) return;
        try { mv.currentTime = 0; } catch (_) {}
      });
      toast('🔄 Synced all dancers to beat 0!');
    });

    // Music Deck Controls
    qs('jbPlayPauseBtn')?.addEventListener('click', toggleJukeboxAudio);
    qs('jbPrevTrackBtn')?.addEventListener('click', () => selectJukeboxTrack(state.trackIdx - 1, true));
    qs('jbNextTrackBtn')?.addEventListener('click', () => selectJukeboxTrack(state.trackIdx + 1, true));
    qs('jbVolRange')?.addEventListener('input', (e) => {
      state.volume = Math.max(0, Math.min(1, Number(e.target.value) || 0.7));
      if (audioEl) audioEl.volume = state.volume;
    });

    // Upload Custom Audio (MP3/WAV/OGG)
    qs('jbUploadAudioInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const niceTitle = file.name.replace(/\.[^.]+$/, '');
      tracks.unshift({
        id: 'custom_' + Date.now(),
        title: niceTitle,
        artist: 'Custom Upload',
        src: url,
        bpm: 128,
        cover: tracks[state.trackIdx]?.cover || '1.png',
        vibe: 'Custom'
      });
      selectJukeboxTrack(0, true);
      toast(`🎵 Loaded custom song: ${niceTitle}!`);
    });

    // Upload Custom Cover Image for Jukebox Screen
    qs('jbUploadCoverInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const tr = getCurrentTrack();
      if (tr) tr.cover = url;
      syncMusicDeckUI();
      toast('🖼️ Updated Jukebox Album Cover!');
    });

    // Camera Presets
    document.querySelectorAll('#jbCamPresetBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const orbit = btn.getAttribute('data-orbit') || '0deg 82deg 112%';
        const target = btn.getAttribute('data-target') || '0m 0.78m 0m';
        getViewerEls().forEach((mv) => {
          if (!mv) return;
          mv.setAttribute('camera-orbit', orbit);
          mv.setAttribute('camera-target', target);
          try { mv.resetTurntableRotation?.(0); } catch (_) {}
        });
        document.querySelectorAll('#jbCamPresetBtns .jb-chip-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    qs('jbAutoRotateBtn')?.addEventListener('click', (e) => {
      state.autoRotate = !state.autoRotate;
      e.currentTarget.classList.toggle('active', state.autoRotate);
      syncFormationAndSlots();
    });

    qs('jbExpRange')?.addEventListener('input', (e) => {
      state.exposure = Number(e.target.value) || 1.08;
      const lbl = qs('jbExpVal');
      if (lbl) lbl.textContent = state.exposure.toFixed(2);
      getViewerEls().forEach((mv) => mv?.setAttribute('exposure', String(state.exposure)));
    });

    // Export Buttons
    qs('jbSnapBtn')?.addEventListener('click', exportSnapshotPng);
    qs('jbRecordBtn')?.addEventListener('click', toggleRecordWebm);
    qs('jbCleanExportBtn')?.addEventListener('click', () => {
      state.cleanUi = true;
      applyBackdropAndFxUI();
      toast('👁️ Clean Record Mode ON — hover top-right to exit');
    });

    // Tap Uma on Stage for Sparkle & Hop
    getViewerEls().forEach((mv, idx) => {
      if (!mv) return;
      let downX = 0, downY = 0, downT = 0;
      mv.addEventListener('pointerdown', (ev) => {
        downX = ev.clientX; downY = ev.clientY; downT = performance.now();
      });
      mv.addEventListener('pointerup', (ev) => {
        if (performance.now() - downT < 260 && Math.hypot(ev.clientX - downX, ev.clientY - downY) < 9) {
          spawnTapPop(ev.clientX, ev.clientY);
          triggerSlotHop(idx, 0.85);
          spawnMusicNoteBurst(3);
        }
      });
    });

    // Daily Roll Buttons
    qs('jbDailyRollBtn')?.addEventListener('click', () => loadOrRollDaily(false));
    qs('jbFreeRerollBtn')?.addEventListener('click', () => loadOrRollDaily(true));
    qs('jbSendToStageBtn')?.addEventListener('click', () => {
      if (!currentDailyResult) return;
      state.formation = 'duo';
      state.slotKeys[0] = currentDailyResult.modelKey;
      state.slotKeys[1] = currentDailyResult.partnerKey;
      state.backdrop = currentDailyResult.backdrop;
      state.groove = currentDailyResult.groove;
      state.trackIdx = currentDailyResult.trackIdx;
      state.pageMode = 'free';

      document.querySelectorAll('#jbModeSwitch .jb-mode-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-jbmode') === 'free');
      });
      const freePane = qs('jbFreePane');
      const dailyPane = qs('jbDailyPane');
      if (freePane) freePane.style.display = '';
      if (dailyPane) dailyPane.style.display = 'none';

      applyBackdropAndFxUI();
      syncFormationAndSlots();
      renderTrackList();
      spawnConfettiBurst(120);
      toast('🎤 Sent your Daily Uma Combo to the Concert Stage!');
    });

    qs('jbCopyTicketBtn')?.addEventListener('click', () => {
      if (!currentDailyResult || !stdModels[currentDailyResult.modelKey]) return;
      const m = stdModels[currentDailyResult.modelKey];
      const tr = tracks[currentDailyResult.trackIdx] || tracks[0];
      const txt = `🎵 Beyond the Finish Line — Uma Jukebox ${currentDailyResult.isDaily ? 'Daily' : 'Free'} Roll (${currentDailyResult.dateKey})\n★ ${m.charName} · ${m.outfitName}\n♪ ${tr.title}\n🏆 Score: ${currentDailyResult.total} / 1000 (${currentDailyResult.rank})`;
      navigator.clipboard?.writeText(txt).then(() => toast('📋 Score Ticket copied to clipboard!')).catch(() => toast('📋 Ready to share!'));
    });

    window.addEventListener('resize', resizeFxCanvases);
  }

  window.initOrResumeJukebox = function () {
    if (!initialized) {
      buildStandardCatalog();
      applyStandardBadgeCount();
      renderUmaGrid();
      renderPresetsRow();
      renderTrackList();
      bindEvents();
      applyBackdropAndFxUI();
      syncFormationAndSlots();
      updateDailyCountdown();
      dailyCountdownTimer = setInterval(updateDailyCountdown, 1000);
      initialized = true;
    } else {
      syncFormationAndSlots();
      resizeFxCanvases();
    }
    if (!rafId) {
      lastTs = performance.now();
      rafId = requestAnimationFrame(stepFxLoop);
    }
  };

  window.pauseJukebox = function () {
    if (isRecording) toggleRecordWebm();
    pauseJukeboxAudio();
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    getViewerEls().forEach((mv) => {
      if (mv && typeof mv.pause === 'function') {
        try { mv.pause(); } catch (_) {}
      }
    });
  };

  // Deep-link auto-initialization if user opened #jukebox directly
  const jbPageEl = qs('page-jukebox');
  if ((jbPageEl && jbPageEl.style.display !== 'none') || window.location.hash === '#jukebox') {
    document.body.classList.add('on-jukebox-page');
    window.initOrResumeJukebox();
  }
})();
