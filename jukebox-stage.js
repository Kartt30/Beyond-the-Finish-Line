/* ==========================================================================
   UMA JUKEBOX & CONCERT STAGE ENGINE V3 (jukebox-stage.js)
   - Strictly uses V7.2-V7.5 Standard 3D Uma Models (auto-detected)
   - Initial Setup Picker ("Pilih Uma dulu") -> Polos (0 props) & Standby Diem!
   - Universal 60fps Blender-Baked "Peak Joy" Dance via World-Space Delta Retargeting
   - Full YouTube Song Loader (Official YouTube IFrame API + Auto HD Cover + Auto Title)
   ========================================================================== */
(function () {
  'use strict';

  const STD_VERSION_RE = /[?&]v=v(7\d)[a-z0-9]*/i;
  const YT_STORE_KEY = 'umaJukeboxYtTracks_v1';

  // Non-body prop & FX mesh node names to hide cleanly for 100% POLOS Jukebox stage!
  const PROP_MESH_RE = /(Prop|CasualProp|FX_|StarFX|SplashFX|SteamFX|TeaFX|ValFX|WedFX|CasFX|RaceFX|AnimFX|FestFX|XmasFX|HallFX|BallFX|CheerFX|MagicFX|ShowFX|BookFX|SigmaFX|SummerFX|SumFX|LarcFX|YakiSteam|KfcSteam|Stars3D|Spark3D|Baseball|SwimRing|Flask|SummerDrink|Teacup|EspressoMug|ChocoBox|Bouquet|TakeawayCup|ChibiPlush|DiaPlush|Compass|Journal|Lantern|Onigiri|Cake|Hachimi|TeioFan|SuzukaSoda|Yakisoba|WaterGun|KfcBucket|KfcDrumstick|ShowCane|CardFan|MasqMask|Pom[LR]|MagicRose|BlueRose|LarcRose|Storybook|Pumpkin|Brioche|HarvestBasket|Saucer|RingoAme|KitaSensu|Icosphere)/i;

  function parseStdVersion(url) {
    const m = String(url || '').match(STD_VERSION_RE);
    if (!m) return null;
    const code = m[1];
    return 'V' + code[0] + '.' + code.slice(1);
  }

  function isStandardModel(m) {
    return !!(m && m.url && STD_VERSION_RE.test(m.url));
  }

  const DEFAULT_TRACKS = [
    { id: 'mpoi',    type: 'audio', title: 'Mpoi (Classic Theme)',       artist: 'Uma Jukebox Mix', src: 'mpoi.mp3',                bpm: 132, cover: '1.png', vibe: 'Pop' },
    { id: 'gacha',   type: 'audio', title: 'Uma Musume OST - Gacha',     artist: 'Tracen Academy',  src: 'ost-uma-gacha-menu.mp3',  bpm: 124, cover: '1.png', vibe: 'Bright' },
    { id: 'uma',     type: 'audio', title: 'UMA Classic Theme',          artist: 'Winning Live',    src: 'UMA.mp3',                 bpm: 128, cover: '1.png', vibe: 'Hype' },
    { id: 'tachyon', type: 'audio', title: 'Agnes Tachyon — Lab Mix',    artist: 'Character Voice', src: 'tachyon.mp3',             bpm: 126, cover: '1.png', vibe: 'Electro' },
    { id: 'cafe',    type: 'audio', title: 'Manhattan Cafe — Midnight',  artist: 'Character Voice', src: 'cafe.mp3',                bpm: 118, cover: '1.png', vibe: 'Chill' },
    { id: 'teio',    type: 'audio', title: 'Tokai Teio — Peak Joy',      artist: 'Character Voice', src: 'teio.mp3',                bpm: 134, cover: '1.png', vibe: 'Cheer' },
    { id: 'golshi',  type: 'audio', title: 'Gold Ship — Chaos Anthem',   artist: 'Character Voice', src: 'goldship.mp3',            bpm: 138, cover: '1.png', vibe: 'Party' },
    { id: 'kitasan', type: 'audio', title: 'Kitasan Black — Festival',   artist: 'Character Voice', src: 'KITASAN.mp3',             bpm: 130, cover: '1.png', vibe: 'Festival' }
  ];

  const ICONIC_PRESETS = [
    { id: 'teioSuzuka',   label: '👑🌿 Teio × Suzuka',     mode: 'duo',  slots: ['teioRace', 'suzukaRace'],                 bg: 'disco',   jukebox: true, lasers: true,  snow: false },
    { id: 'tachyonCafe',  label: '🧪☕ Tachyon × Cafe',    mode: 'duo',  slots: ['tachyonRace', 'cafeRace'],                bg: 'disco',   jukebox: true, lasers: true,  snow: true  },
    { id: 'chevalSatono', label: '⚓💎 Cheval × Satono',   mode: 'duo',  slots: ['chevalRace', 'satonoRace'],               bg: 'disco',   jukebox: true, lasers: true,  snow: false },
    { id: 'kitasanSatono',label: '🔥⚡ Kitasan × Satono',  mode: 'duo',  slots: ['kitasanRace', 'satonoNewYear'],           bg: 'live',    jukebox: true, lasers: true,  snow: false },
    { id: 'chevalAlmond', label: '⚓👑 Cheval × Almond',   mode: 'duo',  slots: ['chevalCasual', 'almondCasual'],           bg: 'karaoke', jukebox: true, lasers: true,  snow: false },
    { id: 'golshiRice',   label: '🚢🌹 Golshi × Rice',     mode: 'duo',  slots: ['goldshipRace', 'riceHalloween'],          bg: 'winter',  jukebox: true, lasers: true,  snow: true  },
    { id: 'trioStars',    label: '🌟 Trio Concert',        mode: 'trio', slots: ['teioRace', 'chevalRace', 'goldshipRace'], bg: 'live',    jukebox: true, lasers: true,  snow: false }
  ];

  const BACKDROP_META = {
    disco:   { name: 'Dark Disco Club',    emoji: '🪩' },
    raceday: { name: 'Race Day Turf',      emoji: '🏇' },
    live:    { name: 'Outdoor Live Stage', emoji: '🎤' },
    winter:  { name: 'Winter Holiday',     emoji: '❄️' },
    karaoke: { name: 'Karaoke Neon Room',  emoji: '🌈' }
  };

  const GROOVE_META = {
    off:     { name: 'Natural Floor',  emoji: '✨' },
    bounce:  { name: 'Beat Bounce',    emoji: '🥁' },
    groove:  { name: 'Concert Groove', emoji: '💃' },
    party:   { name: 'Party Jump',     emoji: '🚀' }
  };

  // Canonical topological order (parents strictly before children!)
  const CANON_ORDER = [
    'Hip', 'Waist', 'Spine', 'Chest', 'Neck', 'Head',
    'Ear_01_L', 'Ear_02_L', 'Ear_03_L', 'Ear_01_R', 'Ear_02_R', 'Ear_03_R',
    'Shoulder_L', 'Arm_L', 'Elbow_L', 'ArmRoll_L', 'Wrist_L',
    'Index_01_L', 'Index_02_L', 'Index_03_L', 'Middle_01_L', 'Middle_02_L', 'Middle_03_L',
    'Ring_01_L', 'Ring_02_L', 'Ring_03_L', 'Pinky_01_L', 'Pinky_02_L', 'Pinky_03_L',
    'Thumb_01_L', 'Thumb_02_L', 'Thumb_03_L',
    'Shoulder_R', 'Arm_R', 'Elbow_R', 'ArmRoll_R', 'Wrist_R',
    'Index_01_R', 'Index_02_R', 'Index_03_R', 'Middle_01_R', 'Middle_02_R', 'Middle_03_R',
    'Ring_01_R', 'Ring_02_R', 'Ring_03_R', 'Pinky_01_R', 'Pinky_02_R', 'Pinky_03_R',
    'Thumb_01_R', 'Thumb_02_R', 'Thumb_03_R',
    'Thigh_L', 'Knee_L', 'Ankle_L', 'Toe_L',
    'Thigh_R', 'Knee_R', 'Ankle_R', 'Toe_R',
    'Tail_01', 'Tail_02', 'Tail_03', 'Tail_04', 'Tail_05'
  ];

  let initialized = false;
  let stdModels = {};
  let stdChars = [];
  let tracks = DEFAULT_TRACKS.slice();

  // Multi-Dance Universal Library (all Blender-baked 60fps World-Space Delta JSONs!)
  const DANCE_FILES = {
    PeakJoy:     { url: 'assets/dances/peakjoy_universal.json?v=1',    label: '💃 Peak Joy',            bpm: 120 },
    HolidayClub: { url: 'assets/dances/reel2_club_universal.json?v=2', label: '🎄 Last Christmas Club', bpm: 112 }
  };
  const danceCache = {};       // danceId -> parsed JSON
  const dancePromises = {};    // danceId -> Promise
  let standbyBaseData = null;  // Shared Standby Polos pose (loaded from PeakJoy)
  const danceRigs = new Map(); // mvEl -> rigCtx

  const state = {
    pageMode: 'free',
    setupOpen: true,          // Initial prompt: user picks Uma(s) first!
    hasEnteredStage: false,
    formation: 'duo',
    activeSlot: 0,
    slotKeys: ['teioRace', 'chevalRace', 'satonoRace'],
    activeDance: 'standby',   // 'standby' (Polos & Diem!) | 'PeakJoy' (Universal Blender Dance!)
    danceBlend: 0.0,          // Smooth 0..1 SLERP blend between Standby Polos & PeakJoy
    danceClock: 0.0,
    anim: 'Idle',             // Fallback clip only if user explicitly selects Cheer/Wink/Pose
    backdrop: 'disco',
    ratio: 'wide',
    groove: 'off',            // Off during Standby Diem; optional extra beat-bounce during dance!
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

  // HTML5 Audio + Web Audio API Beat Analyser
  let audioEl = null;
  let audioCtx = null;
  let analyser = null;
  let freqData = null;
  let audioConnected = false;

  // YouTube IFrame Player API
  let ytApiLoaded = false;
  let ytPlayer = null;
  let ytPlayerReady = false;
  let ytPendingVideoId = null;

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
  let recordRaf = null;
  let isRecording = false;
  let recordStartTs = 0;

  // Daily Roll state
  let currentDailyResult = null;
  let dailyCountdownTimer = null;

  function qs(id) { return document.getElementById(id); }
  function toast(msg) { if (typeof window.showToast === 'function') window.showToast(msg); }

  /* ========================================================================
     1. UNIVERSAL BLENDER-BAKED DANCE LOADER, RETARGETER & LIVE SPRING PHYSICS
     ======================================================================== */
  function loadUniversalDanceData(danceId) {
    const id = danceId && DANCE_FILES[danceId] ? danceId : 'PeakJoy';
    if (danceCache[id]) return Promise.resolve(danceCache[id]);
    if (!dancePromises[id]) {
      dancePromises[id] = fetch(DANCE_FILES[id].url)
        .then((r) => r.ok ? r.json() : null)
        .then((json) => {
          if (json) {
            danceCache[id] = json;
            if (json.standby && !standbyBaseData) standbyBaseData = json.standby;
          }
          return json;
        })
        .catch(() => null);
    }
    // Always ensure standby pose from PeakJoy is also cached
    if (id !== 'PeakJoy' && !standbyBaseData && !dancePromises.PeakJoy) {
      loadUniversalDanceData('PeakJoy');
    }
    return dancePromises[id];
  }

  function getActiveDanceJson() {
    if (state.activeDance !== 'standby' && danceCache[state.activeDance]) {
      return danceCache[state.activeDance];
    }
    return danceCache.PeakJoy || danceCache.HolidayClub || null;
  }

  function getMvThreeScene(mvEl) {
    if (!mvEl) return { scene: null, needsRender: null };
    let needsRender = null;
    let modelScene = null;
    let fallbackScene = null;
    for (const s of Object.getOwnPropertySymbols(mvEl)) {
      const val = mvEl[s];
      if (!val) continue;
      if (typeof val === 'function' && /needsRender|queueRender/i.test(s.description || '')) {
        needsRender = val.bind(mvEl);
      }
      if (typeof val === 'object') {
        if (val.isScene && (val.target || val.shadow) && typeof val.traverse === 'function') {
          modelScene = val;
        } else if (!fallbackScene && typeof val.traverse === 'function' && (val.isScene || Array.isArray(val.children))) {
          fallbackScene = val;
        } else if (!fallbackScene && val.scene && typeof val.scene.traverse === 'function') {
          fallbackScene = val.scene;
        }
      }
    }
    return { scene: modelScene || fallbackScene, needsRender };
  }

  function stripStageProps(scene) {
    if (!scene) return;
    scene.traverse((obj) => {
      if (!obj || !obj.name) return;
      if (PROP_MESH_RE.test(obj.name)) {
        // Never hide primary body meshes or finger Ring_01..03 bones!
        if (/^(Ring|Index|Middle|Pinky|Thumb)_0\d_[LR]/i.test(obj.name)) return;
        if (obj.isMesh || obj.isGroup || obj.type === 'Object3D') {
          obj.visible = false;
        }
      }
    });
  }

  function matchCanonicalBone(allBones, cname) {
    // Handle Tail_01..05 mapping to both PMX `Tail_01..05` and Unity `Tail_Ctrl` + `Sp_Hi_Tail0_B_00..03`
    if (cname.startsWith('Tail_0')) {
      const num = parseInt(cname.slice(6), 10);
      const pmxRe = new RegExp(`^Tail_0${num}(_\\d+)?$`);
      const foundPmx = allBones.find((b) => pmxRe.test(b.name));
      if (foundPmx) return foundPmx;
      if (num === 1) {
        const ctrl = allBones.find((b) => /^Tail_Ctrl(_\d+)?$/.test(b.name));
        if (ctrl) return ctrl;
      }
      const uIdx = num - 2;
      if (uIdx >= 0) {
        const uRe = new RegExp(`^Sp_Hi_Tail0_B_0${uIdx}(_\\d+)?$`);
        const foundU = allBones.find((b) => uRe.test(b.name));
        if (foundU) return foundU;
      }
      return null;
    }
    const re = new RegExp(`^${cname}(_\\d+)?$`);
    return allBones.find((b) => re.test(b.name)) || null;
  }

  function initUniversalDanceRig(mvEl) {
    if (!mvEl) return null;
    const { scene, needsRender } = getMvThreeScene(mvEl);
    if (!scene) return null;

    // 1. Always hide all props & FX meshes -> 100% POLOS!
    stripStageProps(scene);

    // 2. Find primary SkinnedMesh with skeleton & morph targets
    let primarySkinned = null;
    let maxBones = 0;
    const morphMeshes = [];
    scene.traverse((o) => {
      if (o && o.isSkinnedMesh && o.skeleton && o.skeleton.bones) {
        if (o.skeleton.bones.length > maxBones) {
          maxBones = o.skeleton.bones.length;
          primarySkinned = o;
        }
      }
      if (o && o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) {
        morphMeshes.push(o);
      }
    });
    if (!primarySkinned) return null;

    const skel = primarySkinned.skeleton;
    const bones = skel.bones;
    const boneInverses = skel.boneInverses;
    const boneToIdx = new Map();
    bones.forEach((b, i) => boneToIdx.set(b, i));

    const Mat4Ctor = primarySkinned.matrixWorld.constructor;
    const QuatCtor = primarySkinned.quaternion.constructor;
    const Vec3Ctor = primarySkinned.position.constructor;

    // Find the glTF Y-up model root (right below model-viewer's scene.target / scene.pivot / scene)
    // CRITICAL for Unity/Sketchfab GLBs (Satono, Kitasan, Forever Young) whose SkinnedMesh sits under a -90 deg X node!
    scene.updateMatrixWorld(true);
    let modelRoot = primarySkinned;
    while (modelRoot.parent && modelRoot.parent !== scene && modelRoot.parent !== scene.target && modelRoot.parent !== scene.pivot) {
      modelRoot = modelRoot.parent;
    }
    const rootHost = modelRoot.parent || scene;
    const modelRootInv = new Mat4Ctor().copy(rootHost.matrixWorld).invert();
    // Exact Three.js SkinnedMesh bind-pose formula:
    //   M_bone_bind_world = primarySkinned.matrixWorld * primarySkinned.bindMatrixInverse * inv(boneInverses[i])
    // Transforming by modelRootInv brings BOTH PMX & Unity/Sketchfab (-90X) rigs into exact glTF Y-up (+Z front) space!
    const bindToModel = new Mat4Ctor()
      .multiplyMatrices(modelRootInv, primarySkinned.matrixWorld)
      .multiply(primarySkinned.bindMatrixInverse);

    // Compute exact Bind-Pose World Matrix in true glTF Y-up (+Z front) model space!
    const bindMatMap = new Map();
    const bindQuatMap = new Map();
    const bindPosMap = new Map();
    for (let i = 0; i < bones.length; i++) {
      if (!boneInverses[i]) continue;
      const mBindMesh = new Mat4Ctor().copy(boneInverses[i]).invert();
      const mBind = new Mat4Ctor().multiplyMatrices(bindToModel, mBindMesh);
      const pos = new Vec3Ctor();
      const quat = new QuatCtor();
      const scl = new Vec3Ctor();
      mBind.decompose(pos, quat, scl);
      quat.normalize();
      bindMatMap.set(bones[i], mBind);
      bindQuatMap.set(bones[i], quat);
      bindPosMap.set(bones[i], pos);
    }

    // Map canonical names -> actual Bone objects in topological order
    const canonMap = new Map();
    const activeOrder = [];
    CANON_ORDER.forEach((cname) => {
      const b = matchCanonicalBone(bones, cname);
      if (b && bindQuatMap.has(b)) {
        canonMap.set(cname, b);
        activeOrder.push(cname);
      }
    });

    const hipBone = canonMap.get('Hip');
    const toeBone = canonMap.get('Toe_L') || canonMap.get('Ankle_L');
    if (!hipBone) return null;

    // Compute exact Hip height in true glTF Y-up model space & Hip parent transform (handles both 0.01/1.0 scale AND -90X Unity roots!)
    const hipBindPos = bindPosMap.get(hipBone);
    const toeBindPos = toeBone ? bindPosMap.get(toeBone) : new Vec3Ctor(0, 0.04, 0);
    const tgtHipH = Math.max(0.45, hipBindPos.y - toeBindPos.y);

    const hipParentMatInModel = hipBone.parent
      ? new Mat4Ctor().multiplyMatrices(modelRootInv, hipBone.parent.matrixWorld)
      : new Mat4Ctor();
    const hipParentPos = new Vec3Ctor();
    const hipParentQuat = new QuatCtor();
    const hipParentScl = new Vec3Ctor();
    hipParentMatInModel.decompose(hipParentPos, hipParentQuat, hipParentScl);
    hipParentQuat.normalize();
    const hipParentMatInv = new Mat4Ctor().copy(hipParentMatInModel).invert();
    // Capture Hip's exact grounded local position & pure 3x3 linear offset origin (zero model-viewer centering drift!)
    const hipRestLocalPos = hipBone.position.clone();
    const hipParOrigin = new Vec3Ctor(0, 0, 0).applyMatrix4(hipParentMatInv);

    // Pre-cache static model-space rotation for any non-canonical intermediate parent
    const parentRestQCache = new Map();
    activeOrder.forEach((cname) => {
      const b = canonMap.get(cname);
      if (b && b.parent && !bindQuatMap.has(b.parent)) {
        const mp = new Mat4Ctor().multiplyMatrices(modelRootInv, b.parent.matrixWorld);
        const p = new Vec3Ctor(), q = new QuatCtor(), sc = new Vec3Ctor();
        mp.decompose(p, q, sc);
        parentRestQCache.set(b.parent, q.normalize());
      }
    });

    // Pause model-viewer's built-in AnimationMixer so Standby Polos & Universal Dances have 100% clean bone control!
    try { if (typeof mvEl.pause === 'function') mvEl.pause(); } catch (_) {}

    // Discover ALL secondary spring physics bones (Hair, Coat, Skirt, Ribbons, Bust) + TRUE Gravity-Draped Sleeves!
    const springBones = [];
    const sleeveDrapeBones = [];
    const canonSet = new Set(canonMap.values());
    for (let i = 0; i < bones.length; i++) {
      const b = bones[i];
      if (!b || canonSet.has(b) || /_end_|Handle|Eye|Mouth|Cheek|Eyebrow|Prop_|FX_/i.test(b.name)) continue;

      // Oversized floppy sleeves (e.g. Agnes Tachyon `Sp_El_Sleeve0_L/R_00..01`, Satono New Year furisode)
      // need true world-space gravity draping (-Y) so cuffs hang downward like real fabric instead of rigid tubes!
      if (/^Sp_(El|Ar)_Sleeve/i.test(b.name)) {
        const childBone = (b.children || []).find((c) => c && c.isBone && c.position && c.position.length() > 1e-4);
        if (childBone) {
          const mTier = b.name.match(/_0(\d)/);
          const tier = mTier ? parseInt(mTier[1], 10) : 0;
          sleeveDrapeBones.push({
            bone: b,
            tier,
            localAxis: childBone.position.clone().normalize(),
            restQ: b.quaternion.clone(),
            curDirW: new Vec3Ctor(0, -1, 0),
            velDirW: new Vec3Ctor(0, 0, 0),
            hasInitDir: false
          });
        }
        continue;
      }

      let kind = null;
      if (/^Sp_He_/i.test(b.name)) kind = 'hair';
      else if (/^Sp_Hi_(Coat|Skirt|CSkirt|Belt|Tail|Sash|Back|Front|Side)/i.test(b.name) || /^Sp_Hi_/i.test(b.name)) kind = 'cloth';
      else if (/^Sp_(Ch|Ne)_/i.test(b.name)) kind = 'ribbon';
      else if (/^Sp_(El|Ar)_/i.test(b.name)) kind = 'sleeve';
      else if (/^(Bust|Mune|Sp_Ch_Bust)/i.test(b.name)) kind = 'bust';
      if (!kind) continue;

      const isSubSeg = /_seg0[1-9]/i.test(b.name);
      const mTier = b.name.match(/_0(\d)/);
      const tier = mTier ? Math.min(5, parseInt(mTier[1], 10)) : 0;
      const sideSign = /_L(_|$)/i.test(b.name) ? 1 : (/_R(_|$)/i.test(b.name) ? -1 : 0);
      springBones.push({
        bone: b,
        kind,
        tier,
        isSubSeg,
        sideSign,
        restQ: b.quaternion.clone(),
        ax: 0, az: 0, vx: 0, vz: 0,
        phase: i * 0.43 + tier * 0.52
      });
    }
    // Ensure sleeve chains always update parent segment (_00) before child segment (_01)!
    sleeveDrapeBones.sort((a, b) => a.tier - b.tier);

    const ctx = {
      mvEl, scene, needsRender,
      Mat4Ctor, QuatCtor, Vec3Ctor,
      canonMap, activeOrder,
      bindQuatMap, parentRestQCache,
      hipBone, hipRestLocalPos, hipParOrigin, hipBindPos, hipParentMatInv, hipParentQuat, tgtHipH,
      morphMeshes,
      springBones,
      sleeveDrapeBones,
      prevHipX: 0, prevHipY: 0, prevHipYaw: 0,
      smVelX: 0, smVelY: 0, smVelYaw: 0,
      tmpQ1: new QuatCtor(),
      tmpQ2: new QuatCtor(),
      tmpQ3: new QuatCtor(),
      tmpQ4: new QuatCtor(),
      tmpV1: new Vec3Ctor(),
      tmpV2: new Vec3Ctor(),
      tmpV3: new Vec3Ctor(),
      liveQMap: new Map()
    };

    danceRigs.set(mvEl, ctx);
    applyPoseToRig(ctx, state.danceClock, state.danceBlend, 0.016);
    return ctx;
  }

  function applyPoseToRig(ctx, danceTimeSec, danceBlend, dt) {
    const activeData = getActiveDanceJson();
    const standbyObj = standbyBaseData || (activeData && activeData.standby);
    if (!ctx || !activeData || !standbyObj) return;
    const {
      scene, needsRender, canonMap, activeOrder, bindQuatMap, parentRestQCache,
      hipBone, hipRestLocalPos, hipParOrigin, hipBindPos, hipParentMatInv, hipParentQuat, tgtHipH,
      morphMeshes, springBones, sleeveDrapeBones, tmpQ1, tmpQ2, tmpQ3, tmpQ4, tmpV1, tmpV2, tmpV3, liveQMap
    } = ctx;

    const N = activeData.samples;
    const dur = activeData.duration || 8.0;
    const u = (((danceTimeSec % dur) + dur) % dur) / dur;
    const fExact = u * N;
    const i0 = Math.floor(fExact) % N;
    const i1 = (i0 + 1) % N;
    const alpha = fExact - Math.floor(fExact);

    const standbyQ = standbyObj.q;
    const standbyHip = standbyObj.hip;
    const danceQ = activeData.q;
    const danceHip = activeData.hip;

    // 1. Interpolate Hip displacement (Standby Polos <-> Active Dance)
    const h0 = danceHip[i0];
    const h1 = danceHip[i1];
    const dx = standbyHip[0] * (1 - danceBlend) + (h0[0] + (h1[0] - h0[0]) * alpha) * danceBlend;
    const dy = standbyHip[1] * (1 - danceBlend) + (h0[1] + (h1[1] - h0[1]) * alpha) * danceBlend;
    const dz = standbyHip[2] * (1 - danceBlend) + (h0[2] + (h1[2] - h0[2]) * alpha) * danceBlend;

    // Convert pure linear displacement (dx, dy, dz) * tgtHipH into Hip's parent local space -> 0.00mm vertical drift!
    tmpV1.set(dx * tgtHipH, dy * tgtHipH, dz * tgtHipH)
      .applyMatrix4(hipParentMatInv)
      .sub(hipParOrigin);
    hipBone.position.copy(hipRestLocalPos).add(tmpV1);

    // 2. Traverse canonical bones top-down & apply exact World-Space Delta Retargeting!
    liveQMap.clear();
    if (hipBone.parent) liveQMap.set(hipBone.parent, hipParentQuat);

    let liveHipYaw = 0;
    for (let k = 0; k < activeOrder.length; k++) {
      const cname = activeOrder[k];
      const bone = canonMap.get(cname);
      const restQ = bindQuatMap.get(bone);
      if (!bone || !restQ) continue;

      const sq = standbyQ[cname];
      if (sq) tmpQ1.set(sq[0], sq[1], sq[2], sq[3]);
      else tmpQ1.identity();

      if (danceBlend > 0.001 && danceQ[cname]) {
        const dq0 = danceQ[cname][i0];
        const dq1 = danceQ[cname][i1];
        tmpQ2.set(dq0[0], dq0[1], dq0[2], dq0[3]);
        tmpQ3.set(dq1[0], dq1[1], dq1[2], dq1[3]);
        tmpQ2.slerp(tmpQ3, alpha);
        if (danceBlend < 0.999) tmpQ1.slerp(tmpQ2, danceBlend);
        else tmpQ1.copy(tmpQ2);
      }

      if (cname === 'Hip') {
        // Approximate yaw angle in radians from Hip world delta quaternion Y-component
        liveHipYaw = 2.0 * Math.atan2(tmpQ1.y, tmpQ1.w);
      }

      const desWorldQ = tmpQ4.copy(tmpQ1).multiply(restQ).normalize();
      let parWorldQ = null;
      if (bone.parent) {
        parWorldQ = liveQMap.get(bone.parent) || bindQuatMap.get(bone.parent) || parentRestQCache.get(bone.parent);
      }

      if (parWorldQ) {
        tmpQ2.copy(parWorldQ).invert().multiply(desWorldQ).normalize();
        bone.quaternion.copy(tmpQ2);
      } else {
        bone.quaternion.copy(desWorldQ);
      }

      const stored = bone._jbLiveQ || (bone._jbLiveQ = new ctx.QuatCtor());
      stored.copy(desWorldQ);
      liveQMap.set(bone, stored);
    }

    // 3. REALISTIC GRAVITY-WEIGHTED SECONDARY SPRING PHYSICS (Subtle, natural Hair, Coat, Skirt & Ribbon sway!)
    if (springBones && springBones.length && dt > 0.0005) {
      const safeDt = Math.min(0.033, dt);
      const rawVelX = Math.max(-1.6, Math.min(1.6, (dx - ctx.prevHipX) / safeDt));
      const rawVelY = Math.max(-1.6, Math.min(1.6, (dy - ctx.prevHipY) / safeDt));
      const rawVelYaw = Math.max(-4.0, Math.min(4.0, (liveHipYaw - ctx.prevHipYaw) / safeDt));
      ctx.prevHipX = dx;
      ctx.prevHipY = dy;
      ctx.prevHipYaw = liveHipYaw;

      // Smooth low-pass velocity filter so cloth & hair never twitch or fly wildly
      const lp = 1.0 - Math.exp(-7.5 * safeDt);
      ctx.smVelX += (rawVelX - ctx.smVelX) * lp;
      ctx.smVelY += (rawVelY - ctx.smVelY) * lp;
      ctx.smVelYaw += (rawVelYaw - ctx.smVelYaw) * lp;
      const velX = ctx.smVelX;
      const velY = ctx.smVelY;
      const velYaw = ctx.smVelYaw;

      const xAxis = tmpV1.set(1, 0, 0);
      const zAxis = tmpV2.set(0, 0, 1);
      const windWave = Math.sin(fxTime * 1.8) * 0.006 + Math.cos(fxTime * 2.9) * 0.004;

      for (let si = 0; si < springBones.length; si++) {
        const sp = springBones[si];
        // Realistic gravity-weighted tuning: small per-bone angles (~4-7 deg) so multi-segment coats/skirts
        // sway naturally (~12-18 deg total at hem) and NEVER flare out like umbrellas!
        let kStiff = 68, dDamp = 11.5, gLat = 0.045, gVert = 0.035, gYaw = 0.024, lim = 0.09;
        if (sp.kind === 'hair') {
          kStiff = 64; dDamp = 10.5; gLat = 0.068; gVert = 0.052; gYaw = 0.034; lim = 0.13;
        } else if (sp.kind === 'cloth') {
          kStiff = 72; dDamp = 13.0; gLat = 0.040; gVert = 0.032; gYaw = 0.022; lim = 0.088;
        } else if (sp.kind === 'ribbon') {
          kStiff = 68; dDamp = 10.8; gLat = 0.062; gVert = 0.046; gYaw = 0.030; lim = 0.115;
        } else if (sp.kind === 'sleeve') {
          kStiff = 76; dDamp = 12.2; gLat = 0.042; gVert = 0.036; gYaw = 0.020; lim = 0.085;
        } else if (sp.kind === 'bust') {
          kStiff = 125; dDamp = 14.5; gLat = 0.014; gVert = 0.038; gYaw = 0.008; lim = 0.042;
        }

        // Gentle root-to-tip taper; scale down bendy-bone sub-segments (_seg01..03) so multi-segment coats stay natural!
        const segMul = sp.isSubSeg ? 0.25 : 1.0;
        const tierAmp = Math.min(1.0, 0.58 + sp.tier * 0.14) * segMul;
        const targetX = (velY * -gVert + windWave * Math.sin(fxTime * 2.2 + sp.phase)) * tierAmp;
        const targetZ = (-velX * gLat - velYaw * gYaw + windWave * Math.cos(fxTime * 1.9 + sp.phase)) * tierAmp;

        const forceX = (targetX - sp.ax) * kStiff - sp.vx * dDamp;
        const forceZ = (targetZ - sp.az) * kStiff - sp.vz * dDamp;
        sp.vx += forceX * safeDt;
        sp.vz += forceZ * safeDt;
        sp.ax = Math.max(-lim, Math.min(lim, sp.ax + sp.vx * safeDt));
        sp.az = Math.max(-lim, Math.min(lim, sp.az + sp.vz * safeDt));

        tmpQ1.setFromAxisAngle(xAxis, sp.ax);
        tmpQ2.setFromAxisAngle(zAxis, sp.az);
        sp.bone.quaternion.copy(sp.restQ).multiply(tmpQ1).multiply(tmpQ2).normalize();
      }
    }

    // 3B. TRUE GRAVITY-DRAPED OVERSIZED SLEEVE PHYSICS (Agnes Tachyon `Sp_El_Sleeve0_*` & kimono sleeves!)
    // Pulls floppy sleeves smoothly toward WORLD DOWN (-Y) + damped inertial sway so cuffs hang like real cloth!
    if (sleeveDrapeBones && sleeveDrapeBones.length && dt > 0.0005) {
      const safeDt = Math.min(0.033, dt);
      scene.updateMatrixWorld(true);
      const gravTgt = tmpV3.set(-ctx.smVelX * 0.42, -1.0, -ctx.smVelYaw * 0.12).normalize();

      for (let si = 0; si < sleeveDrapeBones.length; si++) {
        const sl = sleeveDrapeBones[si];
        const par = sl.bone.parent;
        if (!par) continue;
        par.updateMatrixWorld(false);
        const parWorldQ = tmpQ1;
        par.getWorldQuaternion(parWorldQ);

        // Neutral world orientation & axis of sleeve segment following parent forearm
        const restWorldQ = tmpQ2.copy(parWorldQ).multiply(sl.restQ).normalize();
        const restDirW = tmpV1.copy(sl.localAxis).applyQuaternion(restWorldQ).normalize();

        // Target world direction = blend forearm continuation toward world gravity DOWN (-Y)!
        const drapeAmt = sl.tier === 0 ? 0.56 : 0.72;
        const desDirW = tmpV2.copy(restDirW).lerp(gravTgt, drapeAmt).normalize();

        // Smooth damped spring follow on the world sleeve direction
        if (!sl.hasInitDir) {
          sl.curDirW.copy(desDirW);
          sl.hasInitDir = true;
        } else {
          const kS = 54, dS = 9.5;
          sl.velDirW.x += ((desDirW.x - sl.curDirW.x) * kS - sl.velDirW.x * dS) * safeDt;
          sl.velDirW.y += ((desDirW.y - sl.curDirW.y) * kS - sl.velDirW.y * dS) * safeDt;
          sl.velDirW.z += ((desDirW.z - sl.curDirW.z) * kS - sl.velDirW.z * dS) * safeDt;
          sl.curDirW.x += sl.velDirW.x * safeDt;
          sl.curDirW.y += sl.velDirW.y * safeDt;
          sl.curDirW.z += sl.velDirW.z * safeDt;
          if (sl.curDirW.lengthSq() > 1e-5) sl.curDirW.normalize();
          else sl.curDirW.copy(desDirW);
        }

        // Clamp max bend per segment to ~54 deg so fabric curves smoothly without kinking
        const dot = Math.max(-1, Math.min(1, restDirW.dot(sl.curDirW)));
        const qDeltaW = tmpQ3.setFromUnitVectors(restDirW, sl.curDirW);
        const maxRad = 0.94; // ~54 deg per segment -> ~95 deg smooth cloth droop across 2 segments!
        const ang = Math.acos(dot);
        if (ang > maxRad) {
          tmpQ4.identity().slerp(qDeltaW, maxRad / ang);
          qDeltaW.copy(tmpQ4);
        }

        // Convert world-space gravity drape back into sleeve local quaternion
        const finalWorldQ = tmpQ4.copy(qDeltaW).multiply(restWorldQ).normalize();
        sl.bone.quaternion.copy(parWorldQ).invert().multiply(finalWorldQ).normalize();
        sl.bone.updateMatrixWorld(false);
      }
    }

    // 4. Apply joyful facial morphs (soft calm smile in Standby -> bright smiling/wink/singing in Dance!)
    if (morphMeshes.length && activeData.morphs) {
      const mData = activeData.morphs;
      for (let mi = 0; mi < morphMeshes.length; mi++) {
        const mesh = morphMeshes[mi];
        const dict = mesh.morphTargetDictionary;
        const inf = mesh.morphTargetInfluences;
        for (const mName in mData) {
          const idx = dict[mName];
          if (idx === undefined) continue;
          const arr = mData[mName];
          const vDance = arr[i0] + (arr[i1] - arr[i0]) * alpha;
          const vStandby = (mName === 'にこり') ? 0.28 : 0.0;
          inf[idx] = vStandby * (1 - danceBlend) + vDance * danceBlend;
        }
      }
    }

    if (typeof scene.queueRender === 'function') scene.queueRender();
    else if (needsRender) needsRender();
  }

  /* ========================================================================
     2. STANDARD ROSTER & SETUP PICKER FLOW
     ======================================================================== */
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

    const allKeys = Object.keys(stdModels);
    if (allKeys.length) {
      state.slotKeys = state.slotKeys.map((k, i) => stdModels[k] ? k : allKeys[i % allKeys.length]);
    }
  }

  function loadSavedYouTubeTracks() {
    try {
      const saved = JSON.parse(localStorage.getItem(YT_STORE_KEY) || '[]');
      if (Array.isArray(saved) && saved.length) {
        saved.forEach((t) => {
          if (t && t.videoId && !tracks.some((x) => x.videoId === t.videoId)) {
            tracks.unshift({
              id: 'yt_' + t.videoId,
              type: 'youtube',
              videoId: t.videoId,
              title: t.title || `YouTube (${t.videoId})`,
              artist: 'YouTube Audio',
              bpm: 126,
              cover: `https://i.ytimg.com/vi/${t.videoId}/hqdefault.jpg`,
              vibe: 'YouTube'
            });
          }
        });
      }
    } catch (_) {}
  }

  function saveYouTubeTracksToStorage() {
    try {
      const yts = tracks.filter((t) => t.type === 'youtube').map((t) => ({ videoId: t.videoId, title: t.title }));
      localStorage.setItem(YT_STORE_KEY, JSON.stringify(yts.slice(0, 12)));
    } catch (_) {}
  }

  function getViewerEls() { return [qs('jbMv0'), qs('jbMv1'), qs('jbMv2')]; }
  function getSlotEls() { return [qs('jbSlot0'), qs('jbSlot1'), qs('jbSlot2')]; }
  function getDancerWraps() { return [qs('jbWrap0'), qs('jbWrap1'), qs('jbWrap2')]; }
  function getVisibleSlotCount() { return state.formation === 'solo' ? 1 : (state.formation === 'trio' ? 3 : 2); }
  function getCurrentTrack() { return tracks[state.trackIdx] || tracks[0]; }

  function applyStandardBadgeCount() {
    const outfitCount = Object.keys(stdModels).length;
    const badge = qs('jbStdRosterBadge');
    if (badge) badge.textContent = `★ ${stdChars.length} STANDARD UMAS • ${outfitCount} OUTFITS (V7.2–V7.5)`;
    const sBadge = qs('jbSetupStdBadge');
    if (sBadge) sBadge.textContent = `${stdChars.length} Standard V7.2–V7.5`;
  }

  function renderSetupPicker() {
    const slotsWrap = qs('jbSetupSlotsRow');
    const grid = qs('jbSetupUmaGrid');
    const count = getVisibleSlotCount();
    if (state.activeSlot >= count) state.activeSlot = 0;

    document.querySelectorAll('#jbSetupFormBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-form') === state.formation);
    });

    if (slotsWrap) {
      slotsWrap.innerHTML = '';
      const nums = ['① Left', '② Right', '③ Center'];
      for (let i = 0; i < count; i++) {
        const m = stdModels[state.slotKeys[i]];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jb-setup-slot-btn' + (i === state.activeSlot ? ' active' : '');
        btn.textContent = `${nums[i]}: ${m ? m.charName : 'Pilih Uma'}`;
        btn.addEventListener('click', () => {
          state.activeSlot = i;
          renderSetupPicker();
        });
        slotsWrap.appendChild(btn);
      }
    }

    if (grid) {
      grid.innerHTML = '';
      const curModel = stdModels[state.slotKeys[state.activeSlot]];
      const curCharId = curModel ? curModel.charId : '';
      stdChars.forEach((ch) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'jb-setup-uma-btn' + (ch.charId === curCharId ? ' active' : '');
        btn.innerHTML = `<strong>${ch.charName}</strong><small>${ch.version} • ${ch.keys.length} Outfit • Polos</small>`;
        btn.addEventListener('click', () => {
          state.slotKeys[state.activeSlot] = ch.keys[0];
          // Auto-advance slot in Duo/Trio setup for super smooth picking!
          if (count > 1 && state.activeSlot < count - 1) {
            state.activeSlot += 1;
          }
          renderSetupPicker();
        });
        grid.appendChild(btn);
      });
    }
  }

  function enterStageFromSetup() {
    state.setupOpen = false;
    state.hasEnteredStage = true;
    // Always start in POLOS & STANDBY DIEM until user clicks a dance button!
    state.activeDance = 'standby';
    state.danceBlend = 0.0;
    state.groove = 'off';
    const overlay = qs('jbSetupOverlay');
    if (overlay) overlay.classList.add('is-hidden');
    applyBackdropAndFxUI();
    syncDanceButtonsUI();
    syncFormationAndSlots();
    toast('✨ Uma tampil polos & standby! Pencet 💃 Peak Joy buat mulai dance!');
  }

  function openSetupPicker() {
    state.setupOpen = true;
    const overlay = qs('jbSetupOverlay');
    if (overlay) overlay.classList.remove('is-hidden');
    renderSetupPicker();
  }

  function syncDanceButtonsUI() {
    document.querySelectorAll('#jbDanceBtns .jb-chip-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-dance') === state.activeDance);
    });
    updateReelHudPill();
  }

  function setDanceMode(danceId) {
    state.activeDance = danceId;
    if (danceId !== 'standby' && DANCE_FILES[danceId]) {
      state.danceClock = 0.0;
      const meta = DANCE_FILES[danceId];
      loadUniversalDanceData(danceId).then(() => {
        getViewerEls().forEach((mv, idx) => {
          if (idx < getVisibleSlotCount() && mv && !danceRigs.has(mv)) {
            initUniversalDanceRig(mv);
          }
        });
      });
      toast(`${meta.label} dimulai — sinkron, 100% polos & fisika aktif!`);
    } else {
      state.groove = 'off';
      applyBackdropAndFxUI();
      toast('🧍 Mode Standby Polos (Diem)');
    }
    syncDanceButtonsUI();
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
      // Only load heavy 3D GLBs once user has entered the stage (or picked from drawer)
      if (mv && visible && m && state.hasEnteredStage) {
        const curSrc = mv.getAttribute('src') || '';
        if (curSrc !== m.url) {
          danceRigs.delete(mv);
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
    const danceMeta = DANCE_FILES[state.activeDance];
    const danceLabel = danceMeta ? danceMeta.label : '🧍 Standby Polos';
    if (topBadge) {
      topBadge.textContent = `${bgMeta.emoji} ${bgMeta.name} • ${danceLabel}`;
    }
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
        <div class="jb-uma-card__sub">${ch.keys.length} ${ch.keys.length === 1 ? 'Outfit' : 'Outfits'} • Polos Ready</div>
      `;
      btn.addEventListener('click', () => {
        state.slotKeys[state.activeSlot] = ch.keys[0];
        if (!state.hasEnteredStage) {
          enterStageFromSetup();
        } else {
          syncFormationAndSlots();
        }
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
        if (!state.hasEnteredStage) enterStageFromSetup();
        else syncFormationAndSlots();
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
        state.setupOpen = false;
        state.hasEnteredStage = true;
        qs('jbSetupOverlay')?.classList.add('is-hidden');
        applyBackdropAndFxUI();
        syncFormationAndSlots();
        spawnConfettiBurst(60);
        toast(`✨ Loaded ${p.label} (Polos)!`);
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
     3. AUDIO ENGINE + YOUTUBE IFRAME PLAYER API
     ======================================================================== */
  function extractYouTubeId(raw) {
    const str = String(raw || '').trim();
    if (!str) return null;
    if (/^[a-zA-Z0-9_-]{11}$/.test(str)) return str;
    const patterns = [
      /(?:youtube\.com\/watch\?.*v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/|music\.youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/i
    ];
    for (const re of patterns) {
      const m = str.match(re);
      if (m) return m[1];
    }
    return null;
  }

  function ensureYouTubeApi() {
    if (window.YT && window.YT.Player) {
      initYouTubePlayer();
      return;
    }
    if (ytApiLoaded) return;
    ytApiLoaded = true;
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === 'function') prevReady();
      initYouTubePlayer();
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }

  function initYouTubePlayer() {
    if (ytPlayer || !window.YT || !window.YT.Player) return;
    const host = qs('jbYtPlayerHost');
    if (!host) return;
    ytPlayer = new window.YT.Player('jbYtPlayerHost', {
      height: '124',
      width: '220',
      videoId: ytPendingVideoId || '',
      playerVars: {
        autoplay: 1,
        controls: 1,
        rel: 0,
        modestbranding: 1,
        loop: 1,
        playsinline: 1
      },
      events: {
        onReady: () => {
          ytPlayerReady = true;
          try { ytPlayer.setVolume(Math.round(state.volume * 100)); } catch (_) {}
          if (ytPendingVideoId) {
            const vid = ytPendingVideoId;
            ytPendingVideoId = null;
            playYouTubeVideo(vid);
          }
        },
        onStateChange: (ev) => {
          if (!window.YT || !window.YT.PlayerState) return;
          if (ev.data === window.YT.PlayerState.ENDED) {
            try { ytPlayer.seekTo(0); ytPlayer.playVideo(); } catch (_) {}
          } else if (ev.data === window.YT.PlayerState.PLAYING) {
            state.isPlaying = true;
            syncMusicDeckUI();
          } else if (ev.data === window.YT.PlayerState.PAUSED) {
            const cur = getCurrentTrack();
            if (cur && cur.type === 'youtube') {
              state.isPlaying = false;
              syncMusicDeckUI();
            }
          }
        }
      }
    });
  }

  function playYouTubeVideo(videoId) {
    const wrap = qs('jbYtPlayerWrap');
    if (wrap) wrap.classList.add('is-active');
    if (audioEl && !audioEl.paused) {
      try { audioEl.pause(); } catch (_) {}
    }
    const globalBgm = qs('bg-music');
    if (globalBgm && !globalBgm.paused) {
      try { globalBgm.pause(); } catch (_) {}
    }

    if (!ytPlayerReady || !ytPlayer) {
      ytPendingVideoId = videoId;
      ensureYouTubeApi();
      state.isPlaying = true;
      renderTrackList();
      return;
    }
    try {
      ytPlayer.loadVideoById(videoId);
      ytPlayer.setVolume(Math.round(state.volume * 100));
      ytPlayer.playVideo();
      state.isPlaying = true;
      renderTrackList();
      spawnMusicNoteBurst(8);
    } catch (_) {}
  }

  function pauseYouTubeVideo() {
    if (ytPlayerReady && ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
      try { ytPlayer.pauseVideo(); } catch (_) {}
    }
  }

  function addAndPlayYouTubeFromInput() {
    const urlInput = qs('jbYtUrlInput');
    const titleInput = qs('jbYtTitleInput');
    const statusEl = qs('jbYtStatusBadge');
    const rawUrl = urlInput ? urlInput.value.trim() : '';
    const customTitle = titleInput ? titleInput.value.trim() : '';
    const videoId = extractYouTubeId(rawUrl);

    if (!videoId) {
      if (statusEl) statusEl.textContent = '⚠️ Link YouTube tidak valid! Contoh: https://youtu.be/dQw4w9WgXcQ';
      toast('⚠️ Paste link YouTube yang valid (youtube.com / youtu.be)!');
      return;
    }

    const existingIdx = tracks.findIndex((t) => t.videoId === videoId);
    const thumbUrl = `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    if (existingIdx !== -1) {
      if (customTitle) tracks[existingIdx].title = customTitle;
      selectJukeboxTrack(existingIdx, true);
      if (statusEl) statusEl.textContent = `✅ Memutar YouTube: ${tracks[existingIdx].title}`;
      return;
    }

    const newTrack = {
      id: 'yt_' + videoId,
      type: 'youtube',
      videoId,
      title: customTitle || `YouTube Music (${videoId})`,
      artist: 'YouTube Audio',
      bpm: 126,
      cover: thumbUrl,
      vibe: 'YouTube'
    };
    tracks.unshift(newTrack);
    saveYouTubeTracksToStorage();
    selectJukeboxTrack(0, true);
    if (urlInput) urlInput.value = '';
    if (titleInput) titleInput.value = '';
    if (statusEl) statusEl.textContent = `✅ YouTube aktif! Cover Jukebox & HUD otomatis terpasang.`;
    toast(`▶️ Memutar lagu YouTube di Uma Jukebox!`);

    // Fetch real YouTube video title via noembed.com if user left title blank
    if (!customTitle) {
      fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`)
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data && data.title) {
            newTrack.title = data.title;
            if (data.author_name) newTrack.artist = data.author_name;
            saveYouTubeTracksToStorage();
            renderTrackList();
            if (statusEl) statusEl.textContent = `✅ Memutar: ${data.title}`;
          }
        })
        .catch(() => {});
    }
  }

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
      const icon = t.type === 'youtube' ? '▶️' : (idx === state.trackIdx && state.isPlaying ? '🔊' : '♪');
      btn.textContent = `${icon} ${t.title}`;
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
    const quickMusicBtn = qs('jbQuickMusicToggleBtn');
    const coverImg = qs('jbAlbumCoverImg');
    const jbUnit = qs('jbCenterMachine');
    const playOverlay = qs('jbPlayOverlayIcon');

    if (titleEl && tr) titleEl.textContent = tr.title;
    if (subEl && tr) subEl.textContent = `${tr.artist} • ${tr.bpm} BPM • ${tr.vibe}`;
    if (playBtn) playBtn.textContent = state.isPlaying ? '⏸ Pause' : '▶ Play';
    if (quickMusicBtn) {
      quickMusicBtn.textContent = state.isPlaying ? '⏸ Pause Musik' : '▶ Play Musik';
      quickMusicBtn.classList.toggle('active', state.isPlaying);
    }
    if (playOverlay) playOverlay.textContent = state.isPlaying ? '⏸' : '▶';
    if (coverImg && tr) coverImg.src = tr.cover || '1.png';
    if (jbUnit) jbUnit.classList.toggle('is-playing', state.isPlaying);
    updateReelHudPill();
  }

  function selectJukeboxTrack(idx, autoPlay) {
    state.trackIdx = (idx + tracks.length) % tracks.length;
    const tr = getCurrentTrack();
    if (!tr) return;

    if (tr.type === 'youtube') {
      if (autoPlay || state.isPlaying) {
        playYouTubeVideo(tr.videoId);
      } else {
        renderTrackList();
      }
      return;
    }

    // Standard local/built-in audio track
    pauseYouTubeVideo();
    qs('jbYtPlayerWrap')?.classList.remove('is-active');
    ensureAudioSetup();
    if (audioEl) {
      audioEl.src = tr.src;
      if (autoPlay || state.isPlaying) {
        playJukeboxAudio();
      } else {
        renderTrackList();
      }
    }
  }

  function playJukeboxAudio() {
    const tr = getCurrentTrack();
    if (!tr) return;
    if (tr.type === 'youtube') {
      playYouTubeVideo(tr.videoId);
      return;
    }
    pauseYouTubeVideo();
    ensureAudioSetup();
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
    pauseYouTubeVideo();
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
     4. FUN TOYS & TAP REACTIONS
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
     5. 60FPS MAIN LOOP (UNIVERSAL BLENDER DANCE + DUAL-CANVAS CONCERT FX)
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

    if (state.isPlaying && tr && tr.type === 'audio' && analyser && freqData) {
      try {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        const bins = Math.min(10, freqData.length);
        for (let i = 0; i < bins; i++) sum += freqData[i];
        const avg = sum / (bins * 255);
        if (avg > 0.02) return Math.min(1, avg * 1.45);
      } catch (_) {}
    }
    return state.isPlaying ? synthPulse * 0.85 : (state.activeDance === 'PeakJoy' ? synthPulse * 0.55 : synthPulse * 0.22);
  }

  function drawDiscoBall(ctx, w, t, beat) {
    const cx = w * 0.5;
    const cy = 54;
    const R = Math.min(34, Math.max(22, w * 0.042));

    ctx.save();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.72)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - R);
    ctx.stroke();

    const glow = ctx.createRadialGradient(cx, cy, R * 0.4, cx, cy, R * 2.4);
    glow.addColorStop(0, `rgba(255, 255, 255, ${0.32 + beat * 0.25})`);
    glow.addColorStop(0.5, 'rgba(244, 114, 182, 0.16)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 2.4, 0, Math.PI * 2);
    ctx.fill();

    const sph = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    sph.addColorStop(0, '#ffffff');
    sph.addColorStop(0.45, '#cbd5e1');
    sph.addColorStop(1, '#334155');
    ctx.fillStyle = sph;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.clip();

    const rows = 6, cols = 10;
    const tileColors = ['#ffffff', '#e0f2fe', '#fbcfe8', '#fef08a', '#94a3b8'];
    for (let r = 0; r < rows; r++) {
      const y = cy - R + (r / rows) * (R * 2);
      const tileH = (R * 2) / rows - 1;
      for (let c = 0; c < cols; c++) {
        const ang = (c / cols) * Math.PI * 2 + t * 0.9;
        if (Math.cos(ang) < -0.1) continue;
        const x = cx + Math.sin(ang) * R * 0.96 - 4;
        const shimmer = 0.35 + 0.65 * Math.pow(Math.max(0, Math.sin(ang * 2 + r * 1.1 + t * 2.4)), 2);
        ctx.fillStyle = tileColors[(r * 3 + c) % tileColors.length];
        ctx.globalAlpha = shimmer * 0.85;
        ctx.fillRect(x, y, 7, tileH);
      }
    }
    ctx.restore();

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

    // 1. Step Universal 60fps Blender Dance (Standby Polos <-> Active Dance smooth SLERP!) + Live Spring Physics!
    const isDancing = (state.activeDance !== 'standby' && !!DANCE_FILES[state.activeDance]);
    const targetBlend = isDancing ? 1.0 : 0.0;
    const blendSpeed = 2.8;
    if (state.danceBlend < targetBlend) state.danceBlend = Math.min(1.0, state.danceBlend + dt * blendSpeed);
    else if (state.danceBlend > targetBlend) state.danceBlend = Math.max(0.0, state.danceBlend - dt * blendSpeed);

    const activeData = getActiveDanceJson();
    if (state.danceBlend > 0.001) {
      const tr = getCurrentTrack();
      const baseBpm = (activeData && activeData.bpm) || 120;
      const speedScale = state.isPlaying && tr ? Math.max(0.85, Math.min(1.22, (tr.bpm || baseBpm) / baseBpm)) : 1.0;
      state.danceClock += dt * speedScale;
    }

    if (activeData && state.hasEnteredStage) {
      const viewers = getViewerEls();
      const count = getVisibleSlotCount();
      for (let i = 0; i < count; i++) {
        const mv = viewers[i];
        const rig = mv ? danceRigs.get(mv) : null;
        if (rig) {
          applyPoseToRig(rig, state.danceClock, state.danceBlend, dt);
        }
      }
    }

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

    // 2. Update Jukebox Equalizer Bars & Beat Pulse
    const eqBars = document.querySelectorAll('#jbEqBars .jb-eq-bar');
    eqBars.forEach((bar, idx) => {
      let val = 0.22 + currentBeatEnergy * 0.78 * Math.abs(Math.sin(fxTime * 7.5 + idx * 0.78));
      const tr = getCurrentTrack();
      if (state.isPlaying && tr && tr.type === 'audio' && analyser && freqData && freqData.length > idx * 2) {
        val = Math.max(0.18, freqData[idx * 2] / 255);
      }
      bar.style.height = `${Math.round(4 + val * 18)}px`;
    });

    const jbUnit = qs('jbCenterMachine');
    if (jbUnit && state.showJukebox) {
      const s = 1 + currentBeatEnergy * (state.isPlaying || state.activeDance === 'PeakJoy' ? 0.045 : 0.01);
      jbUnit.style.transform = `scale(${s.toFixed(4)})`;
    }

    const floorGlow = qs('jbFloorGlow');
    if (floorGlow && state.fx.floorGlow) {
      const fs = 1 + currentBeatEnergy * 0.055;
      floorGlow.style.transform = `translateX(-50%) scale(${fs.toFixed(4)})`;
    }

    // 3. Optional extra stage wrapper bounce & Launch Hop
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
      const phaseSign = (i === 1) ? -1 : 1;
      if (state.groove === 'bounce') {
        const b = Math.abs(Math.sin(beatRad * 0.5));
        ty = -b * (8 + currentBeatEnergy * 12);
        scY = 1 + (b - 0.5) * 0.03;
      } else if (state.groove === 'groove') {
        const sway = Math.sin(beatRad * 0.5);
        const hop = Math.abs(Math.sin(beatRad));
        tx = sway * 10 * phaseSign;
        ty = -hop * (8 + currentBeatEnergy * 10);
        rot = sway * 2.2 * phaseSign;
      } else if (state.groove === 'party') {
        const sway = Math.sin(beatRad * 0.5);
        const hop = Math.pow(Math.abs(Math.sin(beatRad)), 0.75);
        tx = sway * 14 * phaseSign;
        ty = -hop * (16 + currentBeatEnergy * 14);
        rot = sway * 3.6 * phaseSign;
      }
      ty += launchY;
      wrap.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scX.toFixed(4)}, ${scY.toFixed(4)})`;
    }

    // 4. Background FX Canvas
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
      bg.save();
      const dotCols = ['#fbcfe8', '#7dd3fc', '#fef08a', '#d8b4fe', '#ffffff'];
      for (let i = 0; i < 28; i++) {
        const px = ((i * 73 + fxTime * (34 + (i % 4) * 12)) % (w + 40)) - 20;
        const py = 50 + ((i * 41) % Math.max(80, h * 0.68)) + Math.sin(fxTime * 1.8 + i) * 12;
        bg.fillStyle = dotCols[i % dotCols.length];
        bg.globalAlpha = 0.16 + 0.28 * Math.abs(Math.sin(fxTime * 2.5 + i));
        bg.beginPath();
        bg.arc(px, py, 2.2 + (i % 3) * 1.4, 0, Math.PI * 2);
        bg.fill();
      }
      bg.restore();
    }

    // 5. Foreground FX Canvas
    fg.clearRect(0, 0, w, h);

    if (state.fx.disco) drawDiscoBall(fg, w, fxTime, currentBeatEnergy);

    if (state.fx.notes) {
      noteSpawnAccum += dt * (state.isPlaying || state.activeDance === 'PeakJoy' ? 3.8 : 1.1);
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
        if (n.life <= 0 || n.y < -30) { notesPool.splice(i, 1); continue; }
        fg.globalAlpha = Math.min(1, n.life * 1.4);
        fg.font = `900 ${Math.round(n.size)}px sans-serif`;
        fg.shadowColor = n.color;
        fg.shadowBlur = 14;
        fg.fillStyle = n.color;
        fg.fillText(n.glyph, n.x, n.y);
      }
      fg.restore();
    }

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
        if (c.life <= 0 || c.y > h + 24) { confettiPool.splice(i, 1); continue; }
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
     6. SNAPSHOT PNG & WEBM VIDEO COMPOSITOR
     ======================================================================== */
  function compositeStageToCanvas(outCanvas) {
    const vp = qs('jbViewport');
    const bgCanvas = qs('jbBgFxCanvas');
    const fgCanvas = qs('jbFgFxCanvas');
    if (!vp || !outCanvas) return;
    const w = outCanvas.width;
    const h = outCanvas.height;
    const ctx = outCanvas.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (state.backdrop === 'raceday') {
      grad.addColorStop(0, '#6ec9ff'); grad.addColorStop(0.64, '#dcf5ff');
      grad.addColorStop(0.645, '#4fb94c'); grad.addColorStop(1, '#2f9639');
    } else if (state.backdrop === 'winter') {
      grad.addColorStop(0, '#06132b'); grad.addColorStop(0.6, '#0e2447'); grad.addColorStop(1, '#081529');
    } else if (state.backdrop === 'karaoke') {
      grad.addColorStop(0, '#120624'); grad.addColorStop(0.55, '#200a3d'); grad.addColorStop(1, '#0b071c');
    } else if (state.backdrop === 'live') {
      grad.addColorStop(0, '#0f102c'); grad.addColorStop(0.55, '#24184e'); grad.addColorStop(1, '#090d1e');
    } else {
      grad.addColorStop(0, '#070917'); grad.addColorStop(0.56, '#10142d'); grad.addColorStop(1, '#070914');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, w, h);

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
          ctx.drawImage(mvCanvas, (r.left - vpRect.left) * scaleX, (r.top - vpRect.top) * scaleY, r.width * scaleX, r.height * scaleY);
        }
      } catch (_) {}
    }

    if (fgCanvas) ctx.drawImage(fgCanvas, 0, 0, w, h);

    if (state.showHudPill) {
      const l1 = qs('jbReelHudLine1')?.textContent || '';
      const l2 = qs('jbReelHudLine2')?.textContent || '';
      const pillW = Math.min(w - 48, 520), pillH = 54;
      const px = (w - pillW) * 0.5, py = h - pillH - 18;
      ctx.save();
      ctx.fillStyle = 'rgba(9, 12, 26, 0.8)';
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(px, py, pillW, pillH, 16);
      ctx.fill(); ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff'; ctx.font = '800 14px Raleway, sans-serif';
      ctx.fillText(l1, w * 0.5, py + 23);
      ctx.fillStyle = '#f9a8d4'; ctx.font = '700 12.5px Raleway, sans-serif';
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
    recordedChunks = [];

    try {
      const stream = recordCanvas.captureStream(30);
      mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      mediaRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(recordedChunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = `uma-jukebox-reel-${Date.now()}.webm`; a.click();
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
        if (sec >= 30) { toggleRecordWebm(); return; }
        recordRaf = requestAnimationFrame(pump);
      };
      pump();
      toast('🎥 Recording WebM clip (max 30s)...');
    } catch (_) {
      toast('⚠️ Could not start WebM recording.');
    }
  }

  /* ========================================================================
     7. DAILY UMA ROLL MODE (UMADLE DAILY TICKET — STRICTLY STANDARD UMAS!)
     ======================================================================== */
  function getTodayKey() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  function hashSeed(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }

  function seededRand(seed) {
    let s = seed >>> 0;
    return () => { s = (Math.imul(1664525, s) + 1013904223) >>> 0; return s / 4294967296; };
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
    const pickedTrackIdx = Math.floor(rand() * tracks.length);

    const sUma = Math.round(145 + rand() * 85);
    const sTempo = Math.round(125 + rand() * 75);
    const sSong = Math.round(120 + rand() * 80);
    const sPers = Math.round(115 + rand() * 75);
    const sStyle = Math.round(110 + rand() * 70);
    const total = Math.min(1000, sUma + sTempo + sSong + sPers + sStyle);
    const rank = total >= 900 ? 'SS+' : total >= 820 ? 'S' : total >= 740 ? 'A+' : total >= 660 ? 'A' : 'B+';

    return {
      isDaily,
      dateKey: getTodayKey(),
      modelKey: pickedKey,
      partnerKey,
      backdrop: pickedBg,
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
    const ver = parseStdVersion(m.url) || 'V7.2';

    const mv = qs('jbDailyMv');
    if (mv) { mv.setAttribute('src', m.url); mv.setAttribute('alt', m.label); }
    const barLabel = qs('jbDailyModelLabel');
    if (barLabel) barLabel.textContent = `⭐ ${m.charName} • ${m.outfitName} (${ver})`;
    const scoreEl = qs('jbTicketScore');
    if (scoreEl) scoreEl.textContent = String(res.total);
    const rankEl = qs('jbTicketRank');
    if (rankEl) rankEl.textContent = res.rank;
    const tagEl = qs('jbTicketModeTag');
    if (tagEl) tagEl.textContent = res.isDaily ? `DAILY TICKET • ${res.dateKey}` : 'FREE REROLL TICKET';

    const cUma = qs('jbComboUma'), cOutfit = qs('jbComboOutfit'), cStage = qs('jbComboStage'), cTrack = qs('jbComboTrack');
    if (cUma) cUma.textContent = `${m.charName} (${ver})`;
    if (cOutfit) cOutfit.textContent = m.outfitName;
    if (cStage) cStage.textContent = `${bgM.emoji} ${bgM.name} · Peak Joy`;
    if (cTrack) cTrack.textContent = `♪ ${tr.title}`;

    const barsWrap = qs('jbScoreBars');
    if (barsWrap) {
      barsWrap.innerHTML = '';
      res.breakdown.forEach((item) => {
        const pct = Math.min(100, Math.round((item.val / item.max) * 100));
        const row = document.createElement('div');
        row.className = 'jb-sbar-row';
        row.innerHTML = `
          <div class="jb-sbar-top"><span>${item.label}</span><span>${item.val} / ${item.max}</span></div>
          <div class="jb-sbar-track"><div class="jb-sbar-fill" style="width:${pct}%"></div></div>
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
      renderDailyResult(computeRollFromSeed(Math.floor(Math.random() * 0xffffffff), false));
      toast('✨ Rolled a fresh Standard Uma combo!');
      return;
    }

    const res = computeRollFromSeed(hashSeed('UMA_JUKEBOX_DAILY_' + today), true);
    let streak = 1;
    if (saved && saved.lastDate) {
      if (saved.lastDate === today) streak = saved.streak || 1;
      else {
        const diffDays = Math.round((new Date(today + 'T00:00:00') - new Date(saved.lastDate + 'T00:00:00')) / 86400000);
        streak = diffDays === 1 ? (saved.streak || 0) + 1 : 1;
      }
    }
    try { localStorage.setItem(storeKey, JSON.stringify({ lastDate: today, streak })); } catch (_) {}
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
     8. EVENT BINDING & LIFECYCLE
     ======================================================================== */
  function openDrawerTab(tabName) {
    document.querySelectorAll('#jbDrawerTabs .jb-tab-btn').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-jbtab') === tabName);
    });
    document.querySelectorAll('#jbDrawer .jb-tab-pane').forEach((p) => {
      p.classList.toggle('active', p.getAttribute('data-jbpane') === tabName);
    });
  }

  function bindEvents() {
    // Model-Viewer load hook: strip props 100% POLOS + bind universal rig in Standby Diem!
    getViewerEls().forEach((mv, idx) => {
      if (!mv) return;
      mv.addEventListener('load', () => {
        loadUniversalDanceData().then(() => {
          initUniversalDanceRig(mv);
        });
      });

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

    // Setup Overlay controls
    document.querySelectorAll('#jbSetupFormBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.formation = btn.getAttribute('data-form') || 'duo';
        renderSetupPicker();
      });
    });
    qs('jbStartStageBtn')?.addEventListener('click', enterStageFromSetup);
    qs('jbReopenSetupBtn')?.addEventListener('click', openSetupPicker);

    // Quick Dance Action Bar (Diem Standby <-> Peak Joy Dance!)
    document.querySelectorAll('#jbDanceBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!state.hasEnteredStage) enterStageFromSetup();
        const danceId = btn.getAttribute('data-dance') || 'standby';
        setDanceMode(danceId);
      });
    });
    qs('jbQuickMusicToggleBtn')?.addEventListener('click', toggleJukeboxAudio);
    qs('jbQuickYtShortcutBtn')?.addEventListener('click', () => {
      openDrawerTab('music');
      qs('jbYtUrlInput')?.focus();
    });

    // Mode Switch: Free Stage vs Daily Uma Roll
    document.querySelectorAll('#jbModeSwitch .jb-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-jbmode') || 'free';
        state.pageMode = mode;
        document.querySelectorAll('#jbModeSwitch .jb-mode-btn').forEach((b) => b.classList.toggle('active', b === btn));
        const freePane = qs('jbFreePane');
        const dailyPane = qs('jbDailyPane');
        if (freePane) freePane.style.display = mode === 'free' ? '' : 'none';
        if (dailyPane) dailyPane.style.display = mode === 'daily' ? '' : 'none';
        if (mode === 'daily' && !currentDailyResult) loadOrRollDaily(false);
      });
    });

    document.querySelectorAll('#jbRatioBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.ratio = btn.getAttribute('data-ratio') || 'wide';
        applyBackdropAndFxUI();
        setTimeout(resizeFxCanvases, 340);
      });
    });

    qs('jbHideUiBtn')?.addEventListener('click', () => {
      state.cleanUi = !state.cleanUi;
      applyBackdropAndFxUI();
      if (state.cleanUi) toast('👁️ Clean Record Mode ON — hover top-right to exit');
    });
    qs('jbExitCleanBtn')?.addEventListener('click', () => {
      state.cleanUi = false;
      applyBackdropAndFxUI();
    });

    document.querySelectorAll('#jbDrawerTabs .jb-tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => openDrawerTab(btn.getAttribute('data-jbtab') || 'umas'));
    });

    document.querySelectorAll('#jbFormationBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.formation = btn.getAttribute('data-form') || 'duo';
        if (state.setupOpen) renderSetupPicker();
        syncFormationAndSlots();
      });
    });

    document.querySelectorAll('#jbSlotSelectBtns .jb-chip-btn, .jb-slot-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeSlot = Number(btn.getAttribute('data-slot')) || 0;
        syncFormationAndSlots();
      });
    });

    // Legacy Animation buttons in drawer (if clicked, switch back to standby/PeakJoy or play clip)
    document.querySelectorAll('#jbAnimBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const anim = btn.getAttribute('data-anim') || 'Idle';
        if (anim === 'Cheer') {
          setDanceMode('PeakJoy');
        } else {
          setDanceMode('standby');
        }
        document.querySelectorAll('#jbAnimBtns .jb-chip-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    document.querySelectorAll('#jbBackdropBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.backdrop = btn.getAttribute('data-bg') || 'disco';
        if (state.backdrop === 'winter') state.fx.snow = true;
        applyBackdropAndFxUI();
      });
    });

    qs('jbToggleMachineBtn')?.addEventListener('click', () => {
      state.showJukebox = !state.showJukebox;
      applyBackdropAndFxUI();
      syncFormationAndSlots();
    });
    qs('jbToggleHudBtn')?.addEventListener('click', () => {
      state.showHudPill = !state.showHudPill;
      applyBackdropAndFxUI();
    });

    qs('jbCenterMachine')?.addEventListener('click', () => {
      toggleJukeboxAudio();
      spawnMusicNoteBurst(7);
    });

    document.querySelectorAll('#jbFxToggleBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-fx');
        if (key && key in state.fx) {
          state.fx[key] = !state.fx[key];
          applyBackdropAndFxUI();
        }
      });
    });

    document.querySelectorAll('#jbGrooveBtns .jb-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.groove = btn.getAttribute('data-groove') || 'off';
        applyBackdropAndFxUI();
      });
    });

    qs('jbToyConfetti')?.addEventListener('click', () => spawnConfettiBurst(110));
    qs('jbToyQuake')?.addEventListener('click', triggerStageQuake);
    qs('jbToyLaunch')?.addEventListener('click', () => { triggerSlotHop(-1, 1.15); spawnMusicNoteBurst(8); });
    qs('jbToySyncCheer')?.addEventListener('click', () => { setDanceMode('PeakJoy'); spawnConfettiBurst(60); });
    qs('jbToySyncWink')?.addEventListener('click', () => { setDanceMode('PeakJoy'); state.danceClock = 1.65; });
    qs('jbToySyncReset')?.addEventListener('click', () => {
      state.danceClock = 0.0;
      toast('🔄 Synced all dancers to Beat 0!');
    });

    // Music Deck & YouTube Loader
    qs('jbPlayPauseBtn')?.addEventListener('click', toggleJukeboxAudio);
    qs('jbPrevTrackBtn')?.addEventListener('click', () => selectJukeboxTrack(state.trackIdx - 1, true));
    qs('jbNextTrackBtn')?.addEventListener('click', () => selectJukeboxTrack(state.trackIdx + 1, true));
    qs('jbVolRange')?.addEventListener('input', (e) => {
      state.volume = Math.max(0, Math.min(1, Number(e.target.value) || 0.7));
      if (audioEl) audioEl.volume = state.volume;
      if (ytPlayerReady && ytPlayer && typeof ytPlayer.setVolume === 'function') {
        try { ytPlayer.setVolume(Math.round(state.volume * 100)); } catch (_) {}
      }
    });

    qs('jbYtAddBtn')?.addEventListener('click', addAndPlayYouTubeFromInput);
    qs('jbYtUrlInput')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); addAndPlayYouTubeFromInput(); }
    });

    qs('jbUploadAudioInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const niceTitle = file.name.replace(/\.[^.]+$/, '');
      tracks.unshift({
        id: 'custom_' + Date.now(),
        type: 'audio',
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

    qs('jbUploadCoverInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const url = URL.createObjectURL(file);
      const tr = getCurrentTrack();
      if (tr) tr.cover = url;
      syncMusicDeckUI();
      toast('🖼️ Updated Jukebox Album Cover!');
    });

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

    qs('jbSnapBtn')?.addEventListener('click', exportSnapshotPng);
    qs('jbRecordBtn')?.addEventListener('click', toggleRecordWebm);
    qs('jbCleanExportBtn')?.addEventListener('click', () => {
      state.cleanUi = true;
      applyBackdropAndFxUI();
      toast('👁️ Clean Record Mode ON — hover top-right to exit');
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
      state.trackIdx = currentDailyResult.trackIdx;
      state.pageMode = 'free';
      state.setupOpen = false;
      state.hasEnteredStage = true;
      state.activeDance = 'standby';
      state.danceBlend = 0.0;
      qs('jbSetupOverlay')?.classList.add('is-hidden');

      document.querySelectorAll('#jbModeSwitch .jb-mode-btn').forEach((b) => {
        b.classList.toggle('active', b.getAttribute('data-jbmode') === 'free');
      });
      const freePane = qs('jbFreePane');
      const dailyPane = qs('jbDailyPane');
      if (freePane) freePane.style.display = '';
      if (dailyPane) dailyPane.style.display = 'none';

      applyBackdropAndFxUI();
      syncDanceButtonsUI();
      syncFormationAndSlots();
      renderTrackList();
      spawnConfettiBurst(100);
      toast('🎤 Sent to Concert Stage (Polos & Standby) — klik 💃 Peak Joy buat joget!');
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
      loadSavedYouTubeTracks();
      loadUniversalDanceData('PeakJoy');
      loadUniversalDanceData('HolidayClub');
      applyStandardBadgeCount();
      renderSetupPicker();
      renderUmaGrid();
      renderPresetsRow();
      renderTrackList();
      bindEvents();
      applyBackdropAndFxUI();
      syncDanceButtonsUI();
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
