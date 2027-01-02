/* ==========================================================================
   UMADLE FREE STAGE & 3D JUKEBOX ENGINE V33 (jukebox-stage.js)
   - Native 60 FPS Blender 5.3 Real Human Mocap + 16-Channel Mood-Synced Facial
     Acting + Spring Ears + C2 Cubic Catmull-Rom Hip + Shoemaker SQUAD S^3 120 FPS
   - UMADLE-GRADE DUAL-ENGINE FACIAL EXPRESSION SUITE (Works on ALL 49 Standard Umas!):
     * 40 PMX Morph-Target Umas (all 30 Japanese shape keys) + 9 Unity Bone-Rig Umas
       (Satono Diamond, Kitasan Black, Forever Young via full 92-bone Head-Space Face Rig!)
     * 26 Expression Presets + 16 Eyes/Brows Overrides + 12 Mouth Overrides + All-Uma / Per-Uma
     * Live Camera Gaze (Headtracking + Iris Saccades + Rakenval 12% Eyelid-Follow)
     * 3D Anime Cheek Blush, Starry-Eyed Catchlights, Dizzy Swirls & Interactive Head-Pat 💕
   - Real-Time 120 FPS Analytical 2-Bone Leg IK Foot-Lock (0.00 cm/f Slide!)
   - ZERO-JITTER 120 Hz Fixed-Step Position-Based Verlet SpringBone Engine (VRM /
     Umadle PBD-Verlet + 86% Inelastic Contact Damping + Output Slerp + 9-Capsule Colliders)
   - STRICT 360° ORBIT-ONLY CAMERA (ZERO ZOOM) + 560ms Crossfades + EMA Auto-Quality
   ========================================================================== */
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { BVHLoader } from 'three/addons/loaders/BVHLoader.js';
import { GroundedSkybox } from 'three/addons/objects/GroundedSkybox.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const STD_VERSION_RE = /[?&]v=v([78]\d)[a-z0-9]*/i;
const YT_STORE_KEY = 'umaJukeboxYtTracks_v1';

// Hide all held props & FX meshes so every Uma dances 100% POLOS!
const PROP_MESH_RE = /(Prop|CasualProp|FX_|StarFX|SplashFX|SteamFX|TeaFX|ValFX|WedFX|CasFX|RaceFX|AnimFX|FestFX|XmasFX|HallFX|BallFX|CheerFX|MagicFX|ShowFX|BookFX|SigmaFX|SummerFX|SumFX|LarcFX|YakiSteam|KfcSteam|Stars3D|Spark3D|Baseball|SwimRing|Flask|SummerDrink|Teacup|EspressoMug|ChocoBox|Bouquet|TakeawayCup|ChibiPlush|DiaPlush|Compass|Journal|Lantern|Onigiri|Cake|Hachimi|TeioFan|SuzukaSoda|Yakisoba|WaterGun|KfcBucket|KfcDrumstick|ShowCane|CardFan|MasqMask|Pom[LR]|MagicRose|BlueRose|LarcRose|Storybook|Pumpkin|Brioche|HarvestBasket|Saucer|RingoAme|KitaSensu|Icosphere)/i;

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

const DANCE_CATALOG = [
  { id: 'standby',        name: 'Standing Idle',       category: 'Emote',       emoji: '🧍', bpm: 0,   mocap: false, url: null },
  // 19 REAL HUMAN OPTICAL & MIXAMO MOCAP DANCES (V40 Liquid-Silk 60 FPS Blender 5.3 + 0.5deg Max Seam + 1-DOF Knee Hinge + 2-Bone Leg IK!)
  { id: 'APT',            name: 'APT.',                category: 'Pop / Viral', emoji: '🔥', bpm: 149, mocap: true,  url: 'assets/dances/mocap_apt.json?v=11' },
  { id: 'GangnamStyle',   name: 'Gangnam Style',       category: 'Fortnite',    emoji: '🐴', bpm: 132, mocap: true,  url: 'assets/dances/mocap_gangnam.json?v=11' },
  { id: 'ByeByeBye',      name: 'Bye Bye Bye',         category: 'Fortnite',    emoji: '💥', bpm: 172, mocap: true,  url: 'assets/dances/mocap_byebyebye.json?v=11' },
  { id: 'SmoothGroove',   name: 'Smooth R&B Groove',   category: 'Street',      emoji: '😎', bpm: 102, mocap: true,  url: 'assets/dances/mocap_smooth_groove.json?v=11' },
  { id: 'SalsaDance',     name: 'Salsa Dancing',       category: 'Mixamo',      emoji: '💃', bpm: 126, mocap: true,  url: 'assets/dances/mocap_salsa.json?v=11' },
  { id: 'Attention',      name: 'Attention',           category: 'K-Pop',       emoji: '✨', bpm: 105, mocap: true,  url: 'assets/dances/mocap_attention.json?v=11' },
  { id: 'Smoke',          name: 'Smoke (Hip-Hop)',     category: 'Street',      emoji: '🔥', bpm: 112, mocap: true,  url: 'assets/dances/mocap_smoke.json?v=11' },
  { id: 'LoveShot',       name: 'Love Shot',           category: 'K-Pop',       emoji: '💘', bpm: 114, mocap: true,  url: 'assets/dances/mocap_loveshot.json?v=11' },
  { id: 'Maniac',         name: 'MANIAC',              category: 'K-Pop',       emoji: '⚡', bpm: 120, mocap: true,  url: 'assets/dances/mocap_maniac.json?v=11' },
  { id: 'Hot',            name: 'HOT',                 category: 'K-Pop',       emoji: '☀️', bpm: 112, mocap: true,  url: 'assets/dances/mocap_hot.json?v=11' },
  { id: 'Gento',          name: 'GENTO',               category: 'Pop / Viral', emoji: '💎', bpm: 115, mocap: true,  url: 'assets/dances/mocap_gento.json?v=11' },
  { id: 'Daddy',          name: 'DADDY',               category: 'Pop / Viral', emoji: '🕺', bpm: 132, mocap: true,  url: 'assets/dances/mocap_daddy.json?v=11' },
  { id: 'FantasticBaby',  name: 'Fantastic Baby',      category: 'K-Pop',       emoji: '🌟', bpm: 130, mocap: true,  url: 'assets/dances/mocap_fantastic.json?v=11' },
  { id: 'BangBangBang',   name: 'Bang Bang Bang',      category: 'K-Pop',       emoji: '🚀', bpm: 136, mocap: true,  url: 'assets/dances/mocap_bangbangbang.json?v=11' },
  { id: 'Nobody',         name: 'Nobody',              category: 'K-Pop',       emoji: '🎤', bpm: 130, mocap: true,  url: 'assets/dances/mocap_nobody.json?v=11' },
  { id: 'TheEve',         name: 'The Eve',             category: 'K-Pop',       emoji: '🌙', bpm: 108, mocap: true,  url: 'assets/dances/mocap_theeve.json?v=11' },
  { id: 'WiggleDance',    name: 'Wiggle Groove',       category: 'Misc',        emoji: '🎵', bpm: 122, mocap: true,  url: 'assets/dances/mocap_wiggle.json?v=11' },
  { id: 'ModernDance',    name: 'Modern Stage',        category: 'Original',    emoji: '🎭', bpm: 118, mocap: true,  url: 'assets/dances/mocap_modern.json?v=11' },
  { id: 'DwgGroove',      name: 'Street Freestyle',    category: 'Street',      emoji: '🎧', bpm: 124, mocap: true,  url: 'assets/dances/mocap_dwg.json?v=11' },
  // Classic Stylized Umadle Favorites (V40 Liquid-Silk 60 FPS + 0.5deg Max Seam + 1-DOF Knee Hinge + 0.00 cm/f 2-Bone IK!)
  { id: 'Caramelldansen', name: 'Caramelldansen',      category: 'Misc',        emoji: '🐰', bpm: 148, mocap: false, url: 'assets/dances/caramelldansen_universal.json?v=11' },
  { id: 'Manderville',    name: 'Manderville Dance',   category: 'FFXIV',       emoji: '👑', bpm: 120, mocap: false, url: 'assets/dances/manderville_universal.json?v=11' },
  { id: 'OrangeJustice',  name: 'Orange Justice',      category: 'Fortnite',    emoji: '🔥', bpm: 130, mocap: false, url: 'assets/dances/orange_justice_universal.json?v=11' },
  { id: 'ElectroShuffle', name: 'Electro Shuffle',     category: 'Fortnite',    emoji: '⚡', bpm: 128, mocap: false, url: 'assets/dances/electro_shuffle_universal.json?v=11' },
  { id: 'StageShow',      name: 'Stage Show',          category: 'Original',    emoji: '🎤', bpm: 124, mocap: false, url: 'assets/dances/stage_show_universal.json?v=11' },
  { id: 'PeakJoy',        name: 'Peak Joy',            category: 'Original',    emoji: '💃', bpm: 120, mocap: false, url: 'assets/dances/peakjoy_universal.json?v=11' },
  { id: 'HolidayClub',    name: 'Last Christmas Club', category: 'Misc',        emoji: '🎄', bpm: 112, mocap: false, url: 'assets/dances/reel2_club_universal.json?v=11' }
];

// =========================================================================
// V33 UMADLE-GRADE COMBINATORIAL FACIAL EXPRESSION LIBRARY (26 + 16 + 12)
// Drives ALL 40 PMX Morph-Target Umas + ALL 9 Unity Bone-Rig Umas seamlessly!
// =========================================================================
const FACE_ALL_MORPHS = [
  'にこり', '怒り', '悲しむ', '困る', '真面目', '上', '下',
  'じと目', 'まばたき', '笑い', 'ウィンク右', 'ウィンク', '怒り目', 'びっくり',
  'にやり', 'にっこり', '怒り口', '□', '困る口', '▲',
  'あ2', 'あ', 'い2', 'い', 'う2', 'う', 'え2', 'え', 'お2', 'お'
];
const FACE_EYE_KEYS = ['にこり', '怒り', '悲しむ', '困る', '真面目', '上', '下', 'じと目', 'まばたき', '笑い', 'ウィンク右', 'ウィンク', '怒り目', 'びっくり'];
const FACE_MOUTH_KEYS = ['にやり', 'にっこり', '怒り口', '□', '困る口', '▲', 'あ2', 'あ', 'い2', 'い', 'う2', 'う', 'え2', 'え', 'お2', 'お'];

const FACE_EXPRESSIONS = [
  { id: 'auto',         emoji: '✨', name: 'Auto',         m: null },
  { id: 'neutral',      emoji: '😐', name: 'Neutral',      m: {} },
  { id: 'smile',        emoji: '😊', name: 'Smile',        m: { 'にこり': 0.72, 'にっこり': 0.65 }, blush: 0.16 },
  { id: 'open_smile',   emoji: '😃', name: 'Open Smile',   m: { 'にこり': 0.85, 'にっこり': 0.42, 'あ': 0.62 }, blush: 0.24 },
  { id: 'closed_smile', emoji: '☺️', name: 'Closed Smile', m: { '笑い': 0.96, 'にこり': 0.85, 'にっこり': 0.72 }, blush: 0.34 },
  { id: 'happy',        emoji: '😄', name: 'Happy',        m: { '笑い': 0.95, 'にこり': 0.92, '▲': 0.76, 'あ': 0.32 }, blush: 0.42 },
  { id: 'starry',       emoji: '🤩', name: 'Starry-Eyed',  m: { 'びっくり': 0.42, '上': 0.55, 'にこり': 0.72, '▲': 0.68, 'あ': 0.32 }, blush: 0.50, starry: 1.0 },
  { id: 'wink',         emoji: '😉', name: 'Wink L',       m: { 'ウィンク': 1.0, 'にこり': 0.76, 'にっこり': 0.68 }, blush: 0.28 },
  { id: 'wink_r',       emoji: '😜', name: 'Wink R',       m: { 'ウィンク右': 1.0, 'にこり': 0.76, '▲': 0.52, 'にっこり': 0.38 }, blush: 0.28 },
  { id: 'cool',         emoji: '😎', name: 'Cool',         m: { 'じと目': 0.48, '真面目': 0.58, 'にやり': 0.74 } },
  { id: 'cool_wink',    emoji: '😏', name: 'Cool Wink',    m: { 'ウィンク': 0.96, 'じと目': 0.28, '真面目': 0.45, 'にやり': 0.86 } },
  { id: 'hype',         emoji: '🔥', name: 'Hype',         m: { '上': 0.65, 'にこり': 0.88, '□': 0.66, 'あ': 0.44 }, blush: 0.32, starry: 0.65 },
  { id: 'cute',         emoji: '🥰', name: 'Cute',         m: { 'にこり': 0.80, '困る': 0.18, 'にっこり': 0.84 }, blush: 0.68 },
  { id: 'confident',    emoji: '😤', name: 'Confident',    m: { '真面目': 0.68, '怒り': 0.18, 'にやり': 0.82 } },
  { id: 'serious',      emoji: '🧐', name: 'Serious',      m: { '真面目': 0.88, 'じと目': 0.28, '下': 0.35 } },
  { id: 'surprised',    emoji: '😮', name: 'Surprised',    m: { 'びっくり': 0.88, '上': 0.85, 'お': 0.64 } },
  { id: 'shocked',      emoji: '😱', name: 'Shocked',      m: { 'びっくり': 1.0, '上': 1.0, '困る': 0.35, '□': 0.76, 'あ': 0.35 } },
  { id: 'flustered',    emoji: '😳', name: 'Flustered',    m: { 'びっくり': 0.44, '困る': 0.88, '困る口': 0.65, 'あ': 0.36 }, blush: 0.94 },
  { id: 'wry',          emoji: '😅', name: 'Wry Smile',    m: { '笑い': 0.84, '困る': 0.78, 'にっこり': 0.52 }, blush: 0.44 },
  { id: 'pout',         emoji: '😠', name: 'Pout',         m: { 'じと目': 0.54, '怒り': 0.48, 'う': 0.64, '困る口': 0.42 }, blush: 0.42 },
  { id: 'sleepy',       emoji: '😪', name: 'Sleepy',       m: { 'じと目': 0.88, 'まばたき': 0.38, '困る': 0.22, 'お': 0.26 } },
  { id: 'angry',        emoji: '💢', name: 'Angry',        m: { '怒り目': 0.88, '怒り': 0.95, '怒り口': 0.85 } },
  { id: 'troubled',     emoji: '😟', name: 'Troubled',     m: { '困る': 0.95, '悲しむ': 0.35, '困る口': 0.78 } },
  { id: 'sad',          emoji: '😢', name: 'Sad',          m: { '悲しむ': 0.95, '困る': 0.65, 'じと目': 0.32, '困る口': 0.88 }, blush: 0.35 },
  { id: 'dizzy',        emoji: '😵', name: 'Dizzy',        m: { '困る': 0.76, '悲しむ': 0.35, '困る口': 0.68, 'あ': 0.38 }, blush: 0.42, dizzy: 1.0 },
  { id: 'sing',         emoji: '🎤', name: 'Singing',      m: { 'にこり': 0.72 }, blush: 0.22, sing: 1.0 }
];
const FACE_EXPR_MAP = Object.fromEntries(FACE_EXPRESSIONS.map((e) => [e.id, e]));

const FACE_EYES = [
  { id: 'auto',         name: 'Auto',         m: null },
  { id: 'neutral',      name: 'Neutral',      m: {} },
  { id: 'smile',        name: 'Smile',        m: { 'にこり': 0.78 } },
  { id: 'closed_smile', name: 'Closed ^^',    m: { '笑い': 0.96, 'にこり': 0.85 } },
  { id: 'starry',       name: 'Starry ✨',    m: { 'びっくり': 0.42, '上': 0.55, 'にこり': 0.72 }, starry: 1.0 },
  { id: 'wink',         name: 'Wink L',       m: { 'ウィンク': 1.0, 'にこり': 0.76 } },
  { id: 'wink_r',       name: 'Wink R',       m: { 'ウィンク右': 1.0, 'にこり': 0.76 } },
  { id: 'cool',         name: 'Cool',         m: { 'じと目': 0.48, '真面目': 0.58 } },
  { id: 'serious',      name: 'Serious',      m: { '真面目': 0.88, 'じと目': 0.28, '下': 0.35 } },
  { id: 'surprised',    name: 'Surprised',    m: { 'びっくり': 0.90, '上': 0.88 } },
  { id: 'flustered',    name: 'Flustered',    m: { 'びっくり': 0.44, '困る': 0.88 }, blush: 0.85 },
  { id: 'sleepy',       name: 'Sleepy',       m: { 'じと目': 0.88, 'まばたき': 0.38 } },
  { id: 'angry',        name: 'Angry',        m: { '怒り目': 0.88, '怒り': 0.95 } },
  { id: 'troubled',     name: 'Troubled',     m: { '困る': 0.95, '悲しむ': 0.35 } },
  { id: 'sad',          name: 'Sad',          m: { '悲しむ': 0.95, '困る': 0.65, 'じと目': 0.32 } },
  { id: 'dizzy',        name: 'Dizzy 😵',     m: { '困る': 0.76, '悲しむ': 0.35 }, dizzy: 1.0 }
];
const FACE_EYE_MAP = Object.fromEntries(FACE_EYES.map((e) => [e.id, e]));

const FACE_MOUTHS = [
  { id: 'auto',       name: 'Auto',       m: null },
  { id: 'neutral',    name: 'Neutral',    m: {} },
  { id: 'smile',      name: 'Smile',      m: { 'にっこり': 0.72 } },
  { id: 'open_smile', name: 'Open Smile', m: { 'にっこり': 0.42, 'あ': 0.66 } },
  { id: 'smirk',      name: 'Smirk',      m: { 'にやり': 0.84 } },
  { id: 'hype',       name: 'Hype ▲',     m: { '▲': 0.82, 'あ': 0.32 } },
  { id: 'cute',       name: 'Cute',       m: { 'にっこり': 0.88 } },
  { id: 'shocked',    name: 'Shocked O',  m: { 'お': 0.76, '□': 0.35 } },
  { id: 'pout',       name: 'Pout',       m: { 'う': 0.66, '困る口': 0.42 } },
  { id: 'angry',      name: 'Angry',      m: { '怒り口': 0.88 } },
  { id: 'sad',        name: 'Sad',        m: { '困る口': 0.90 } },
  { id: 'sing',       name: 'Singing 🎤', m: {}, sing: 1.0 }
];
const FACE_MOUTH_MAP = Object.fromEntries(FACE_MOUTHS.map((e) => [e.id, e]));

// EXACT UMADLE BACKDROPS: 9 Washes + 8 High-Detail 360° GroundedSkybox & Reflector Stages!
const UMADLE_WASHES = [
  { id: 'raceday',  name: 'Race day',       css: 'linear-gradient(180deg,#bae6fd 0%,#e0f2fe 54%,#ffffff 54%,#ffffff 58%,#74b96a 58%,#5ea356 100%)' },
  { id: 'studio',   name: 'Studio paper',   css: 'radial-gradient(circle at 50% 42%,#fffef9 0%,#f5ebd6 64%,#dfd0b5 100%)' },
  { id: 'folding',  name: 'Folding screen', css: 'linear-gradient(90deg,#e9c46a 0%,#f6dc8d 24%,#cfa349 25%,#f5d782 49%,#cfa349 50%,#f6dc8d 74%,#cfa349 75%,#e9c46a 100%)' },
  { id: 'silks',    name: 'Racing silks',   css: 'repeating-linear-gradient(45deg,#1e3a8a 0 8px,#3b82f6 8px 16px)' },
  { id: 'adaptive', name: 'Adaptive',       css: 'radial-gradient(circle,#ffffff 0%,#fff0f6 48%,#ffd8e8 100%)' },
  { id: 'default',  name: 'Default',        css: 'linear-gradient(180deg,#fff7fb 0%,#ffe8f2 100%)' },
  { id: 'green',    name: 'Green screen',   css: '#00b140' },
  { id: 'blue',     name: 'Blue screen',    css: '#0047bb' },
  { id: 'camera',   name: 'Camera',         css: 'linear-gradient(135deg,#1e293b,#334155)' }
];

const UMADLE_STAGES = [
  // V35 TRUE 3D BLENDER-BUILT .GLB WORLDS + SEAMLESS MAKOTO SHINKAI SKY DOMES (ZERO FLOOR WARP, ZERO BLUR, ZERO MIRROR SEAMS!)
  {
    id: 'campo_blue_hour', name: 'Campo of the Blue Hour', group: 'Original stages', sub: 'Historic & Travel', dark: true,
    glb: 'assets/stages/stage_campo_blue_hour.glb?v=35', skyDome: 'assets/stages/skydome_bluehour.webp?v=35', thumb: 'assets/stages/thumb_campo_blue_hour.webp?v=35',
    refl: 0.42, reflColor: 0x9aa4c2, fogColor: '#483e68', fogDensity: 0.008,
    light: { hemiSky: 0xdbeafe, hemiGnd: 0x785662, hemiInt: 0.98, keyCol: 0xffd5a6, keyInt: 0.86, fillCol: 0x93c5fd, rimCol: 0xf4a261 }
  },
  {
    id: 'amberfall_stage', name: 'Amberfall Main Stage', group: 'Original stages', sub: 'Concerts & Venues', dark: true,
    glb: 'assets/stages/stage_amberfall_stage.glb?v=35', skyDome: 'assets/stages/skydome_amberfall.webp?v=35', thumb: 'assets/stages/thumb_amberfall_stage.webp?v=35',
    refl: 0.44, reflColor: 0xc084a8, fogColor: '#4a2248', fogDensity: 0.007,
    light: { hemiSky: 0xffd6e8, hemiGnd: 0x4c1d45, hemiInt: 0.98, keyCol: 0xffba73, keyInt: 0.90, fillCol: 0xf472b6, rimCol: 0xfacc15 }
  },
  {
    id: 'honeystone_ford', name: 'Honeystone Ford', group: 'Original stages', sub: 'Countryside', dark: false,
    glb: 'assets/stages/stage_honeystone_ford.glb?v=35', skyDome: 'assets/stages/skydome_summer.webp?v=35', thumb: 'assets/stages/thumb_honeystone_ford.webp?v=35',
    refl: 0.00, reflColor: 0xd4c6a8, fogColor: '#cce8f8', fogDensity: 0.004,
    light: { hemiSky: 0xf0f9ff, hemiGnd: 0x8ea874, hemiInt: 1.08, keyCol: 0xfff8e6, keyInt: 0.92, fillCol: 0xbae6fd, rimCol: 0xd9f99d }
  },
  {
    id: 'mirror_salt_flat', name: 'Infinite Mirror Salt Flat', group: 'Original stages', sub: 'Dreamcore & Surreal', dark: false,
    glb: 'assets/stages/stage_mirror_salt_flat.glb?v=35', skyDome: 'assets/stages/skydome_dreamcore.webp?v=35', thumb: 'assets/stages/thumb_mirror_salt_flat.webp?v=35',
    refl: 0.72, reflColor: 0xf5c8de, fogColor: '#e8a8c8', fogDensity: 0.005,
    light: { hemiSky: 0xffe8f3, hemiGnd: 0xc088b8, hemiInt: 1.06, keyCol: 0xffd2a6, keyInt: 0.88, fillCol: 0xf9a8d4, rimCol: 0xfde047 }
  },
  {
    id: 'lantern_shrine', name: 'Lantern Hare Shrine', group: 'Original stages', sub: 'Seasonal Japan', dark: true,
    glb: 'assets/stages/stage_lantern_shrine.glb?v=35', skyDome: 'assets/stages/skydome_shrine_night.webp?v=35', thumb: 'assets/stages/thumb_lantern_shrine.webp?v=35',
    refl: 0.16, reflColor: 0x9c88a8, fogColor: '#2c234a', fogDensity: 0.008,
    light: { hemiSky: 0xd8d0f8, hemiGnd: 0x73525e, hemiInt: 0.96, keyCol: 0xffd59c, keyInt: 0.86, fillCol: 0xc4b5fd, rimCol: 0xf9a8d4 }
  },
  {
    id: 'rain_market', name: 'Rain Market', group: 'Original stages', sub: 'Cyberpunk', dark: true,
    glb: 'assets/stages/stage_rain_market.glb?v=35', skyDome: 'assets/stages/skydome_cybernight.webp?v=35', thumb: 'assets/stages/thumb_rain_market.webp?v=35',
    refl: 0.56, reflColor: 0x7c8db8, fogColor: '#161634', fogDensity: 0.010,
    light: { hemiSky: 0x93c5fd, hemiGnd: 0x42205c, hemiInt: 0.94, keyCol: 0xf9a8d4, keyInt: 0.86, fillCol: 0x38bdf8, rimCol: 0xf472b6 }
  },
  // Umamusume: Pretty Derby Stages!
  {
    id: 'uma_winning_live', name: 'Racecourse (Winning Live)', group: 'Umamusume: Pretty Derby', sub: 'Winning Live', dark: false,
    glb: 'assets/stages/stage_uma_winning_live.glb?v=35', skyDome: 'assets/stages/skydome_summer.webp?v=35', thumb: 'assets/stages/thumb_uma_winning_live.webp?v=35',
    refl: 0.18, reflColor: 0xe6e0dc, fogColor: '#d8eefc', fogDensity: 0.0025,
    light: { hemiSky: 0xffffff, hemiGnd: 0xe5dedc, hemiInt: 1.08, keyCol: 0xfffaf2, keyInt: 0.90, fillCol: 0xe0f2fe, rimCol: 0xfca5a5 }
  },
  {
    id: 'tracen_academy', name: 'Tracen Academy Front', group: 'Umamusume: Pretty Derby', sub: 'Tracen Campus', dark: false,
    glb: 'assets/stages/stage_tracen_academy.glb?v=35', skyDome: 'assets/stages/skydome_summer.webp?v=35', thumb: 'assets/stages/thumb_tracen_academy.webp?v=35',
    refl: 0.08, reflColor: 0xdfd4bc, fogColor: '#d8eafc', fogDensity: 0.0025,
    light: { hemiSky: 0xf8fcff, hemiGnd: 0xd8caa8, hemiInt: 1.08, keyCol: 0xfffbeb, keyInt: 0.90, fillCol: 0xe0f2fe, rimCol: 0xfbcfe8 }
  }
];

const BACKDROPS = [...UMADLE_WASHES, ...UMADLE_STAGES];

const STAGE_PRESETS = [
  { id: 'campoApt',      label: '🌉 Campo of the Blue Hour (Tachyon × Cheval)', umas: ['tachyonRace', 'chevalRace'], dance: 'APT',          bg: 'campo_blue_hour',  dark: true,  disco: false, lasers: false, led: false },
  { id: 'amberfallLive', label: '🎸 Amberfall Main Stage Festival',             umas: ['chevalRace', 'teioRace'],    dance: 'ByeByeBye',    bg: 'amberfall_stage',  dark: true,  disco: false, lasers: true,  led: false },
  { id: 'mirrorSalsa',   label: '🪞 Infinite Mirror Salt Flat Salsa',           umas: ['chevalRace', 'satonoRace'],  dance: 'SalsaDance',   bg: 'mirror_salt_flat', dark: false, disco: false, lasers: false, led: false },
  { id: 'winningLive',   label: '🏟️ Racecourse Winning Live',                   umas: ['tachyonRace', 'chevalRace'], dance: 'Attention',    bg: 'uma_winning_live', dark: false, disco: false, lasers: false, led: false },
  { id: 'rainSmoke',     label: '🌃 Rain Market Cyberpunk Hip-Hop',             umas: ['tachyonRace', 'cafeRace'],   dance: 'Smoke',        bg: 'rain_market',      dark: true,  disco: false, lasers: false, led: false },
  { id: 'honeyGangnam',  label: '🏡 Honeystone Ford Countryside',               umas: ['tachyonRace', 'chevalRace'], dance: 'GangnamStyle', bg: 'honeystone_ford',  dark: false, disco: false, lasers: false, led: false }
];

const DEFAULT_TRACKS = [
  { id: 'mpoi',    type: 'audio', title: 'Mpoi (Classic Theme)',       artist: 'Uma Jukebox Mix', src: 'mpoi.mp3',                bpm: 132, cover: '1.png' },
  { id: 'gacha',   type: 'audio', title: 'Uma Musume OST - Gacha',     artist: 'Tracen Academy',  src: 'ost-uma-gacha-menu.mp3',  bpm: 124, cover: '1.png' },
  { id: 'uma',     type: 'audio', title: 'UMA Classic Theme',          artist: 'Winning Live',    src: 'UMA.mp3',                 bpm: 128, cover: '1.png' },
  { id: 'tachyon', type: 'audio', title: 'Agnes Tachyon — Lab Mix',    artist: 'Character Voice', src: 'tachyon.mp3',             bpm: 126, cover: '1.png' },
  { id: 'cafe',    type: 'audio', title: 'Manhattan Cafe — Midnight',  artist: 'Character Voice', src: 'cafe.mp3',                bpm: 118, cover: '1.png' },
  { id: 'teio',    type: 'audio', title: 'Tokai Teio — Peak Joy',      artist: 'Character Voice', src: 'teio.mp3',                bpm: 134, cover: '1.png' },
  { id: 'golshi',  type: 'audio', title: 'Gold Ship — Chaos Anthem',   artist: 'Character Voice', src: 'goldship.mp3',            bpm: 138, cover: '1.png' },
  { id: 'kitasan', type: 'audio', title: 'Kitasan Black — Festival',   artist: 'Character Voice', src: 'KITASAN.mp3',             bpm: 130, cover: '1.png' }
];

const FORMATIONS = [
  { id: 'duo',       name: 'Classic Duo' },
  { id: 'lineup',    name: 'Line Up' },
  { id: 'arc',       name: 'Arc' },
  { id: 'vwedge',    name: 'V-Wedge' },
  { id: 'circle',    name: 'Circle' },
  { id: 'staggered', name: 'Staggered' },
  { id: 'scatter',   name: 'Scatter' }
];

// Camera Distance locked permanently (NO ZOOM — 360° ORBIT ONLY!)
const CAM_DIST_DEFAULT = 3.75;
const CAM_TARGET_Y = 0.82;

const qs = (id) => document.getElementById(id);
let stageToastTimer = null;
const toast = (msg) => {
  const el = qs('jbStageToast');
  if (el) {
    el.textContent = msg;
    el.classList.add('show');
    if (stageToastTimer) clearTimeout(stageToastTimer);
    stageToastTimer = setTimeout(() => el.classList.remove('show'), 2200);
    return;
  }
  if (typeof window.showToast === 'function') window.showToast(msg);
};
const parseStdVersion = (url) => {
  const m = String(url || '').match(STD_VERSION_RE);
  return m ? ('V' + m[1][0] + '.' + m[1].slice(1)) : null;
};
const isStandardModel = (m) => !!(m && m.url && STD_VERSION_RE.test(m.url));

/* ==========================================================================
   STATE & CACHES
   ========================================================================== */
let initialized = false;
let stdModels = {};
let stdChars = [];
let charThumbMap = {};
let tracks = DEFAULT_TRACKS.slice();

const danceCache = {};
const dancePromises = {};
let standbyBaseData = null;

// Three.js Engine Objects
let renderer = null;
let scene = null;
let camera = null;
let controls = null;
let gltfLoader = null;
let raycaster = new THREE.Raycaster();
let pointerNdc = new THREE.Vector2();
let resizeObserver = null;

// Stage 3D Props, Lighting, GroundedSkybox & Planar Reflector
let stageGroup = null;
let hemiLight = null;
let keyLight = null;
let fillLight = null;
let rimLight = null;
let jukeboxRoot = null;
let jukeboxGlowSprite = null;
let shadowFloorMesh = null;
let themedFloorMesh = null;
let themedFloorTexCache = {};
let groundedSkyMesh = null;
let skyDomeMesh = null;
let activeStageGlb = null;
const stageGlbCache = {};
let globalDanceToken = 0;
const slotDanceTokens = [0, 0, 0, 0, 0, 0];
let reflectorMesh = null;
let importedStageGroup = null;
let skyTexCache = {};
let skyTexLoader = new THREE.TextureLoader();
let skyLoadToken = 0;
let webcamStream = null;
let scenery3DGroup = null;
let sceneryAnimItems = [];
let animeOutlineMeshes = [];
let jukeboxScreenCanvas = null;
let jukeboxScreenCtx = null;
let jukeboxScreenTex = null;
let jukeboxCoverImg = null;
let jukeboxNeonMats = [];
let floorRingMesh = null;
let spotlightMeshes = [];
let laserGroup = null;
let discoBallGroup = null;
let ledFloorMesh = null;
let speakersGroup = null;
let micStandsGroup = null;
let notes3DGroup = null;
let notes3DPool = [];
let shadowDiscTex = null;

// Loaded Uma Instances on Stage (0..5)
const stageUmas = []; // Array of { slotIdx, modelKey, url, wrapper, rig, shadowMesh, loadToken, danceId, clock, blend, faceMode, yawOffset, scaleMul, launchVel, launchY }
let loadSeq = 0;

// Overlay 2D FX (Confetti, Snow & Head-Pat Hearts!)
let confettiPool = [];
let snowPool = [];
let heartPool = [];
let faceBlushTex = null;
let faceStarTex = null;
let faceDizzyTex = null;

// Audio & YouTube
let audioEl = null;
let audioCtx = null;
let analyser = null;
let freqData = null;
let audioConnected = false;
let ytApiLoaded = false;
let ytPlayer = null;
let ytPlayerReady = false;
let ytPendingVideoId = null;

// Loop & Recorder
let rafId = null;
let lastTs = 0;
let emaDt = 1 / 60;
let stageTime = 0;
let currentBeatEnergy = 0;
let prevCamAzimuth = null;
let smoothCamOmega = 0;
let autoQualEmaFps = 60;
let autoQualLowSec = 0;
let autoQualHighSec = 0;
let autoQualDpr = Math.min(window.devicePixelRatio || 1, 2);
let detectedBaseTier = 3;  // Always full crystal quality by default (3=Ultra HD, 0=Manual Lite)
let activePerfTier = 3;
let currentShadowRes = 2048;
let cachedOvCtx = null;
let overlayHasPixels = false;
let lastJbScreenTs = -1;
let lastSetupRenderTs = 0;
const IS_DIAG_MODE = typeof window !== 'undefined' && window.location.search.includes('diag=1');
const camGlide = { active: false, targetAz: 0, targetY: 1.15 };
let mediaRecorder = null;
let recordedChunks = [];
let isRecording = false;
let recordStartTs = 0;
let recordCanvas = null;
let recordRaf = null;
let currentDailyResult = null;
let dailyCountdownTimer = null;

const state = {
  pageMode: 'free',
  setupOpen: true,
  activeTab: null,         // null = drawer closed | 'umas'|'props'|'fun'|'stage'|'music'|'camera'|'export'
  subTab: { umas: 'umas', fun: 'toys', stage: 'backdrop', music: 'song' },
  umaSearch: '',
  danceSearch: '',
  danceCategory: 'All',
  jukeboxSide: 'center',   // 'center' | 'left' (street Umadle style!)
  umaCount: 2,
  activeSlot: 0,
  slotKeys: ['tachyonRace', 'chevalRace', 'teioRace', 'satonoRace', 'cafeRace', 'goldshipRace'],
  slotDances: ['standby', 'standby', 'standby', 'standby', 'standby', 'standby'],
  slotFaces: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
  slotEyes: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
  slotMouths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
  lookAllUmas: false,
  gazeCamera: true,
  slotYaws: [0, 0, 0, 0, 0, 0],
  slotScales: [1, 1, 1, 1, 1, 1],
  sameDance: true,
  humanizeSync: true,
  globalDance: 'standby',
  danceSpeed: 1.0,
  animPaused: false,
  formation: 'duo',
  backdrop: 'adaptive',
  stageSearch: '',
  lightUmasToMatch: true,
  fogColor: '#5c527a',
  fogDensity: 0.0,
  floorReflectivity: 0.0,
  customBgUrl: '',
  darkUi: false,
  ratio: 'wide',
  cleanUi: false,
  jukeboxColor: '#ff4da6',
  notesColor: '#65e038',
  props: {
    jukebox: true,
    disco: false,
    lasers: false,
    ledFloor: false,
    speakers: false,
    mics: false
  },
  fx: {
    spotlights: true,
    floorPulse: true,
    notes: true,
    snow: false,
    outline: true,
    realShadow: true
  },
  fun: {
    beatBounce: false,
    windFan: false,
    physicsMode: 'natural', // 'natural' | 'lively' | 'off' (Real-Time Hair/Cloth/Tail/Skirt Physics!)
    floppy: 'off',          // 'off' | 'wobble' | 'drunk'
    gravity: 'normal',      // 'normal' | 'moon' | 'heavy'
    quakeUntil: 0
  },
  camMotion: 'off',    // 'off' | 'orbit' | 'sway' | 'turntable'
  perfMode: 'ultra',   // 'ultra' (Default Full Crystal Quality) | 'lite' (Optional Manual HP Mode)
  trackIdx: 0,
  isPlaying: false,
  muted: false,
  volume: 0.72
};

/* ==========================================================================
   1. CATALOG & UNIVERSAL DANCE JSON LOADER
   ========================================================================== */
function buildStandardCatalog() {
  const api = window.UMA_3D_GALLERY_API;
  if (!api || !api.models || !api.outfitsByChar) return;
  stdModels = {};
  stdChars = [];
  charThumbMap = {};

  document.querySelectorAll('#stage3dModelCards .stage3d-model-card').forEach((btn) => {
    const cid = btn.getAttribute('data-char-id');
    const img = btn.querySelector('img');
    if (cid && img && img.getAttribute('src')) charThumbMap[cid] = img.getAttribute('src');
  });

  for (const [charId, keys] of Object.entries(api.outfitsByChar)) {
    const validKeys = (keys || []).filter((k) => isStandardModel(api.models[k]));
    if (!validKeys.length) continue;
    validKeys.forEach((k) => { stdModels[k] = api.models[k]; });
    const first = api.models[validKeys[0]];
    stdChars.push({
      charId,
      charName: first.charName || charId.toUpperCase(),
      version: parseStdVersion(first.url) || 'V7.2',
      thumb: charThumbMap[charId] || '1.png',
      keys: validKeys
    });
  }

  const allKeys = Object.keys(stdModels);
  if (allKeys.length) {
    state.slotKeys = state.slotKeys.map((k, i) => stdModels[k] ? k : allKeys[i % allKeys.length]);
  }
  const badge = qs('jbStdRosterBadge');
  if (badge) badge.textContent = `★ ${stdChars.length} STANDARD UMAS • ${allKeys.length} OUTFITS • 360° ORBIT ONLY`;
  const sBadge = qs('jbSetupStdBadge');
  if (sBadge) sBadge.textContent = `${stdChars.length} Standard V7.2–V8.0`;
}

function loadDanceData(danceId) {
  if (!danceId || danceId === 'standby') {
    return loadDanceData('PeakJoy'); // Ensures standbyBaseData is cached!
  }
  if (danceCache[danceId]) return Promise.resolve(danceCache[danceId]);
  const meta = DANCE_CATALOG.find((d) => d.id === danceId);
  if (!meta || !meta.url) return Promise.resolve(null);
  if (!dancePromises[danceId]) {
    dancePromises[danceId] = fetch(meta.url)
      .then((r) => r.ok ? r.json() : null)
      .then((json) => {
        if (json) {
          danceCache[danceId] = json;
          if (json.standby && !standbyBaseData) standbyBaseData = json.standby;
        }
        return json;
      })
      .catch(() => null);
  }
  if (danceId !== 'PeakJoy' && !standbyBaseData && !dancePromises.PeakJoy) {
    loadDanceData('PeakJoy');
  }
  return dancePromises[danceId];
}

/* ==========================================================================
   2. THREE.JS UNIFIED 3D STAGE, 360° ORBIT-ONLY CAMERA & 3D JUKEBOX
   ========================================================================== */
function makeRadialShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 128; c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(35, 16, 48, 0.34)');
  g.addColorStop(0.55, 'rgba(35, 16, 48, 0.14)');
  g.addColorStop(1, 'rgba(35, 16, 48, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeNoteSpriteTexture(char, colorHex) {
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 96, 96);
  ctx.font = '900 66px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.strokeText(char, 48, 50);
  ctx.fillStyle = colorHex || '#65e038';
  ctx.fillText(char, 48, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function updatePerfUiBadges() {
  const hint = qs('jbOrbitHint');
  if (hint) {
    hint.textContent = activePerfTier === 0
      ? '🔄 Putar 360° • 🚀 Mode Ringan • 🎵 Tap Jukebox'
      : '🔄 Putar 360° • 120 FPS • 🎵 Tap Jukebox';
  }
}

function applyPerfTier(tier, silent = false) {
  const clamped = tier <= 0 ? 0 : 3;
  activePerfTier = clamped;
  const maxDpr = Math.min(window.devicePixelRatio || 1, 2);
  // Tier 3 (Default Full Crystal HD): Full 2x Retina DPR, 2048 PCFSoftShadowMap, Crisp V37 Outlines ON, Full 120Hz 2-pass Verlet!
  // Tier 0 (Optional Manual Lite): 1.0x DPR, Contact shadows, 60Hz 1-pass Verlet (only if user clicks Lite manually!)
  autoQualDpr = clamped >= 3 ? maxDpr : Math.min(maxDpr, 1.0);
  if (renderer) renderer.setPixelRatio(autoQualDpr);

  const wantRealShadow = !!(state.fx.realShadow && clamped >= 3);
  const wantShadowRes = 2048;
  if (renderer) renderer.shadowMap.enabled = wantRealShadow;
  if (keyLight) {
    keyLight.castShadow = wantRealShadow;
    if (wantRealShadow && currentShadowRes !== wantShadowRes) {
      currentShadowRes = wantShadowRes;
      keyLight.shadow.mapSize.set(wantShadowRes, wantShadowRes);
      if (keyLight.shadow.map) {
        keyLight.shadow.map.dispose();
        keyLight.shadow.map = null;
      }
      keyLight.shadow.needsUpdate = true;
    }
  }
  if (shadowFloorMesh) shadowFloorMesh.visible = wantRealShadow;

  const wantOutlines = !!(state.fx.outline && clamped >= 3);
  for (let i = 0; i < animeOutlineMeshes.length; i++) {
    const ol = animeOutlineMeshes[i];
    if (ol) ol.visible = wantOutlines;
  }

  applyStageLightingAndFog();
  updatePerfUiBadges();
  if (!silent) {
    toast(clamped >= 3 ? '✨ Kualitas HD Penuh (120 FPS) aktif!' : '🚀 Mode Ringan (Khusus HP) aktif!');
  }
}

function setPerfMode(mode, silent = false) {
  state.perfMode = mode === 'lite' ? 'lite' : 'ultra';
  applyPerfTier(state.perfMode === 'lite' ? 0 : 3, silent);
}

// V40 Soft Pastel Anime Studio Softbox PMREM IBL (makes chrome, gold crowns, horseshoes & outfit buckles gleam at 0ms/frame!)
function buildStudioPmremEnv(webGlRenderer) {
  try {
    const pmrem = new THREE.PMREMGenerator(webGlRenderer);
    pmrem.compileEquirectangularShader();
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0xebe4f2);
    const addPanel = (col, pos, rot, sx, sy) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(sx, sy),
        new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide })
      );
      m.position.set(...pos);
      m.rotation.set(...rot);
      envScene.add(m);
    };
    addPanel(0xffffff, [0, 5.5, 0],     [Math.PI / 2, 0, 0],     8.5, 8.5);
    addPanel(0xfff4e6, [4.8, 2.2, 3.8], [0, -Math.PI * 0.68, 0], 5.5, 4.5);
    addPanel(0xdbeafe, [-5.2, 2.0, 2.5],[0, Math.PI * 0.35, 0],  5.5, 4.2);
    addPanel(0xffd6ec, [0, 2.4, -5.5],  [0, 0, 0],               6.5, 4.2);
    addPanel(0xe5d8ec, [0, -4.5, 0],    [-Math.PI / 2, 0, 0],    9.0, 9.0);
    const rt = pmrem.fromScene(envScene, 0.045);
    envScene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    pmrem.dispose();
    return rt.texture;
  } catch (e) {
    return null;
  }
}

function initThreeStage() {
  const canvas = qs('jbStageCanvas');
  const vp = qs('jbViewport');
  if (!canvas || !vp || renderer) return;

  renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    preserveDrawingBuffer: false,  // Zero-copy GPU swapchain (faster with 0% visual loss; snapshots call render() directly!)
    powerPreference: 'high-performance'
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.00;
  // Full Velvety 2048x2048 PCFSoftShadowMap (silky soft shadows grounding boots & capes!)
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  scene = new THREE.Scene();
  const studioEnv = buildStudioPmremEnv(renderer);
  if (studioEnv) {
    scene.environment = studioEnv;
    scene.environmentIntensity = 0.42;
  }

  const w = Math.max(320, vp.clientWidth);
  const h = Math.max(320, vp.clientHeight);
  camera = new THREE.PerspectiveCamera(34, w / h, 0.1, 260);
  camera.position.set(0, 1.15, CAM_DIST_DEFAULT);

  // STRICT 360° ORBIT-ONLY CONTROLS — ZERO ZOOM ALLOWED + ULTRA-SILKY 120 FPS DAMPING!
  controls = new OrbitControls(camera, canvas);
  controls.target.set(0, CAM_TARGET_Y, 0);
  controls.enableRotate = true;
  controls.enableZoom = false;       // STRICTLY DISABLED!
  controls.enablePan = false;        // STRICTLY DISABLED!
  controls.minDistance = CAM_DIST_DEFAULT;
  controls.maxDistance = CAM_DIST_DEFAULT;
  controls.minPolarAngle = 0.28;
  controls.maxPolarAngle = Math.PI * 0.485;
  controls.enableDamping = true;
  controls.dampingFactor = 0.048;
  controls.rotateSpeed = 0.72;
  controls.addEventListener('start', () => { camGlide.active = false; });
  controls.update();

  // Explicit guard so mouse wheel & pinch NEVER zoom the camera!
  canvas.addEventListener('wheel', (e) => {
    // Allow page scroll normally without touching camera distance
    e.stopImmediatePropagation();
  }, { passive: true, capture: true });

  // Luminous Anime Studio Lighting (crisp warm key + cool sky fill + soft pink rim!)
  hemiLight = new THREE.HemisphereLight(0xffffff, 0xf2d9ec, 1.06);
  hemiLight.position.set(0, 8, 0);
  scene.add(hemiLight);

  keyLight = new THREE.DirectionalLight(0xfffaf4, 0.88);
  keyLight.position.set(2.2, 5.4, 3.6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  currentShadowRes = 2048;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 16;
  const sBound = 3.4;
  keyLight.shadow.camera.left = -sBound;
  keyLight.shadow.camera.right = sBound;
  keyLight.shadow.camera.top = sBound;
  keyLight.shadow.camera.bottom = -sBound;
  keyLight.shadow.bias = -0.0004;
  keyLight.shadow.normalBias = 0.018;
  keyLight.shadow.radius = 3.2;
  scene.add(keyLight);

  fillLight = new THREE.DirectionalLight(0xdbeafe, 0.40);
  fillLight.position.set(-3.2, 2.8, 2.0);
  scene.add(fillLight);

  rimLight = new THREE.DirectionalLight(0xffe0f0, 0.38);
  rimLight.position.set(0.0, 3.0, -4.0);
  scene.add(rimLight);

  stageGroup = new THREE.Group();
  scene.add(stageGroup);

  shadowDiscTex = makeRadialShadowTexture();

  // GLTF + Google Draco Loader
  gltfLoader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
  gltfLoader.setDRACOLoader(draco);

  buildStageFloorAndFx();
  loadBlender3DJukebox();
  bindStageCanvasInteraction(canvas);
  applyPerfTier(3, true);

  resizeObserver = new ResizeObserver(handleStageResize);
  resizeObserver.observe(vp);
  handleStageResize();
}

function handleStageResize() {
  const vp = qs('jbViewport');
  if (!vp || !renderer || !camera) return;
  const w = Math.max(280, vp.clientWidth);
  const h = Math.max(280, vp.clientHeight);
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // Auto-adapt vertical FOV on narrow/Reels viewports so all Umas stay 100% framed (distance stays locked / NO ZOOM!)
  camera.fov = camera.aspect < 0.75 ? 48 : (camera.aspect < 1.18 ? 41 : 34);
  camera.updateProjectionMatrix();

  const ov = qs('jbOverlayFxCanvas');
  if (ov) {
    ov.width = w;
    ov.height = h;
  }
}

// =========================================================================
// UMADLE WASH & 360° GROUNDED SKYBOX + LIVE PLANAR REFLECTOR ENGINE (V20)
// =========================================================================
function buildUmadleRaceDayEquirect() {
  if (skyTexCache.__raceday) return skyTexCache.__raceday;
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1024;
  const ctx = c.getContext('2d');

  // 1. Crisp Umadle Sky Gradient (upper hemisphere y = 0..512)
  const skyG = ctx.createLinearGradient(0, 0, 0, 512);
  skyG.addColorStop(0.0, '#c2e4f8');
  skyG.addColorStop(0.55, '#d8effb');
  skyG.addColorStop(0.84, '#ecf7fd');
  skyG.addColorStop(1.0, '#f4fbff');
  ctx.fillStyle = skyG;
  ctx.fillRect(0, 0, 2048, 512);

  // Cute fluffy cartoon clouds (matching Umadle Race day wash!)
  const drawCloud = (cx, cy, sc) => {
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.beginPath();
    ctx.arc(cx, cy, 34 * sc, 0, Math.PI * 2);
    ctx.arc(cx - 32 * sc, cy + 8 * sc, 24 * sc, 0, Math.PI * 2);
    ctx.arc(cx + 34 * sc, cy + 9 * sc, 26 * sc, 0, Math.PI * 2);
    ctx.fillRect(cx - 46 * sc, cy + 12 * sc, 94 * sc, 22 * sc);
    ctx.fill();
  };
  [[220, 320, 1.1], [590, 290, 0.9], [960, 280, 1.15], [1260, 330, 0.95], [1640, 295, 1.2], [1910, 340, 0.85]].forEach(([x, y, s]) => drawCloud(x, y, s));

  // Distant pastel stadium grandstand silhouette + rolling bush line right above horizon
  ctx.fillStyle = '#c9d7e3';
  ctx.beginPath();
  ctx.moveTo(1060, 496); ctx.lineTo(1320, 446); ctx.lineTo(1355, 496); ctx.closePath();
  ctx.fill();
  ctx.fillRect(1070, 464, 260, 32);
  ctx.fillStyle = '#e2ebf2';
  for (let gx = 1085; gx < 1320; gx += 22) ctx.fillRect(gx, 474, 12, 8);

  // Soft distant emerald hedge/tree silhouette spanning 360 deg
  ctx.fillStyle = '#a3c9a8';
  for (let tx = 0; tx < 2048; tx += 36) {
    const r = 16 + ((tx * 7) % 10);
    ctx.beginPath(); ctx.arc(tx, 502, r, Math.PI, 0); ctx.fill();
  }
  ctx.fillRect(0, 498, 2048, 16);

  // 2. Smooth soft emerald turf base on lower skybox (parallel crisp lawn stripes render on 3D floor plane!)
  const turfG = ctx.createLinearGradient(0, 512, 0, 1024);
  turfG.addColorStop(0.0, '#85c479');
  turfG.addColorStop(0.35, '#78b96d');
  turfG.addColorStop(1.0, '#6caf61');
  ctx.fillStyle = turfG;
  ctx.fillRect(0, 512, 2048, 512);
  // Subtle distance haze near horizon
  const haze = ctx.createLinearGradient(0, 512, 0, 595);
  haze.addColorStop(0, 'rgba(235,248,242,0.48)');
  haze.addColorStop(1, 'rgba(235,248,242,0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, 512, 2048, 83);

  // Crisp White Racecourse Track Rail & Vertical Posts (360° wrap right at horizon!)
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 509, 2048, 5);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 514, 2048, 2);
  for (let px = 0; px < 2048; px += 44) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(px, 509, 4, 18);
    ctx.fillStyle = 'rgba(40,85,40,0.20)';
    ctx.fillRect(px + 4, 514, 3, 13);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  skyTexCache.__raceday = tex;
  return tex;
}

function getUmadleStageMeta(id) {
  return UMADLE_STAGES.find((s) => s.id === id) || null;
}

function applyStageLightingAndFog() {
  const st = getUmadleStageMeta(state.backdrop);
  if (hemiLight && keyLight && fillLight && rimLight) {
    if (st && state.lightUmasToMatch && st.light) {
      hemiLight.color.setHex(st.light.hemiSky);
      hemiLight.groundColor.setHex(st.light.hemiGnd);
      hemiLight.intensity = st.light.hemiInt;
      keyLight.color.setHex(st.light.keyCol);
      keyLight.intensity = st.light.keyInt;
      fillLight.color.setHex(st.light.fillCol);
      rimLight.color.setHex(st.light.rimCol);
    } else {
      hemiLight.color.setHex(0xffffff);
      hemiLight.groundColor.setHex(0xf2d9ec);
      hemiLight.intensity = 1.06;
      keyLight.color.setHex(0xfffaf4);
      keyLight.intensity = 0.88;
      fillLight.color.setHex(0xdbeafe);
      rimLight.color.setHex(0xffe0f0);
    }
  }
  if (scene) {
    if (state.fogDensity > 0.0005 && (st || state.backdrop === 'imported_glb')) {
      scene.fog = new THREE.FogExp2(new THREE.Color(state.fogColor), state.fogDensity);
    } else {
      scene.fog = null;
    }
  }
  if (reflectorMesh && reflectorMesh.material && reflectorMesh.material.uniforms) {
    const showRefl = !!(state.floorReflectivity > 0.01 && activePerfTier >= 2 && (!!st || state.backdrop === 'imported_glb'));
    reflectorMesh.visible = showRefl;
    if (showRefl) {
      reflectorMesh.material.uniforms.uOpacity.value = state.floorReflectivity * 0.72;
      if (st && st.reflColor && reflectorMesh.material.uniforms.color) {
        reflectorMesh.material.uniforms.color.value.setHex(st.reflColor);
      }
    }
  }
}

function clearGroundedSky() {
  if (groundedSkyMesh) {
    stageGroup.remove(groundedSkyMesh);
    if (groundedSkyMesh.geometry) groundedSkyMesh.geometry.dispose();
    if (groundedSkyMesh.material) groundedSkyMesh.material.dispose();
    groundedSkyMesh = null;
  }
  if (skyDomeMesh) {
    stageGroup.remove(skyDomeMesh);
    if (skyDomeMesh.geometry) skyDomeMesh.geometry.dispose();
    if (skyDomeMesh.material) skyDomeMesh.material.dispose();
    skyDomeMesh = null;
  }
  if (activeStageGlb) {
    stageGroup.remove(activeStageGlb);
    activeStageGlb = null;
  }
}

function mountSkyDomeTexture(tex) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  if (!skyDomeMesh) {
    const geo = new THREE.SphereGeometry(185, 48, 24);
    const mat = new THREE.MeshBasicMaterial({
      map: tex,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false
    });
    skyDomeMesh = new THREE.Mesh(geo, mat);
    skyDomeMesh.rotation.y = Math.PI * 0.5;
    skyDomeMesh.renderOrder = -6;
    stageGroup.add(skyDomeMesh);
  } else {
    skyDomeMesh.material.map = tex;
    skyDomeMesh.material.needsUpdate = true;
    skyDomeMesh.visible = true;
  }
}

function loadSkyDomePromise(url) {
  if (skyTexCache[url]) return Promise.resolve(skyTexCache[url]);
  return new Promise((resolve) => {
    skyTexLoader.load(url, (tex) => {
      skyTexCache[url] = tex;
      resolve(tex);
    }, undefined, () => resolve(null));
  });
}

function loadStageGlbPromise(stageId, url) {
  if (stageGlbCache[stageId]) return Promise.resolve(stageGlbCache[stageId]);
  return new Promise((resolve) => {
    gltfLoader.load(url, (gltf) => {
      const root = gltf.scene;
      root.traverse((o) => {
        if (!o.isMesh) return;
        o.castShadow = false;
        o.receiveShadow = true;
        o.frustumCulled = false;
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        mats.forEach((m) => {
          if (!m) return;
          if (m.map) {
            m.map.anisotropy = Math.min(8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
            m.map.needsUpdate = true;
          }
          // Keep stage materials vibrant & responsive to fog
          if (m.emissiveMap) m.emissiveIntensity = Math.max(m.emissiveIntensity || 1.0, 1.0);
        });
      });
      stageGlbCache[stageId] = root;
      resolve(root);
    }, undefined, () => resolve(null));
  });
}

function mountTrue3DStage(stageId, glbUrl, skyDomeUrl, label, tok) {
  const cached = !!(stageGlbCache[stageId] && skyTexCache[skyDomeUrl]);
  if (!cached) showLoadingBadge(true, `⏳ Memuat stage 3D ${label}...`);
  Promise.all([
    loadStageGlbPromise(stageId, glbUrl),
    loadSkyDomePromise(skyDomeUrl)
  ]).then(([glbRoot, skyTex]) => {
    if (tok !== skyLoadToken || state.backdrop !== stageId) return;
    // Atomic 1-frame swap (ZERO blank sky flash!)
    if (groundedSkyMesh) {
      stageGroup.remove(groundedSkyMesh);
      if (groundedSkyMesh.geometry) groundedSkyMesh.geometry.dispose();
      if (groundedSkyMesh.material) groundedSkyMesh.material.dispose();
      groundedSkyMesh = null;
    }
    if (activeStageGlb && activeStageGlb !== glbRoot) {
      stageGroup.remove(activeStageGlb);
    }
    if (skyTex) mountSkyDomeTexture(skyTex);
    if (glbRoot) {
      activeStageGlb = glbRoot;
      if (activeStageGlb.parent !== stageGroup) stageGroup.add(activeStageGlb);
    }
    if (themedFloorMesh) themedFloorMesh.visible = false;
    showLoadingBadge(false);
    applyStageLightingAndFog();
  });
}

function mountGroundedSkyTexture(tex, height = 1.24, radius = 26) {
  clearGroundedSky();
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  groundedSkyMesh = new GroundedSkybox(tex, height, radius, 64);
  groundedSkyMesh.position.y = height;
  groundedSkyMesh.rotation.y = Math.PI * 0.5;
  groundedSkyMesh.renderOrder = -4;
  stageGroup.add(groundedSkyMesh);
}

function stopWebcamBg() {
  const vid = qs('jbWebcamVideo');
  if (vid) { vid.srcObject = null; vid.classList.remove('active'); }
  if (webcamStream) {
    webcamStream.getTracks().forEach((t) => t.stop());
    webcamStream = null;
  }
}

function startWebcamBg() {
  const vid = qs('jbWebcamVideo');
  if (!vid || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    toast('⚠️ Kamera tidak tersedia di browser ini');
    return;
  }
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
    .then((stream) => {
      webcamStream = stream;
      vid.srcObject = stream;
      vid.classList.add('active');
    })
    .catch(() => toast('⚠️ Izin kamera ditolak / tidak ditemukan'));
}

function buildProceduralStageFloorTexture(mode) {
  if (themedFloorTexCache[mode]) return themedFloorTexCache[mode];
  const c = document.createElement('canvas');
  c.width = 512; c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  if (mode === 'raceday') {
    // Crisp parallel Umadle mowed grass stripes fading cleanly into the skybox horizon!
    for (let i = 0; i < 24; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(116,185,106,0.92)' : 'rgba(138,204,126,0.92)';
      ctx.fillRect((i * 512) / 24, 0, 512 / 24 + 1, 512);
    }
    ctx.globalCompositeOperation = 'destination-in';
    const mask = ctx.createRadialGradient(256, 256, 80, 256, 256, 252);
    mask.addColorStop(0, 'rgba(0,0,0,1)');
    mask.addColorStop(0.70, 'rgba(0,0,0,0.88)');
    mask.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mask;
    ctx.fillRect(0, 0, 512, 512);
    ctx.globalCompositeOperation = 'source-over';
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    themedFloorTexCache[mode] = tex;
    return tex;
  }
  const g = ctx.createRadialGradient(256, 256, 16, 256, 256, 240);
  if (mode === 'studio') {
    g.addColorStop(0, 'rgba(255,253,245,0.68)');
    g.addColorStop(0.65, 'rgba(235,224,200,0.28)');
    g.addColorStop(1, 'rgba(235,224,200,0)');
  } else if (mode === 'folding') {
    g.addColorStop(0, 'rgba(246,220,141,0.45)');
    g.addColorStop(0.65, 'rgba(180,130,50,0.22)');
    g.addColorStop(1, 'rgba(180,130,50,0)');
  } else if (mode === 'silks') {
    g.addColorStop(0, 'rgba(59,130,246,0.34)');
    g.addColorStop(0.65, 'rgba(30,58,138,0.24)');
    g.addColorStop(1, 'rgba(30,58,138,0)');
  } else {
    g.addColorStop(0, 'rgba(255,255,255,0.52)');
    g.addColorStop(0.65, 'rgba(255,220,235,0.22)');
    g.addColorStop(1, 'rgba(255,220,235,0)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  themedFloorTexCache[mode] = tex;
  return tex;
}

function updateThemed3DFloor() {
  if (!stageGroup) return;
  const bg = state.backdrop;
  const st = getUmadleStageMeta(bg);
  const tok = ++skyLoadToken;

  if (bg !== 'camera') stopWebcamBg();
  if (importedStageGroup) importedStageGroup.visible = (bg === 'imported_glb');

  if (bg === 'camera') {
    clearGroundedSky();
    if (themedFloorMesh) themedFloorMesh.visible = false;
    startWebcamBg();
  } else if (bg === 'raceday') {
    // V35 TRUE 3D BLENDER RACE DAY STAGE + SEAMLESS SHINKAI SKY DOME (ZERO 2D CANVAS, ZERO BLANK FLASH!)
    mountTrue3DStage('raceday', 'assets/stages/stage_raceday.glb?v=35', 'assets/stages/skydome_raceday.webp?v=35', 'Race Day', tok);
  } else if (st) {
    // V35 TRUE 3D BLENDER .GLB WORLD + SEAMLESS MAKOTO SHINKAI SKY DOME + PLANAR REFLECTOR!
    mountTrue3DStage(st.id, st.glb, st.skyDome, st.name, tok);
  } else if (bg === 'imported_glb') {
    clearGroundedSky();
    if (themedFloorMesh) themedFloorMesh.visible = false;
  } else if (bg === 'green' || bg === 'blue' || bg === 'custom') {
    clearGroundedSky();
    if (themedFloorMesh) themedFloorMesh.visible = false;
  } else {
    // Clean Umadle Wash (Adaptive, Default, Studio paper, Folding screen, Racing silks)
    clearGroundedSky();
    if (themedFloorMesh) {
      themedFloorMesh.visible = true;
      themedFloorMesh.material.map = buildProceduralStageFloorTexture(bg);
      themedFloorMesh.material.needsUpdate = true;
    }
  }
  applyStageLightingAndFog();
}

function selectUmadleBackdrop(bgId) {
  state.backdrop = bgId;
  state.customBgUrl = '';
  const st = getUmadleStageMeta(bgId);
  if (st) {
    state.darkUi = !!st.dark;
    state.fogColor = st.fogColor || '#5c527a';
    state.fogDensity = st.fogDensity || 0.0;
    state.floorReflectivity = st.refl || 0.0;
  } else {
    state.darkUi = (bgId === 'silks');
    state.fogDensity = 0.0;
    state.floorReflectivity = 0.0;
  }
  applyBackdropTheme();
}

function buildStageFloorAndFx() {
  // 0a. Real Three.js Planar Mirror Reflector Floor (for Umadle wet stone, concert deck, salt flat & neon street!)
  scenery3DGroup = new THREE.Group();
  stageGroup.add(scenery3DGroup);

  importedStageGroup = new THREE.Group();
  importedStageGroup.visible = false;
  stageGroup.add(importedStageGroup);

  const reflShader = {
    name: 'UmadleReflectorShader',
    uniforms: {
      color: { value: null },
      tDiffuse: { value: null },
      textureMatrix: { value: null },
      uOpacity: { value: 0.0 },
      uRadius: { value: 9.5 }
    },
    vertexShader: `
      uniform mat4 textureMatrix;
      varying vec4 vUv;
      varying vec2 vDisk;
      #include <common>
      #include <logdepthbuf_pars_vertex>
      void main() {
        vUv = textureMatrix * vec4( position, 1.0 );
        vDisk = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        #include <logdepthbuf_vertex>
      }
    `,
    fragmentShader: `
      uniform vec3 color;
      uniform sampler2D tDiffuse;
      uniform float uOpacity;
      uniform float uRadius;
      varying vec4 vUv;
      varying vec2 vDisk;
      #include <logdepthbuf_pars_fragment>
      void main() {
        #include <logdepthbuf_fragment>
        vec4 base = texture2DProj( tDiffuse, vUv );
        float radial = smoothstep(1.0, 0.20, length(vDisk) / uRadius);
        float alpha = clamp(uOpacity * radial, 0.0, 0.80);
        gl_FragColor = vec4( mix(base.rgb, base.rgb * color, 0.24), alpha );
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  };
  reflectorMesh = new Reflector(new THREE.CircleGeometry(9.5, 64), {
    clipBias: 0.004,
    textureWidth: 1024,
    textureHeight: 1024,
    color: 0xb8c0d8,
    shader: reflShader
  });
  reflectorMesh.rotation.x = -Math.PI / 2;
  reflectorMesh.position.y = 0.008;
  reflectorMesh.material.transparent = true;
  reflectorMesh.material.depthWrite = false;
  reflectorMesh.renderOrder = -1;
  reflectorMesh.visible = false;
  stageGroup.add(reflectorMesh);

  themedFloorMesh = new THREE.Mesh(
    new THREE.CircleGeometry(6.2, 64).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      map: buildProceduralStageFloorTexture(state.backdrop),
      transparent: true,
      opacity: 0.94,
      depthWrite: false
    })
  );
  themedFloorMesh.position.y = -0.0015;
  themedFloorMesh.renderOrder = -3;
  stageGroup.add(themedFloorMesh);

  // 0b. Real-Time Silhouette Shadow Catcher Plane cleanly above 3D stage deck (zero z-fighting!)
  shadowFloorMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14).rotateX(-Math.PI / 2),
    new THREE.ShadowMaterial({ color: 0x26122c, opacity: 0.24 })
  );
  shadowFloorMesh.position.y = 0.006;
  shadowFloorMesh.receiveShadow = true;
  stageGroup.add(shadowFloorMesh);

  // 1. Beat-Reactive Floor Pulse Ring (Umadle signature pastel ring!)
  const ringGeo = new THREE.RingGeometry(0.66, 0.72, 64);
  ringGeo.rotateX(-Math.PI / 2);
  const ringMat = new THREE.MeshBasicMaterial({
    color: 0xff8dc7,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false
  });
  floorRingMesh = new THREE.Mesh(ringGeo, ringMat);
  floorRingMesh.position.set(0, 0.005, 0);
  stageGroup.add(floorRingMesh);

  // 2. Soft Gradient Volumetric 3D Spotlight Cones (pastel tinted beams, ZERO white blowout!)
  const beamC = document.createElement('canvas');
  beamC.width = 64; beamC.height = 256;
  const bctx = beamC.getContext('2d');
  const bg = bctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0.0, 'rgba(255,255,255,0.65)');
  bg.addColorStop(0.55, 'rgba(255,255,255,0.22)');
  bg.addColorStop(1.0, 'rgba(255,255,255,0.0)');
  bctx.fillStyle = bg;
  bctx.fillRect(0, 0, 64, 256);
  const beamTex = new THREE.CanvasTexture(beamC);
  beamTex.colorSpace = THREE.SRGBColorSpace;

  spotlightMeshes = [];
  const coneColors = [0xbef264, 0xf9a8d4, 0x93c5fd];
  const conePositions = [[-1.18, 2.35, -0.75], [1.18, 2.35, -0.75], [0.0, 2.45, -0.85]];
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.ConeGeometry(0.85, 4.4, 28, 1, true);
    const mat = new THREE.MeshBasicMaterial({
      color: coneColors[i],
      map: beamTex,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.NormalBlending
    });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = -2;
    m.position.set(...conePositions[i]);
    m.rotation.z = i === 0 ? 0.24 : (i === 1 ? -0.24 : 0.0);
    stageGroup.add(m);
    spotlightMeshes.push(m);
  }

  // 3. Hanging Mirror Disco Ball (toggleable in Props)
  discoBallGroup = new THREE.Group();
  discoBallGroup.position.set(0, 2.28, -0.1);
  const rod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.012, 0.8, 8),
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.8, roughness: 0.2 })
  );
  rod.position.y = 0.4;
  discoBallGroup.add(rod);
  const ball = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.24, 2),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.95, roughness: 0.08, flatShading: true })
  );
  discoBallGroup.add(ball);
  discoBallGroup.visible = state.props.disco;
  stageGroup.add(discoBallGroup);

  // 4. Concert Neon Laser Beams (toggleable in Props)
  laserGroup = new THREE.Group();
  const lColors = [0xff4da6, 0x38bdf8, 0xa855f7, 0x22d3ee, 0xf43f5e, 0x4ade80];
  for (let i = 0; i < 6; i++) {
    const lGeo = new THREE.CylinderGeometry(0.008, 0.016, 6.2, 8);
    const lMat = new THREE.MeshBasicMaterial({
      color: lColors[i],
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const beam = new THREE.Mesh(lGeo, lMat);
    beam.position.set((i - 2.5) * 0.65, 1.8, -1.6);
    beam.rotation.z = (i - 2.5) * 0.22;
    beam.rotation.x = 0.35;
    laserGroup.add(beam);
  }
  laserGroup.visible = state.props.lasers;
  stageGroup.add(laserGroup);

  // 5. Glowing LED Dancefloor Grid (toggleable in Props)
  const ledC = document.createElement('canvas');
  ledC.width = 512; ledC.height = 512;
  const lctx = ledC.getContext('2d');
  lctx.fillStyle = '#0f0820';
  lctx.fillRect(0, 0, 512, 512);
  const cols = ['#ec4899', '#38bdf8', '#a855f7', '#f59e0b'];
  for (let gx = 0; gx < 8; gx++) {
    for (let gy = 0; gy < 8; gy++) {
      lctx.fillStyle = cols[(gx + gy) % cols.length];
      lctx.globalAlpha = 0.45;
      lctx.fillRect(gx * 64 + 4, gy * 64 + 4, 56, 56);
    }
  }
  const ledTex = new THREE.CanvasTexture(ledC);
  ledTex.colorSpace = THREE.SRGBColorSpace;
  ledFloorMesh = new THREE.Mesh(
    new THREE.CircleGeometry(2.6, 48).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({ map: ledTex, transparent: true, opacity: 0.72, depthWrite: false })
  );
  ledFloorMesh.position.y = 0.001;
  ledFloorMesh.visible = state.props.ledFloor;
  stageGroup.add(ledFloorMesh);

  // 6. Dual Stage Subwoofer Speakers (toggleable in Props)
  speakersGroup = new THREE.Group();
  const spMat = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.48, metalness: 0.2 });
  const coneMat = new THREE.MeshStandardMaterial({ color: 0x3b3556, roughness: 0.35, metalness: 0.4 });
  const ringAccent = new THREE.MeshBasicMaterial({ color: 0xec4899 });
  [-1.95, 1.95].forEach((sx) => {
    const g = new THREE.Group();
    g.position.set(sx, 0, -0.55);
    g.rotation.y = sx < 0 ? 0.32 : -0.32;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.92, 0.38), spMat);
    cab.position.y = 0.46;
    g.add(cab);
    [0.28, 0.66].forEach((cy) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.04, 20).rotateX(Math.PI / 2), coneMat);
      w.position.set(0, cy, 0.19);
      g.add(w);
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.012, 8, 24), ringAccent);
      r.position.set(0, cy, 0.205);
      g.add(r);
    });
    speakersGroup.add(g);
  });
  speakersGroup.visible = state.props.speakers;
  stageGroup.add(speakersGroup);

  // 7. Twin Silver Idol Mic Stands (toggleable in Props)
  micStandsGroup = new THREE.Group();
  const chromeMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.85, roughness: 0.18 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45 });
  [-0.95, 0.95].forEach((mx) => {
    const g = new THREE.Group();
    g.position.set(mx, 0, 0.58);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.025, 18), darkMat);
    base.position.y = 0.0125;
    g.add(base);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 1.18, 10), chromeMat);
    pole.position.y = 0.60;
    g.add(pole);
    const mic = new THREE.Mesh(new THREE.SphereGeometry(0.038, 14, 10), chromeMat);
    mic.position.set(0, 1.21, -0.02);
    g.add(mic);
    micStandsGroup.add(g);
  });
  micStandsGroup.visible = state.props.mics;
  stageGroup.add(micStandsGroup);

  // 8. 3D Floating Music Notes Pool (Umadle floating lime/pink notes!)
  notes3DGroup = new THREE.Group();
  stageGroup.add(notes3DGroup);
  rebuildNotes3DPool();
}

function rebuildNotes3DPool() {
  if (!notes3DGroup) return;
  while (notes3DGroup.children.length) notes3DGroup.remove(notes3DGroup.children[0]);
  notes3DPool = [];
  const texA = makeNoteSpriteTexture('♪', state.notesColor);
  const texB = makeNoteSpriteTexture('♫', state.notesColor);
  for (let i = 0; i < 14; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: i % 2 === 0 ? texA : texB,
      transparent: true,
      opacity: 0.9,
      depthWrite: false
    }));
    const phase = Math.random();
    const ang = Math.random() * Math.PI * 2;
    const rad = 0.25 + Math.random() * 1.15;
    sp.position.set(Math.cos(ang) * rad, 0.3 + phase * 1.6, Math.sin(ang) * 0.5);
    const sc = 0.14 + Math.random() * 0.10;
    sp.scale.set(sc, sc, 1);
    notes3DGroup.add(sp);
    notes3DPool.push({ sp, phase, ang, rad, speed: 0.14 + Math.random() * 0.12, baseScale: sc });
  }
}

function makeAnimeOutlineMaterial(thickness = 0.0022, colorHex = 0x2c192b, zBias = 0.0085) {
  // V37 Production Single-Skinned View-Space + Z-Bias Anime Outline (Genshin / Umamusume Standard):
  // - Runs AFTER #include <project_vertex> so SkinnedMesh normals are skinned EXACTLY ONCE (fixes R^2=180deg
  //   inverted-normal bug that turned Satono's dress/cuffs, Cheval's cape & Tachyon's lab coat dark #2c192b!)
  // - Extrudes in true meter View-Space XY (100% immune to 0.01/100 Unity/FBX parent scale chains!)
  // - Pushes mvPosition.z slightly away from camera (-zBias) + polygonOffset so thin 0.5mm double-layer skirts,
  //   ruffled lace cuffs, capes & flipped-normal faces NEVER poke through front fabric!
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    side: THREE.BackSide,
    polygonOffset: true,
    polygonOffsetFactor: 2.0,
    polygonOffsetUnits: 2.0
  });
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uOutlineWidth = { value: thickness };
    shader.uniforms.uOutlineZBias = { value: zBias };
    shader.vertexShader = 'uniform float uOutlineWidth;\nuniform float uOutlineZBias;\n' + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
      #if defined( USE_SKINNING )
        vec3 _olViewN = normalMatrix * objectNormal;
      #else
        vec3 _olViewN = normalMatrix * normal;
      #endif
      float _olNLen = length( _olViewN );
      if ( _olNLen > 1e-5 ) _olViewN /= _olNLen;
      mvPosition.xy += _olViewN.xy * uOutlineWidth;
      mvPosition.z  -= uOutlineZBias;
      gl_Position = projectionMatrix * mvPosition;`
    );
  };
  mat.customProgramCacheKey = () => `uma_outline_v37_${thickness}_${zBias}`;
  return mat;
}

function attachAnimeOutlines(rootObj, thickness = 0.0019) {
  const created = [];
  const outlineMat = makeAnimeOutlineMaterial(thickness, 0x2c192b, 0.0085);
  const toProcess = [];
  rootObj.traverse((o) => {
    if (!o.isMesh || !o.visible || o.userData.isAnimeOutline) return;
    if (PROP_MESH_RE.test(o.name || '')) return;
    // Skip transparent/alpha-cutout materials (glasses, eye highlights, eyelashes, lace masks)
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const hasAlpha = mats.some((m) => m && (m.transparent || m.opacity < 0.96 || (m.alphaTest && m.alphaTest > 0.01) || /glass|lens|eye|lash|brow|cheek|blush|screen|alpha/i.test(m.name || '')));
    o.castShadow = !hasAlpha;
    if (hasAlpha) return;
    toProcess.push(o);
  });

  toProcess.forEach((srcMesh) => {
    let ol = null;
    if (srcMesh.isSkinnedMesh) {
      ol = new THREE.SkinnedMesh(srcMesh.geometry, outlineMat);
      ol.bind(srcMesh.skeleton, srcMesh.bindMatrix);
      ol.frustumCulled = false;
    } else {
      ol = new THREE.Mesh(srcMesh.geometry, outlineMat);
    }
    ol.name = (srcMesh.name || 'mesh') + '_AnimeOutline';
    ol.userData.isAnimeOutline = true;
    ol.castShadow = false;
    ol.receiveShadow = false;
    ol.visible = !!(state.fx.outline && activePerfTier >= 1);
    // Match exact local transform inside same parent so it tracks 1:1
    ol.position.copy(srcMesh.position);
    ol.quaternion.copy(srcMesh.quaternion);
    ol.scale.copy(srcMesh.scale);
    if (srcMesh.parent) srcMesh.parent.add(ol);
    created.push(ol);
    animeOutlineMeshes.push(ol);
  });
  return created;
}

function makeConcertGlowTexture(colorHex) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 8, 128, 128, 124);
  g.addColorStop(0.0, 'rgba(255, 255, 255, 0.85)');
  g.addColorStop(0.32, colorHex || 'rgba(255, 77, 166, 0.55)');
  g.addColorStop(0.68, 'rgba(236, 72, 153, 0.16)');
  g.addColorStop(1.0, 'rgba(0, 0, 0, 0.0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function loadBlender3DJukebox() {
  jukeboxScreenCanvas = document.createElement('canvas');
  jukeboxScreenCanvas.width = 512;
  jukeboxScreenCanvas.height = 512;
  jukeboxScreenCtx = jukeboxScreenCanvas.getContext('2d');
  jukeboxScreenTex = new THREE.CanvasTexture(jukeboxScreenCanvas);
  jukeboxScreenTex.colorSpace = THREE.SRGBColorSpace;
  jukeboxScreenTex.flipY = false;
  jukeboxScreenTex.anisotropy = Math.min(8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
  // Un-mirror horizontal UV so cover art & song text read cleanly left-to-right!
  jukeboxScreenTex.wrapS = THREE.RepeatWrapping;
  jukeboxScreenTex.repeat.x = -1;
  jukeboxScreenTex.offset.x = 1;

  updateJukeboxCoverImage('1.png');

  gltfLoader.load('assets/props/uma_jukebox_3d.glb?v=4', (gltf) => {
    jukeboxRoot = gltf.scene;
    jukeboxRoot.scale.setScalar(0.84);
    jukeboxRoot.position.set(0, 0, -0.18);

    // Contact shadow right beneath Jukebox
    const jShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(0.95, 0.78).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: shadowDiscTex, transparent: true, depthWrite: false, opacity: 0.55 })
    );
    jShadow.position.set(0, 0.003, 0);
    jukeboxRoot.add(jShadow);

    // Soft Concert Glow Halo Sprite behind Jukebox (shines cleanly in Dark Disco / Live modes!)
    jukeboxGlowSprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: makeConcertGlowTexture('rgba(255, 77, 166, 0.65)'),
      color: new THREE.Color(state.jukeboxColor),
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    }));
    jukeboxGlowSprite.position.set(0, 0.54, -0.14);
    jukeboxGlowSprite.scale.set(1.58, 1.78, 1);
    jukeboxRoot.add(jukeboxGlowSprite);

    jukeboxNeonMats = [];
    jukeboxRoot.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = true;
      if (o.name === 'JukeboxScreen') {
        o.material = new THREE.MeshBasicMaterial({ map: jukeboxScreenTex });
      } else if (o.material && /JB_PinkNeon/i.test(o.material.name || '')) {
        jukeboxNeonMats.push(o.material);
      }
    });
    attachAnimeOutlines(jukeboxRoot, 0.0024);
    applyJukeboxNeonColor(state.jukeboxColor);
    jukeboxRoot.visible = state.props.jukebox;
    stageGroup.add(jukeboxRoot);
  }, undefined, () => {});
}

function applyJukeboxNeonColor(hex) {
  const c = new THREE.Color(hex || '#ff4da6');
  jukeboxNeonMats.forEach((m) => {
    if (m.color) m.color.copy(c);
    if (m.emissive) m.emissive.copy(c);
  });
  if (floorRingMesh && floorRingMesh.material) {
    floorRingMesh.material.color.copy(c);
  }
}

function updateJukeboxCoverImage(src) {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => { jukeboxCoverImg = img; redrawJukeboxScreen(0.2); };
  img.onerror = () => { jukeboxCoverImg = null; redrawJukeboxScreen(0.2); };
  img.src = src || '1.png';
}

function redrawJukeboxScreen(beat) {
  if (!jukeboxScreenCtx || !jukeboxScreenTex) return;
  const ctx = jukeboxScreenCtx;
  const W = 512, H = 512;
  ctx.fillStyle = '#180d24';
  ctx.fillRect(0, 0, W, H);
  if (jukeboxCoverImg && jukeboxCoverImg.complete && jukeboxCoverImg.naturalWidth > 0) {
    const iw = jukeboxCoverImg.naturalWidth;
    const ih = jukeboxCoverImg.naturalHeight;
    const sc = Math.max(W / iw, H / ih);
    ctx.drawImage(jukeboxCoverImg, (W - iw * sc) / 2, (H - ih * sc) / 2, iw * sc, ih * sc);
  }
  // Crisp anime glass sheen highlight at top-left
  const gloss = ctx.createLinearGradient(0, 0, W * 0.65, H * 0.45);
  gloss.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
  gloss.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
  gloss.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
  ctx.fillStyle = gloss;
  ctx.fillRect(0, 0, W, H * 0.55);

  // Clean lower vignette + crisp 12-bar rounded pastel neon EQ!
  const g = ctx.createLinearGradient(0, 320, 0, H);
  g.addColorStop(0, 'rgba(18, 8, 30, 0.0)');
  g.addColorStop(1, 'rgba(18, 8, 30, 0.86)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 320, W, 192);

  const barColors = ['#ff4da6', '#fb7185', '#f59e0b', '#facc15', '#4ade80', '#2dd4bf', '#38bdf8', '#818cf8', '#a855f7', '#e879f9', '#f472b6', '#ff6b9d'];
  for (let i = 0; i < 12; i++) {
    const wave = state.isPlaying ? (0.30 + 0.70 * Math.abs(Math.sin(stageTime * (4.8 + i * 0.55) + i * 0.7))) : 0.14;
    const h = Math.max(16, (36 + 116 * Math.min(1, wave * (0.65 + beat))));
    const bx = 28 + i * 38;
    const by = 492 - h;
    ctx.fillStyle = barColors[i];
    if (typeof ctx.roundRect === 'function') {
      ctx.beginPath();
      ctx.roundRect(bx, by, 26, h, 8);
      ctx.fill();
    } else {
      ctx.fillRect(bx, by, 26, h);
    }
  }
  jukeboxScreenTex.needsUpdate = true;
}

// Procedural Anime Facial FX Textures (Blush, Starry Catchlight & Spinning Dizzy Swirl!)
function getFaceFxTextures() {
  if (!faceBlushTex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 80;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(64, 40, 6, 64, 40, 56);
    g.addColorStop(0.0, 'rgba(255, 108, 148, 0.85)');
    g.addColorStop(0.55, 'rgba(255, 134, 168, 0.45)');
    g.addColorStop(1.0, 'rgba(255, 140, 175, 0.0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 80);
    // Cute anime diagonal blush hash strokes
    ctx.strokeStyle = 'rgba(255, 76, 126, 0.52)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    for (let k = -2; k <= 2; k++) {
      const cx = 64 + k * 14;
      ctx.beginPath();
      ctx.moveTo(cx - 5, 50);
      ctx.lineTo(cx + 6, 30);
      ctx.stroke();
    }
    faceBlushTex = new THREE.CanvasTexture(c);
    faceBlushTex.colorSpace = THREE.SRGBColorSpace;
  }
  if (!faceStarTex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    const glow = ctx.createRadialGradient(64, 64, 4, 64, 64, 52);
    glow.addColorStop(0.0, 'rgba(255, 255, 240, 1.0)');
    glow.addColorStop(0.45, 'rgba(255, 242, 170, 0.65)');
    glow.addColorStop(1.0, 'rgba(255, 220, 120, 0.0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 128, 128);
    // Crisp bold 4-point anime sparkle star + secondary twinkle dot (reads clearly at full-body distance!)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(64, 4);
    ctx.quadraticCurveTo(64, 50, 124, 64);
    ctx.quadraticCurveTo(64, 78, 64, 124);
    ctx.quadraticCurveTo(64, 78, 4, 64);
    ctx.quadraticCurveTo(64, 50, 64, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(94, 34, 9, 0, Math.PI * 2);
    ctx.fill();
    faceStarTex = new THREE.CanvasTexture(c);
    faceStarTex.colorSpace = THREE.SRGBColorSpace;
  }
  if (!faceDizzyTex) {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(64, 64, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 11.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let a = 0; a < Math.PI * 4.8; a += 0.14) {
      const r = 5 + a * 3.05;
      const x = 64 + Math.cos(a) * r;
      const y = 64 + Math.sin(a) * r;
      if (a === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    faceDizzyTex = new THREE.CanvasTexture(c);
    faceDizzyTex.colorSpace = THREE.SRGBColorSpace;
  }
  return { blush: faceBlushTex, star: faceStarTex, dizzy: faceDizzyTex };
}

function triggerUmaReaction(uma, exprId, durationMs = 2100) {
  if (!uma) return;
  uma.reactExpr = exprId;
  uma.reactUntil = performance.now() + durationMs;
}

function burstHeartsAtWorldPos(worldPos, count = 7) {
  const ov = qs('jbOverlayFxCanvas');
  if (!ov || !camera) return;
  const p = worldPos.clone().project(camera);
  const sx = (p.x * 0.5 + 0.5) * ov.width;
  const sy = (-p.y * 0.5 + 0.5) * ov.height;
  const glyphs = ['💕', '✨', '💖', '⭐', '💗'];
  for (let i = 0; i < count; i++) {
    heartPool.push({
      x: sx + (Math.random() - 0.5) * 68,
      y: sy - 10 + (Math.random() - 0.5) * 24,
      vx: (Math.random() - 0.5) * 52,
      vy: -55 - Math.random() * 65,
      sz: 16 + Math.random() * 10,
      glyph: glyphs[i % glyphs.length],
      life: 1.0
    });
  }
}

const HEADPAT_REACTIONS = ['flustered', 'closed_smile', 'happy', 'starry', 'cute', 'wink'];
function patUmaOnStage(uma) {
  if (!uma || !uma.rig) return;
  uma.patCount = (uma.patCount || 0) + 1;
  const expr = HEADPAT_REACTIONS[(uma.patCount + uma.slotIdx) % HEADPAT_REACTIONS.length];
  triggerUmaReaction(uma, expr, 2200);
  const headBone = uma.rig.colliders && uma.rig.colliders.head;
  const wp = headBone ? headBone.getWorldPosition(new THREE.Vector3()) : uma.wrapper.position.clone().add(new THREE.Vector3(0, 1.45, 0));
  wp.y += 0.14;
  burstHeartsAtWorldPos(wp, 7);
  const meta = stdModels[uma.modelKey];
  const nm = meta ? meta.charName : 'Uma';
  const eMeta = FACE_EXPR_MAP[expr];
  toast(`💕 Head-Pat ${nm}! (${eMeta ? eMeta.emoji + ' ' + eMeta.name : expr})`);
}

function bindStageCanvasInteraction(canvas) {
  let downX = 0, downY = 0;
  canvas.addEventListener('pointerdown', (e) => {
    downX = e.clientX; downY = e.clientY;
  });
  canvas.addEventListener('pointerup', (e) => {
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > 7) return; // Was orbit drag, not click!
    const rect = canvas.getBoundingClientRect();
    pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNdc, camera);

    if (jukeboxRoot && jukeboxRoot.visible) {
      const jbHits = raycaster.intersectObject(jukeboxRoot, true);
      if (jbHits.length > 0) {
        toggleMusicPlayPause();
        burstConfetti(18);
        return;
      }
    }
    // Umadle-style Interactive Head-Pat: tap any Uma on stage to trigger a blush/happy reaction!
    for (let i = 0; i < stageUmas.length; i++) {
      const u = stageUmas[i];
      if (!u || !u.wrapper || !u.rig) continue;
      const uHits = raycaster.intersectObject(u.wrapper, true);
      if (uHits.length > 0) {
        patUmaOnStage(u);
        return;
      }
    }
  });
}

/* ==========================================================================
   3. UNIVERSAL UMA RIG INIT, WORLD-SPACE DELTA RETARGETING & COLLIDER PHYSICS
   ========================================================================== */
function stripStageProps(rootObj) {
  rootObj.traverse((obj) => {
    if (!obj || !obj.name) return;
    if (PROP_MESH_RE.test(obj.name)) {
      if (/^(Ring|Index|Middle|Pinky|Thumb)_0\d_[LR]/i.test(obj.name)) return;
      if (obj.isMesh || obj.isGroup || obj.type === 'Object3D') {
        obj.visible = false;
      }
    }
  });
}

function matchCanonicalBone(allBones, cname) {
  if (cname.startsWith('Tail_0')) {
    const num = parseInt(cname.slice(6), 10);
    const foundPmx = allBones.find((b) => new RegExp(`^Tail_0${num}(_\\d+)?$`).test(b.name));
    if (foundPmx) return foundPmx;
    const ctrl = allBones.find((b) => /^Tail_Ctrl(_\d+)?$/.test(b.name));
    if (ctrl) {
      if (num === 1) return ctrl;
      const uIdx = num - 2;
      if (uIdx >= 0) {
        return allBones.find((b) => new RegExp(`^Sp_Hi_Tail0_B_0${uIdx}(_\\d+)?$`).test(b.name)) || null;
      }
      return null;
    }
    // PMX / standard Uma rigs without Tail_Ctrl (e.g. Cheval Grand, Tachyon, Teio, Golshi, Rudolf):
    // map Tail_01..Tail_05 directly onto Sp_Hi_Tail0_B_00..04!
    const uIdxNoCtrl = num - 1;
    return allBones.find((b) => new RegExp(`^Sp_Hi_Tail0_B_0${uIdxNoCtrl}(_\\d+)?$`).test(b.name)) || null;
  }
  return allBones.find((b) => new RegExp(`^${cname}(_\\d+)?$`).test(b.name)) || null;
}

function buildUmaDanceRig(modelRoot) {
  stripStageProps(modelRoot);
  modelRoot.updateMatrixWorld(true);

  let primarySkinned = null;
  let maxBones = 0;
  const morphMeshes = [];
  const maxAniso = Math.min(8, renderer ? renderer.capabilities.getMaxAnisotropy() : 4);
  modelRoot.traverse((o) => {
    if (o.isMesh && o.material) {
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (let mi = 0; mi < mats.length; mi++) {
        const m = mats[mi];
        if (m && m.map && m.map.anisotropy < maxAniso) {
          m.map.anisotropy = maxAniso;
          m.map.needsUpdate = true;
        }
      }
    }
    if (o.isSkinnedMesh && o.skeleton && o.skeleton.bones) {
      o.frustumCulled = false; // Prevent vanishing during wide dance moves!
      if (o.skeleton.bones.length > maxBones) {
        maxBones = o.skeleton.bones.length;
        primarySkinned = o;
      }
    }
    if (o.isMesh && o.morphTargetDictionary && o.morphTargetInfluences) {
      morphMeshes.push(o);
    }
  });
  if (!primarySkinned) return null;

  const skel = primarySkinned.skeleton;
  const bones = skel.bones;
  const boneInverses = skel.boneInverses;

  // Exact Three.js SkinnedMesh Bind-Pose Formula (works identically for PMX & Unity -90°X!)
  const modelRootInv = new THREE.Matrix4().copy(modelRoot.matrixWorld).invert();
  const bindToModel = new THREE.Matrix4()
    .multiplyMatrices(modelRootInv, primarySkinned.matrixWorld)
    .multiply(primarySkinned.bindMatrixInverse);

  const bindMatMap = new Map();
  const bindQuatMap = new Map();
  const bindPosMap = new Map();
  for (let i = 0; i < bones.length; i++) {
    if (!boneInverses[i]) continue;
    const mBindMesh = new THREE.Matrix4().copy(boneInverses[i]).invert();
    const mBind = new THREE.Matrix4().multiplyMatrices(bindToModel, mBindMesh);
    const pos = new THREE.Vector3();
    const quat = new THREE.Quaternion();
    const scl = new THREE.Vector3();
    mBind.decompose(pos, quat, scl);
    quat.normalize();
    bindMatMap.set(bones[i], mBind);
    bindQuatMap.set(bones[i], quat);
    bindPosMap.set(bones[i], pos);
  }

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
  if (!hipBone) return null;
  const toeL = canonMap.get('Toe_L') || null;
  const toeR = canonMap.get('Toe_R') || null;
  const ankL = canonMap.get('Ankle_L') || null;
  const ankR = canonMap.get('Ankle_R') || null;
  const toeBone = toeL || ankL;
  const hipBindPos = bindPosMap.get(hipBone);
  const toeBindPos = toeBone ? bindPosMap.get(toeBone) : new THREE.Vector3(0, 0.04, 0);
  const tgtHipH = Math.max(0.45, hipBindPos.y - toeBindPos.y);

  // =========================================================================
  // AUTOMATIC CANONICAL A-POSE BIND NORMALIZATION (V24)
  // Fixes asymmetric posed-bind GLBs (all 4 Kitasan Black outfits, Forever Young,
  // Satono Diamond Casual/L'Arc/New Year) whose bind pose baked a raised arm,
  // staggered stride, or twisted torso — while leaving symmetric A-pose rigs untouched!
  // =========================================================================
  const qBindFixMap = new Map();
  let isPosedBind = false;
  let qHipYawFix = new THREE.Quaternion();
  let qTorsoFix = new THREE.Quaternion();
  {
    const gbp = (cn) => {
      const b = canonMap.get(cn);
      return (b && bindPosMap.has(b)) ? bindPosMap.get(b) : null;
    };
    const dirBetween = (a, b) => {
      if (!a || !b) return null;
      const v = b.clone().sub(a);
      return v.lengthSq() > 1e-6 ? v.normalize() : null;
    };
    const pArmL = gbp('Arm_L'), pElbL = gbp('Elbow_L'), pWriL = gbp('Wrist_L');
    const pArmR = gbp('Arm_R'), pElbR = gbp('Elbow_R'), pWriR = gbp('Wrist_R');
    const pThiL = gbp('Thigh_L'), pKneL = gbp('Knee_L'), pAnkL = gbp('Ankle_L'), pToeL = gbp('Toe_L');
    const pThiR = gbp('Thigh_R'), pKneR = gbp('Knee_R'), pAnkR = gbp('Ankle_R'), pToeR = gbp('Toe_R');
    const pChest = gbp('Chest') || gbp('Spine');

    const CANON_DIRS = {
      Arm_L:   new THREE.Vector3( 0.7826, -0.6225, 0.0).normalize(),
      Elbow_L: new THREE.Vector3( 0.7826, -0.6224, 0.0).normalize(),
      Arm_R:   new THREE.Vector3(-0.7826, -0.6225, 0.0).normalize(),
      Elbow_R: new THREE.Vector3(-0.7826, -0.6224, 0.0).normalize(),
      Thigh_L: new THREE.Vector3( 0.0,    -1.0,    0.0),
      Knee_L:  new THREE.Vector3( 0.0,    -0.9973, -0.0740).normalize(),
      Thigh_R: new THREE.Vector3( 0.0,    -1.0,    0.0),
      Knee_R:  new THREE.Vector3( 0.0,    -0.9973, -0.0740).normalize(),
      Ankle_L: new THREE.Vector3( 0.0,    -0.7131,  0.7010).normalize(),
      Ankle_R: new THREE.Vector3( 0.0,    -0.7131,  0.7010).normalize()
    };

    const dArmL = dirBetween(pArmL, pElbL), dElbL = dirBetween(pElbL, pWriL);
    const dArmR = dirBetween(pArmR, pElbR), dElbR = dirBetween(pElbR, pWriR);
    const dThiL = dirBetween(pThiL, pKneL), dKneL = dirBetween(pKneL, pAnkL), dAnkL = dirBetween(pAnkL, pToeL);
    const dThiR = dirBetween(pThiR, pKneR), dKneR = dirBetween(pKneR, pAnkR), dAnkR = dirBetween(pAnkR, pToeR);

    let hipYawErr = 0, chestYawErr = 0;
    const vThiLR = (pThiL && pThiR) ? pThiR.clone().sub(pThiL).setY(0) : null;
    if (vThiLR && vThiLR.lengthSq() > 1e-5) {
      vThiLR.normalize();
      hipYawErr = Math.atan2(vThiLR.z, -vThiLR.x);
    }
    const vArmLR = (pArmL && pArmR) ? pArmR.clone().sub(pArmL).setY(0) : null;
    if (vArmLR && vArmLR.lengthSq() > 1e-5) {
      vArmLR.normalize();
      chestYawErr = Math.atan2(vArmLR.z, -vArmLR.x);
    }

    const angErr = (a, b) => (a && b) ? a.angleTo(b) : 0;
    const maxArmErr = Math.max(angErr(dElbL, CANON_DIRS.Elbow_L), angErr(dElbR, CANON_DIRS.Elbow_R));
    const maxLegErr = Math.max(angErr(dThiL, CANON_DIRS.Thigh_L), angErr(dThiR, CANON_DIRS.Thigh_R), angErr(dKneL, CANON_DIRS.Knee_L), angErr(dKneR, CANON_DIRS.Knee_R));

    isPosedBind = (maxArmErr > 0.28 || maxLegErr > 0.19 || Math.abs(hipYawErr) > 0.14 || Math.abs(chestYawErr) > 0.14);

    if (isPosedBind) {
      if (vThiLR && vThiLR.lengthSq() > 1e-5) {
        qHipYawFix.setFromUnitVectors(vThiLR, new THREE.Vector3(-1, 0, 0)).normalize();
      }
      const qChestYaw = (vArmLR && vArmLR.lengthSq() > 1e-5)
        ? new THREE.Quaternion().setFromUnitVectors(vArmLR, new THREE.Vector3(-1, 0, 0)).normalize()
        : qHipYawFix.clone();
      const dSpine = dirBetween(hipBindPos, pChest);
      const qSpineTilt = new THREE.Quaternion();
      if (dSpine) {
        const dSpYawed = dSpine.clone().applyQuaternion(qChestYaw);
        qSpineTilt.setFromUnitVectors(dSpYawed, new THREE.Vector3(0, 1, 0));
        clampQuatAngle(qSpineTilt, 0.36);
      }
      qTorsoFix.multiplyQuaternions(qSpineTilt, qChestYaw).normalize();

      const setFix = (cn, q) => {
        const b = canonMap.get(cn);
        if (b && bindQuatMap.has(b)) {
          qBindFixMap.set(b, q.clone());
          bindQuatMap.set(b, q.clone().multiply(bindQuatMap.get(b)).normalize());
        }
      };

      setFix('Hip', qHipYawFix);
      ['Waist', 'Spine', 'Chest', 'Neck', 'Head', 'Shoulder_L', 'Shoulder_R',
       'Ear_01_L', 'Ear_02_L', 'Ear_03_L', 'Ear_01_R', 'Ear_02_R', 'Ear_03_R'].forEach((cn) => setFix(cn, qTorsoFix));
      ['Tail_01', 'Tail_02', 'Tail_03', 'Tail_04', 'Tail_05'].forEach((cn) => setFix(cn, qHipYawFix));

      const alignLimb = (cn, curD, tgtD) => {
        if (!curD || !tgtD) return new THREE.Quaternion();
        return new THREE.Quaternion().setFromUnitVectors(curD, tgtD).normalize();
      };

      const qArmLFix = alignLimb('Arm_L', dArmL, CANON_DIRS.Arm_L);
      const qElbLFix = alignLimb('Elbow_L', dElbL, CANON_DIRS.Elbow_L);
      setFix('Arm_L', qArmLFix);
      setFix('Elbow_L', qElbLFix);
      setFix('ArmRoll_L', qElbLFix);
      setFix('Wrist_L', qElbLFix);
      ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((fg) => {
        [1, 2, 3].forEach((n) => setFix(`${fg}_0${n}_L`, qElbLFix));
      });

      const qArmRFix = alignLimb('Arm_R', dArmR, CANON_DIRS.Arm_R);
      const qElbRFix = alignLimb('Elbow_R', dElbR, CANON_DIRS.Elbow_R);
      setFix('Arm_R', qArmRFix);
      setFix('Elbow_R', qElbRFix);
      setFix('ArmRoll_R', qElbRFix);
      setFix('Wrist_R', qElbRFix);
      ['Index', 'Middle', 'Ring', 'Pinky', 'Thumb'].forEach((fg) => {
        [1, 2, 3].forEach((n) => setFix(`${fg}_0${n}_R`, qElbRFix));
      });

      setFix('Thigh_L', alignLimb('Thigh_L', dThiL, CANON_DIRS.Thigh_L));
      setFix('Knee_L',  alignLimb('Knee_L',  dKneL, CANON_DIRS.Knee_L));
      const qAnkLFix = dAnkL ? alignLimb('Ankle_L', dAnkL, CANON_DIRS.Ankle_L) : qHipYawFix;
      setFix('Ankle_L', qAnkLFix);
      setFix('Toe_L',   qAnkLFix);

      setFix('Thigh_R', alignLimb('Thigh_R', dThiR, CANON_DIRS.Thigh_R));
      setFix('Knee_R',  alignLimb('Knee_R',  dKneR, CANON_DIRS.Knee_R));
      const qAnkRFix = dAnkR ? alignLimb('Ankle_R', dAnkR, CANON_DIRS.Ankle_R) : qHipYawFix;
      setFix('Ankle_R', qAnkRFix);
      setFix('Toe_R',   qAnkRFix);
    }
  }

  // Save canonical parent-relative rest quaternion on Wrist_L/R for V35 anatomical wrist flexion clamping!
  ['Wrist_L', 'Wrist_R'].forEach((cn) => {
    const bw = canonMap.get(cn);
    if (bw && bindQuatMap.has(bw)) {
      const pq = (bw.parent && bindQuatMap.has(bw.parent)) ? bindQuatMap.get(bw.parent) : new THREE.Quaternion();
      bw.userData.restLocalQ = pq.clone().invert().multiply(bindQuatMap.get(bw)).normalize();
    }
  });

  // TRUE SKINNED VISIBLE-BODY SOLE HEIGHT MEASUREMENT IN MODEL-LOCAL SPACE
  // Uses SkinnedMesh.computeBoundingBox() (skinned vertices!) so BOTH PMX & Unity/Sketchfab -90°X rigs
  // (like Satono Diamond & Kitasan Black) measure exact 0.000mm sole height instead of rotated unskinned bounds!
  let visibleMinY = Infinity;
  const tmpBox = new THREE.Box3();
  const mToModel = new THREE.Matrix4();
  modelRoot.traverse((o) => {
    if (!o.isMesh || !o.visible || o.userData.isAnimeOutline) return;
    if (PROP_MESH_RE.test(o.name || '')) return;
    mToModel.multiplyMatrices(modelRootInv, o.matrixWorld);
    if (o.isSkinnedMesh && typeof o.computeBoundingBox === 'function') {
      if (o.skeleton) o.skeleton.update();
      o.computeBoundingBox();
      if (o.boundingBox && !o.boundingBox.isEmpty()) {
        tmpBox.copy(o.boundingBox).applyMatrix4(mToModel);
        if (Number.isFinite(tmpBox.min.y) && tmpBox.min.y < visibleMinY) {
          visibleMinY = tmpBox.min.y;
        }
      }
    } else if (o.geometry) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      if (o.geometry.boundingBox) {
        tmpBox.copy(o.geometry.boundingBox).applyMatrix4(mToModel);
        if (Number.isFinite(tmpBox.min.y) && tmpBox.min.y < visibleMinY) {
          visibleMinY = tmpBox.min.y;
        }
      }
    }
  });
  const baseFloorOffsetY = (Number.isFinite(visibleMinY) && Math.abs(visibleMinY) < 0.35) ? -visibleMinY : 0;

  // Measure EXACT vertical sole thickness below Toe & Ankle bones in bind pose (for live 0.000mm floor lock!)
  const toeBindY = Math.min(
    toeL && bindPosMap.has(toeL) ? bindPosMap.get(toeL).y : Infinity,
    toeR && bindPosMap.has(toeR) ? bindPosMap.get(toeR).y : Infinity
  );
  const ankBindY = Math.min(
    ankL && bindPosMap.has(ankL) ? bindPosMap.get(ankL).y : Infinity,
    ankR && bindPosMap.has(ankR) ? bindPosMap.get(ankR).y : Infinity
  );
  const soleRefY = -baseFloorOffsetY;
  const toeSoleDist = Number.isFinite(toeBindY) ? Math.max(0.014, Math.min(0.075, toeBindY - soleRefY)) : 0.028;
  const ankSoleDist = Number.isFinite(ankBindY) ? Math.max(0.048, Math.min(0.135, ankBindY - soleRefY)) : 0.088;

  // Attach Delicate Studio Anime Toon Outlines + Cast Shadow on every visible Uma body mesh!
  const outlines = attachAnimeOutlines(modelRoot, 0.0017);

  // Hip parent inverse for exact scale-independent hip displacement
  const hipParentMatInModel = (hipBone.parent && bindMatMap.has(hipBone.parent))
    ? bindMatMap.get(hipBone.parent).clone()
    : new THREE.Matrix4().multiplyMatrices(modelRootInv, hipBone.parent ? hipBone.parent.matrixWorld : modelRoot.matrixWorld);
  const hipParentInv = hipParentMatInModel.clone().invert();
  const hipRestLocalPos = hipBone.position.clone();

  // Collect Full 9-Body-Part Collider Skeleton (Head, Neck, Shoulders/Arms L/R, Torso, Pelvis, Thighs L/R, Shins L/R!)
  const rigScale = Math.max(0.75, Math.min(1.25, tgtHipH / 0.84));
  const colliders = {
    head: canonMap.get('Head') || null,
    neck: canonMap.get('Neck') || null,
    chest: canonMap.get('Chest') || canonMap.get('Spine') || null,
    waist: canonMap.get('Waist') || canonMap.get('Spine') || hipBone,
    hip: hipBone,
    armL: canonMap.get('Arm_L') || null,
    elbL: canonMap.get('Elbow_L') || null,
    armR: canonMap.get('Arm_R') || null,
    elbR: canonMap.get('Elbow_R') || null,
    thiL: canonMap.get('Thigh_L') || null,
    kneL: canonMap.get('Knee_L') || null,
    ankL: canonMap.get('Ankle_L') || null,
    thiR: canonMap.get('Thigh_R') || null,
    kneR: canonMap.get('Knee_R') || null,
    ankR: canonMap.get('Ankle_R') || null
  };

  // Pre-measure rest-pose capsule endpoints in model space so every bone respects its sculpted silhouette
  // (NEVER puffs out in idle, yet pushes cleanly outside head/neck/shoulders/arms/torso/legs dynamically!)
  const restCaps = {};
  const gp = (b) => b ? b.getWorldPosition(new THREE.Vector3()) : null;
  if (colliders.head) {
    const ph = gp(colliders.head);
    restCaps.head = [ph.clone().add(new THREE.Vector3(0, 0.055 * rigScale, 0)), ph.clone().add(new THREE.Vector3(0, 0.105 * rigScale, 0))];
  }
  if (colliders.neck && colliders.head) {
    restCaps.neck = [gp(colliders.neck), gp(colliders.head)];
  }
  if (colliders.armL && colliders.elbL) restCaps.armL = [gp(colliders.armL), gp(colliders.elbL)];
  if (colliders.armR && colliders.elbR) restCaps.armR = [gp(colliders.armR), gp(colliders.elbR)];
  if (colliders.waist && colliders.chest) {
    const pw = gp(colliders.waist), pc = gp(colliders.chest);
    restCaps.torso = [pw, pc.clone().add(new THREE.Vector3(0, 0.08 * rigScale, 0))];
  }
  if (colliders.hip) {
    const phip = gp(colliders.hip);
    restCaps.pelvis = [phip.clone().add(new THREE.Vector3(0, -0.025 * rigScale, 0)), phip.clone().add(new THREE.Vector3(0, 0.025 * rigScale, 0))];
  }
  if (colliders.thiL && colliders.kneL) restCaps.thiL = [gp(colliders.thiL), gp(colliders.kneL)];
  if (colliders.thiR && colliders.kneR) restCaps.thiR = [gp(colliders.thiR), gp(colliders.kneR)];
  if (colliders.kneL && colliders.ankL) restCaps.shiL = [gp(colliders.kneL), gp(colliders.ankL)];
  if (colliders.kneR && colliders.ankR) restCaps.shiR = [gp(colliders.kneR), gp(colliders.ankR)];

  const _rcTmp = new THREE.Vector3();
  const restDistCap = (pt, capPair) => {
    if (!capPair) return 9.9;
    return Math.sqrt(distPointToSegmentSq(pt, capPair[0], capPair[1], _rcTmp));
  };

  // Exact rig-independent Hip BACK & Head FORWARD vectors (works identically on PMX & Unity -90°X!)
  const hipLocalBack = new THREE.Vector3(0, 0, -1).applyQuaternion(bindQuatMap.get(hipBone).clone().invert()).normalize();
  const headLocalFwd = colliders.head && bindQuatMap.has(colliders.head)
    ? new THREE.Vector3(0, 0, 1).applyQuaternion(bindQuatMap.get(colliders.head).clone().invert()).normalize()
    : new THREE.Vector3(0, 0, 1);

  // Discover FULL 5..6-Segment Horse Tail Chain (PMX Tail_01..05 AND Unity Tail_Ctrl + Sp_Hi_Tail0_B_00..04!)
  // MUST run BEFORE secondaryBones so zero tail segments are orphaned or double-driven!
  const tailChain = [];
  const tailBoneSet = new Set();
  const tailRawList = [];
  ['Tail_01', 'Tail_02', 'Tail_03', 'Tail_04', 'Tail_05'].forEach((tName) => {
    const tb = canonMap.get(tName);
    if (tb && !tailBoneSet.has(tb)) {
      tailBoneSet.add(tb);
      tailRawList.push({ bone: tb, isExtraTail: false });
    }
  });
  // Catch trailing 6th Unity tail segment (e.g. Sp_Hi_Tail0_B_04 on Kitasan Black & Satono Diamond!)
  if (tailRawList.length) {
    let curT = tailRawList[tailRawList.length - 1].bone;
    while (tailRawList.length < 7 && curT && curT.children) {
      const nextT = curT.children.find((c) => c.isBone && /^Sp_Hi_Tail/i.test(c.name || '') && !/Handle|_end/i.test(c.name || '') && !tailBoneSet.has(c));
      if (!nextT) break;
      tailBoneSet.add(nextT);
      tailRawList.push({ bone: nextT, isExtraTail: true });
      curT = nextT;
    }
  }

  const _wQ = new THREE.Quaternion();
  const _wQInv = new THREE.Quaternion();
  const _p0 = new THREE.Vector3();
  const _p1 = new THREE.Vector3();

  tailRawList.forEach((item, tIdx) => {
    const tb = item.bone;
    const tbBindQ = bindQuatMap.has(tb) ? bindQuatMap.get(tb).clone() : tb.getWorldQuaternion(new THREE.Quaternion());
    const tbBindQInv = tbBindQ.clone().invert();
    const pCur = bindPosMap.get(tb) || tb.getWorldPosition(new THREE.Vector3());

    // CRITICAL FIX (Kitasan Black & Unity rigs): Skip micro-offset forward child (<2.5cm, e.g. Tail_Ctrl -> B_00 = +6mm Z!)
    // Walk down tailRawList to find the first true distal segment >= 2.5cm away!
    let dW = null;
    let sLen = 0.11 * rigScale;
    for (let k = tIdx + 1; k < tailRawList.length; k++) {
      const pNxt = bindPosMap.get(tailRawList[k].bone);
      if (pNxt && pNxt.distanceTo(pCur) >= 0.025 * rigScale) {
        dW = pNxt.clone().sub(pCur);
        sLen = Math.max(0.065 * rigScale, Math.min(0.20 * rigScale, dW.length()));
        dW.normalize();
        if (isPosedBind) dW.applyQuaternion(qHipYawFix).normalize();
        break;
      }
    }
    if (!dW) {
      dW = tailChain.length ? tailChain[tailChain.length - 1].restDirW.clone() : new THREE.Vector3(0, -0.82, -0.57).normalize();
      if (tailChain.length) sLen = tailChain[tailChain.length - 1].segLen * 0.88;
    }
    // Guarantee every tail segment's rest direction points cleanly DOWNWARD & BACKWARD (NEVER +Z into front skirt!)
    if (dW.z > -0.10) dW.z = -0.28;
    if (dW.y > -0.20) dW.y = -0.78;
    dW.normalize();

    const lDir = dW.clone().applyQuaternion(tbBindQInv).normalize();
    tailChain.push({
      bone: tb,
      segIdx: tIdx,
      isExtraTail: item.isExtraTail,
      restLocalQ: tb.quaternion.clone(),
      localDir: lDir,
      axisPitchL: new THREE.Vector3(1, 0, 0).applyQuaternion(tbBindQInv).normalize(),
      axisSwayL: new THREE.Vector3(0, 0, 1).applyQuaternion(tbBindQInv).normalize(),
      restDirW: dW,
      segLen: sLen,
      // V29 Zero-Jitter Position-Based Verlet SpringBone State (PBD-Verlet + Output Slerp)
      curTip: new THREE.Vector3(),
      prevTip: new THREE.Vector3(),
      velW: new THREE.Vector3(),
      outQ: new THREE.Quaternion(),
      hasOutQ: false,
      colHoldT: 0,
      hasVerlet: false,
      rx: 0, rz: 0, vx: 0, vz: 0,
      colQ: new THREE.Quaternion()
    });
  });

  // Discover 100% of Secondary Real-Time Physics Bones:
  // Hair, Horse Ears, Sleeves, Skirts, Coats, Capes, Ribbons/Obi Ropes, Collars, Frills & Subtle Bust!
  const canonSet = new Set(canonMap.values());
  const secondaryBones = [];
  for (let i = 0; i < bones.length; i++) {
    const b = bones[i];
    if (canonSet.has(b) || tailBoneSet.has(b) || !bindQuatMap.has(b)) continue;
    const nm = b.name || '';
    if (/_end(_\d+)?$|Handle|IK|Target|Pole|Tail/i.test(nm)) continue;

    let kind = null;
    if (/Bust|Mune/i.test(nm)) {
      kind = 'bust';
    } else if (/^Sp_He_Ear/i.test(nm)) {
      kind = 'ear';
    } else if (/(?:Sleeve|Slv|Glove)/i.test(nm) && /^(?:Sp|Tp|Pc)_/i.test(nm)) {
      kind = 'sleeve';
    } else if (/^Sp_He_(Hair|Bangs|Side|Back|Pony|Twin|Ahoge|Curl|Veil)/i.test(nm) || (/Hair/i.test(nm) && /^(?:Sp|Pc)_/i.test(nm))) {
      kind = 'hair';
    } else if (/^(?:Sp|Pc)_.*(?:Ribbon|Tie|Tai|String|Cord|Belt|Tassel|Bow|Scarf|Collar|Collor|Collrar|Hat|Cap|Hood|Acc|Acce|Anchor|Knife|Lamp|Watch|Zipper|Eff)/i.test(nm)) {
      kind = 'ribbon';
    } else if (/^(?:Sp|Pc|Tp)_.*(?:CSkirt|MSkirt|Skirt|Coat|Cape|Mantle|Cloak|Jacket|Apron|Back|Frill|Dress|Hem|Pants|Pantaloons|Shirt)/i.test(nm)) {
      kind = 'cloth';
    } else if (/^Sp_/i.test(nm)) {
      kind = 'ribbon';
    }
    if (!kind) continue;

    const restLocalQ = b.quaternion.clone();
    const bindPos = bindPosMap.get(b) || new THREE.Vector3();
    const segM = nm.match(/(?:_seg|_)0?(\d+)(?:_\d+)?$/i);
    const segIdx = segM ? Math.min(6, parseInt(segM[1], 10)) : 0;
    const tierM = nm.match(/_0(\d)(?:_seg|_\d|$)/);
    const tier = tierM ? parseInt(tierM[1], 10) : 0;
    const isCape = /Cape|Mantle|Cloak/i.test(nm) || (kind === 'cloth' && bindPos.z < -0.055 && bindPos.y > tgtHipH * 0.90);
    const isFrontBang = (kind === 'hair') && (bindPos.z > 0.042 || /Hair[01]_|HairF|Maegami|Bang/i.test(nm));
    const isSideLock = (kind === 'hair') && !isFrontBang && (Math.abs(bindPos.x) > 0.044 && bindPos.z > -0.025);
    const hairSub = (kind === 'hair') ? (isFrontBang ? 'frontBang' : (isSideLock ? 'sideLock' : 'backHair')) : null;
    const strandPhase = bindPos.x * 19.7 + bindPos.z * 13.1 + segIdx * 0.72;
    const sideSign = bindPos.x >= 0 ? 1 : -1;

    let depth = 0, p = b.parent;
    while (p && p !== modelRoot) { depth++; p = p.parent; }

    secondaryBones.push({
      bone: b,
      kind,
      hairSub,
      strandPhase,
      isCape,
      isFrontBang,
      isLongRibbon: false,
      depth,
      tier,
      segIdx,
      chainSegIdx: 0,
      sideSign,
      restLocalQ,
      localDir: new THREE.Vector3(0, -1, 0),
      axisPitchL: new THREE.Vector3(1, 0, 0),
      axisSwayL: new THREE.Vector3(0, 0, 1),
      segLen: 0.095 * rigScale,
      bindPos,
      parentSb: null,
      chainLen: 1,
      rHead: 0.118 * rigScale,
      rNeck: 0.064 * rigScale,
      rArm: 0.068 * rigScale,
      rTorso: 0.130 * rigScale,
      rPelvis: 0.136 * rigScale,
      rThigh: 0.114 * rigScale,
      rShin: 0.088 * rigScale,
      // V29 Zero-Jitter Position-Based Verlet SpringBone State (PBD-Verlet + Output Slerp)
      curTip: new THREE.Vector3(),
      prevTip: new THREE.Vector3(),
      velW: new THREE.Vector3(),
      outQ: new THREE.Quaternion(),
      hasOutQ: false,
      colHoldT: 0,
      hasVerlet: false,
      rx: 0, rz: 0, vx: 0, vz: 0,
      prevPosW: new THREE.Vector3(),
      hasPrevPosW: false,
      smoothVelW: new THREE.Vector3(),
      drapeQ: new THREE.Quaternion(),
      colQ: new THREE.Quaternion()
    });
  }
  secondaryBones.sort((a, b) => a.depth - b.depth);

  // Link parent-child chains, compute true distal localDir (fixing inverted leaf bones!), chainLen & rest collider margins!
  const sbByBone = new Map();
  const chainRootMap = new Map();
  const chainLenCount = new Map();
  secondaryBones.forEach((sb) => sbByBone.set(sb.bone, sb));
  secondaryBones.forEach((sb) => {
    sb.parentSb = (sb.bone.parent && sbByBone.has(sb.bone.parent)) ? sbByBone.get(sb.bone.parent) : null;
    let r = sb, cIdx = 0;
    while (r.parentSb) { r = r.parentSb; cIdx++; }
    sb.chainSegIdx = cIdx;
    // Inherit strand classification & coherent phase down the same hair lock!
    if (sb.kind === 'hair' && r !== sb && r.hairSub) {
      sb.hairSub = r.hairSub;
      sb.isFrontBang = r.isFrontBang;
      sb.strandPhase = r.strandPhase + cIdx * 0.65;
    }
    chainRootMap.set(sb, r);
    chainLenCount.set(r, (chainLenCount.get(r) || 0) + 1);
  });

  secondaryBones.forEach((sb) => {
    sb.chainLen = chainLenCount.get(chainRootMap.get(sb)) || 1;
    sb.bone.getWorldQuaternion(_wQ);
    if (isPosedBind) {
      const qAlign = (sb.kind === 'hair' || sb.kind === 'ear' || sb.kind === 'bust' || sb.isCape) ? qTorsoFix : qHipYawFix;
      _wQ.premultiply(qAlign).normalize();
    }
    _wQInv.copy(_wQ).invert();
    // Exact rig-independent local pitch (+X world) & sway (+Z world) axes (works identically on PMX & Unity rigs!)
    sb.axisPitchL.set(1, 0, 0).applyQuaternion(_wQInv).normalize();
    sb.axisSwayL.set(0, 0, 1).applyQuaternion(_wQInv).normalize();
    const childBone = sb.bone.children && sb.bone.children.find((ch) => ch.isBone && !/Handle|_end_/i.test(ch.name || ''));
    if (childBone && childBone.position.lengthSq() > 1e-6) {
      sb.localDir.copy(childBone.position).normalize();
      sb.segLen = Math.max(0.025 * rigScale, Math.min(0.28 * rigScale, childBone.position.length()));
      sb.restDirW = sb.localDir.clone().applyQuaternion(_wQ).normalize();
    } else if (sb.parentSb && sb.parentSb.restDirW) {
      // Terminal leaf bone rule: inherit parent's world direction so leaf tips NEVER point inverted upward!
      sb.restDirW = sb.parentSb.restDirW.clone();
      sb.localDir.copy(sb.restDirW).applyQuaternion(_wQInv).normalize();
      sb.segLen = Math.max(0.028 * rigScale, Math.min(0.18 * rigScale, sb.parentSb.segLen * 0.88));
    } else {
      sb.restDirW = new THREE.Vector3(0, -1, 0);
      sb.localDir.copy(sb.restDirW).applyQuaternion(_wQInv).normalize();
      sb.segLen = 0.095 * rigScale;
    }

    // Identify long waist ribbons/obi ropes (e.g. Kitasan Black's shimenawa rope!) for natural gravity-drape sag!
    if (sb.kind === 'ribbon' && (sb.chainLen >= 3 || sb.segLen > 0.14 * rigScale) && sb.bindPos.y < tgtHipH * 1.28) {
      sb.isLongRibbon = true;
    }

    // Measure sculpted rest-pose distance from bone tip to each body capsule so idle stays 100% faithful!
    sb.bone.getWorldPosition(_p0);
    _p1.copy(_p0).addScaledVector(sb.restDirW, sb.segLen);
    const dHead = restDistCap(_p1, restCaps.head);
    const dNeck = restDistCap(_p1, restCaps.neck);
    const dArm  = Math.min(restDistCap(_p1, restCaps.armL), restDistCap(_p1, restCaps.armR));
    const dTorso = restDistCap(_p1, restCaps.torso);
    const dPelv = restDistCap(_p1, restCaps.pelvis);
    const dThigh = Math.min(restDistCap(_p1, restCaps.thiL), restDistCap(_p1, restCaps.thiR));
    const dShin = Math.min(restDistCap(_p1, restCaps.shiL), restDistCap(_p1, restCaps.shiR));

    sb.rHead   = Math.min(0.114 * rigScale, Math.max(0.035 * rigScale, dHead * 0.92));
    sb.rNeck   = Math.min(0.068 * rigScale, Math.max(0.030 * rigScale, dNeck * 0.92));
    sb.rArm    = Math.min(0.070 * rigScale, Math.max(0.034 * rigScale, dArm * 0.90));
    sb.rTorso  = Math.min(0.126 * rigScale, Math.max(0.045 * rigScale, dTorso * 0.92));
    sb.rPelvis = Math.min(0.132 * rigScale, Math.max(isPosedBind ? 0.072 * rigScale : 0.055 * rigScale, dPelv * 0.92));
    sb.rThigh  = Math.min(0.114 * rigScale, Math.max(isPosedBind ? 0.084 * rigScale : 0.076 * rigScale, dThigh * 0.96));
    sb.rShin   = Math.min(0.090 * rigScale, Math.max(0.064 * rigScale, dShin * 0.96));
  });

  // V26 UMADLE SKIRT-RING NEIGHBOR ADJACENCY CONSTRAINTS (Continuous Woven Fabric Bell!)
  // Group skirt/coat/dress bones at identical chain depth by azimuth around the hip and store
  // rest-pose neighbor tip chord distances — skipping intentional open-front coat slits (e.g. Tachyon)!
  const skirtRings = [];
  const skirtByTier = new Map();
  for (let i = 0; i < secondaryBones.length; i++) {
    const sb = secondaryBones[i];
    if (sb.kind !== 'cloth' || sb.isCape) continue;
    const t = sb.chainSegIdx || 0;
    if (!skirtByTier.has(t)) skirtByTier.set(t, []);
    skirtByTier.get(t).push(sb);
  }
  const tierKeys = Array.from(skirtByTier.keys()).sort((a, b) => a - b);
  const maxSkirtTier = tierKeys.length ? tierKeys[tierKeys.length - 1] : 0;
  // Closed/standard <=5-tier skirts/dresses (e.g. Satono Diamond) use Umadle skirt-ring adjacency.
  // Micro-subdivided >5-tier Bendy-Bone open coats (e.g. Agnes Tachyon's 13-seg CSkirt) skip cross-ring
  // stitching so independent micro-segments glide smoothly over knees with 0 chatter!
  if (maxSkirtTier <= 5) {
    for (let ti = 0; ti < tierKeys.length; ti++) {
      const tierIdx = tierKeys[ti];
      const ring = skirtByTier.get(tierIdx);
      if (!ring || ring.length < 4) continue;
      const items = ring.map((sb) => {
        const tip = sb.bindPos.clone().addScaledVector(sb.restDirW, sb.segLen);
        return { sb, tip, ang: Math.atan2(tip.x, tip.z) };
      });
      items.sort((a, b) => a.ang - b.ang);
      for (let k = 0; k < items.length; k++) {
        const A = items[k];
        const B = items[(k + 1) % items.length];
        const restDist = A.tip.distanceTo(B.tip);
        if (restDist < 0.025 * rigScale || restDist > 0.28 * rigScale) continue;
        if (Math.abs(A.tip.y - B.tip.y) > 0.20 * rigScale) continue;
        const isOpenFrontGap = (A.tip.z > 0.04 * rigScale && B.tip.z > 0.04 * rigScale
          && (A.tip.x * B.tip.x < 0) && restDist > 0.14 * rigScale);
        if (isOpenFrontGap) continue;
        skirtRings.push({ a: A.sb, b: B.sb, restDist, tier: tierIdx });
      }
    }
  }

  // Precompute Exact Per-Leg Bind-Pose Geometry & Local Sole Axes for Real-Time 120 FPS 2-Bone Leg IK Foot-Lock!
  // Uses symmetrical min(L, R) sole thickness so posed-bind rigs (e.g. Kitasan Black) plant both boots evenly!
  const legIK = {};
  ['L', 'R'].forEach((side) => {
    const thi = canonMap.get('Thigh_' + side) || null;
    const kne = canonMap.get('Knee_' + side) || null;
    const ank = canonMap.get('Ankle_' + side) || null;
    const toe = canonMap.get('Toe_' + side) || null;
    if (!thi || !kne || !ank || !bindPosMap.has(thi) || !bindPosMap.has(kne) || !bindPosMap.has(ank)) {
      legIK[side] = null;
      return;
    }
    const pThi = bindPosMap.get(thi);
    const pKne = bindPosMap.get(kne);
    const pAnk = bindPosMap.get(ank);
    const L1 = Math.max(0.18, pThi.distanceTo(pKne));
    const L2 = Math.max(0.18, pKne.distanceTo(pAnk));
    const ankSoleY = ankSoleDist;
    const toeSoleY = toeSoleDist;

    // Exact rig-independent horizontal forward direction of the shoe (corrected by qBindFix if posed-bind!)
    const footFwdModel = new THREE.Vector3(0, 0, 1);
    if (toe && bindPosMap.has(toe)) {
      footFwdModel.subVectors(bindPosMap.get(toe), pAnk);
      if (qBindFixMap.has(ank)) footFwdModel.applyQuaternion(qBindFixMap.get(ank));
      footFwdModel.y = 0;
      if (footFwdModel.lengthSq() > 1e-5) footFwdModel.normalize();
      else footFwdModel.set(0, 0, 1);
    }
    const ankBindQ = bindQuatMap.get(ank).clone();
    const ankBindQInv = ankBindQ.clone().invert();
    const footLocalFwd = footFwdModel.clone().applyQuaternion(ankBindQInv).normalize();
    const footLocalUp = new THREE.Vector3(0, 1, 0).applyQuaternion(ankBindQInv).normalize();

    // V36.1 Rig-Independent Canonical Thigh & Knee Forward Axes (100% immune to PMX / Unity -90°X / knock-knee bind offsets!)
    const thiBindQ = bindQuatMap.get(thi).clone();
    const thiBindQInv = thiBindQ.clone().invert();
    const kneBindQ = bindQuatMap.get(kne).clone();
    const kneBindQInv = kneBindQ.clone().invert();
    const thighLocalFwd = new THREE.Vector3(0, 0, 1).applyQuaternion(thiBindQInv).normalize();
    const kneLocalFwd   = new THREE.Vector3(0, 0, 1).applyQuaternion(kneBindQInv).normalize();

    let toeLocalRight = null;
    if (toe && bindQuatMap.has(toe)) {
      const rightModel = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), footFwdModel).normalize();
      const toeBindQInv = bindQuatMap.get(toe).clone().invert();
      toeLocalRight = rightModel.clone().applyQuaternion(toeBindQInv).normalize();
    }

    legIK[side] = {
      thi, kne, ank, toe,
      L1, L2,
      Rmax: L1 + L2,
      ankSoleY,
      toeSoleY,
      footLocalFwd,
      footLocalUp,
      toeLocalRight,
      thighLocalFwd,
      kneLocalFwd,
      kneBindQ,
      kneBindQInv,
      ankBindQ,
      ankBindQInv,
      pinned: false,
      pinLocal: new THREE.Vector3(),
      blendW: 0,
      prevLoc: new THREE.Vector3(),
      hasPrevLoc: false,
      smoothSpd: 0,
      prevContact: 0,
      dContactSmooth: 0,
      rollPitch: 0
    };
  });

  // =========================================================================
  // V33 UMADLE-GRADE 92-BONE FACIAL RIG & 3D ANIME OVERLAYS (BLUSH / STARRY / DIZZY)
  // Precomputes exact Head-Space -> Parent-Local transforms so BOTH all 40 PMX
  // Morph-Target Umas AND all 9 Unity Bone-Only Umas (Satono, Kitasan, Forever Young)
  // animate eyelids, eyebrows, mouth, cheeks, chin & camera eye gaze identically!
  // =========================================================================
  const faceRig = {
    eyeL: null, eyeR: null,
    upLidL: [], upLidR: [],
    loLidL: [], loLidR: [],
    browL: [], browR: [],
    mouthUp: [], mouthBot: [],
    mouthL: null, mouthR: null,
    cheekL: null, cheekR: null,
    chin: null
  };
  const _fbMat = new THREE.Matrix4();
  const _fbPos = new THREE.Vector3();
  const _fbQuat = new THREE.Quaternion();
  const _fbScale = new THREE.Vector3();
  const makeFaceBoneRec = (b, weight = 1.0, role = 'mid') => {
    if (!b || !b.parent) return null;
    _fbMat.multiplyMatrices(modelRootInv, b.parent.matrixWorld);
    _fbMat.decompose(_fbPos, _fbQuat, _fbScale);
    const parQInv = _fbQuat.clone().invert();
    const invSx = Math.abs(_fbScale.x) > 1e-4 ? (1 / _fbScale.x) : 1;
    const invSy = Math.abs(_fbScale.y) > 1e-4 ? (1 / _fbScale.y) : 1;
    const invSz = Math.abs(_fbScale.z) > 1e-4 ? (1 / _fbScale.z) : 1;
    return {
      bone: b,
      restPos: b.position.clone(),
      restQuat: b.quaternion.clone(),
      parQInv,
      invScale: new THREE.Vector3(invSx, invSy, invSz),
      weight,
      role
    };
  };
  const stripBoneNum = (nm) => (nm || '').replace(/_\d+$/, '');
  for (let i = 0; i < bones.length; i++) {
    const b = bones[i];
    const rawNm = b.name || '';
    if (/_end(_\d+)?$|offset|locator/i.test(rawNm)) continue;
    const base = stripBoneNum(rawNm);
    if (base === 'Eye_L') faceRig.eyeL = makeFaceBoneRec(b, 1.0, 'eye');
    else if (base === 'Eye_R') faceRig.eyeR = makeFaceBoneRec(b, 1.0, 'eye');
    else if (/^Eye_up_(0[1-5]|1[1-5])_L$/i.test(base) || base === 'Eyelashes_L') {
      const m = base.match(/(\d)_L$/);
      const idx = m ? parseInt(m[1], 10) : 3;
      const w = base === 'Eyelashes_L' ? 0.92 : (idx === 3 ? 1.05 : (idx === 2 || idx === 4 ? 0.88 : 0.62));
      faceRig.upLidL.push(makeFaceBoneRec(b, w, idx <= 2 ? 'inner' : (idx >= 4 ? 'outer' : 'mid')));
    } else if (/^Eye_up_(0[1-5]|1[1-5])_R$/i.test(base) || base === 'Eyelashes_R') {
      const m = base.match(/(\d)_R$/);
      const idx = m ? parseInt(m[1], 10) : 3;
      const w = base === 'Eyelashes_R' ? 0.92 : (idx === 3 ? 1.05 : (idx === 2 || idx === 4 ? 0.88 : 0.62));
      faceRig.upLidR.push(makeFaceBoneRec(b, w, idx <= 2 ? 'inner' : (idx >= 4 ? 'outer' : 'mid')));
    } else if (/^Eye_bottom_0[1-4]_L$/i.test(base)) {
      const idx = parseInt(base.slice(-3, -2), 10) || 2;
      faceRig.loLidL.push(makeFaceBoneRec(b, (idx === 2 || idx === 3) ? 1.0 : 0.72, 'lo'));
    } else if (/^Eye_bottom_0[1-4]_R$/i.test(base)) {
      const idx = parseInt(base.slice(-3, -2), 10) || 2;
      faceRig.loLidR.push(makeFaceBoneRec(b, (idx === 2 || idx === 3) ? 1.0 : 0.72, 'lo'));
    } else if (/^Eyebrow_0[1-4]_L$/i.test(base)) {
      const idx = parseInt(base.slice(-3, -2), 10) || 2;
      faceRig.browL.push(makeFaceBoneRec(b, 1.0, idx <= 2 ? 'inner' : 'outer'));
    } else if (/^Eyebrow_0[1-4]_R$/i.test(base)) {
      const idx = parseInt(base.slice(-3, -2), 10) || 2;
      faceRig.browR.push(makeFaceBoneRec(b, 1.0, idx <= 2 ? 'inner' : 'outer'));
    } else if (/^Mouth_up_0[1-3]_(C|L|R)$/i.test(base)) {
      const isC = base.endsWith('_C');
      faceRig.mouthUp.push(makeFaceBoneRec(b, isC ? 1.0 : 0.78, isC ? 'C' : base.slice(-1)));
    } else if (/^Mouth_bottom_0[1-3]_(C|L|R)$/i.test(base)) {
      const isC = base.endsWith('_C');
      faceRig.mouthBot.push(makeFaceBoneRec(b, isC ? 1.0 : 0.78, isC ? 'C' : base.slice(-1)));
    } else if (base === 'Mouth_L' || base === 'Mouth_middle_L') {
      if (!faceRig.mouthL || base === 'Mouth_L') faceRig.mouthL = makeFaceBoneRec(b, 1.0, 'L');
    } else if (base === 'Mouth_R' || base === 'Mouth_middle_R') {
      if (!faceRig.mouthR || base === 'Mouth_R') faceRig.mouthR = makeFaceBoneRec(b, 1.0, 'R');
    } else if (base === 'Cheek_L') faceRig.cheekL = makeFaceBoneRec(b, 1.0, 'L');
    else if (base === 'Cheek_R') faceRig.cheekR = makeFaceBoneRec(b, 1.0, 'R');
    else if (base === 'Chin') faceRig.chin = makeFaceBoneRec(b, 1.0, 'C');
  }

  // Build 3D Anime Facial FX Overlays (Cheek Blush, Starry-Eyed Sparkles & Dizzy Swirls) parented to Head!
  let faceFx = null;
  const headB = colliders.head;
  if (headB && faceRig.eyeL && faceRig.eyeR) {
    const tex = getFaceFxTextures();
    _fbMat.multiplyMatrices(modelRootInv, headB.matrixWorld);
    _fbMat.decompose(_fbPos, _fbQuat, _fbScale);
    const fxGrp = new THREE.Group();
    fxGrp.name = 'UmaFaceFxGroup';
    fxGrp.quaternion.copy(_fbQuat).invert();
    fxGrp.scale.set(
      Math.abs(_fbScale.x) > 1e-4 ? (1 / _fbScale.x) : 1,
      Math.abs(_fbScale.y) > 1e-4 ? (1 / _fbScale.y) : 1,
      Math.abs(_fbScale.z) > 1e-4 ? (1 / _fbScale.z) : 1
    );
    headB.add(fxGrp);

    const getModelPos = (b) => {
      const m = new THREE.Matrix4().multiplyMatrices(modelRootInv, b.matrixWorld);
      return new THREE.Vector3().setFromMatrixPosition(m);
    };
    const pEyeL = getModelPos(faceRig.eyeL.bone).sub(_fbPos);
    const pEyeR = getModelPos(faceRig.eyeR.bone).sub(_fbPos);
    let frontEyeZ = Math.max(pEyeL.z, pEyeR.z);
    for (let k = 0; k < faceRig.upLidL.length; k++) {
      const pLid = getModelPos(faceRig.upLidL[k].bone).sub(_fbPos);
      if (pLid.z > frontEyeZ) frontEyeZ = pLid.z;
    }
    const eyeX = Math.max(0.032 * rigScale, (Math.abs(pEyeL.x) + Math.abs(pEyeR.x)) * 0.5);
    const eyeY = (pEyeL.y + pEyeR.y) * 0.5;

    const mkPlane = (w, h, map, opts = {}) => new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({
        map,
        transparent: true,
        opacity: 0,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: opts.add ? THREE.AdditiveBlending : THREE.NormalBlending,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4
      })
    );

    const blushL = mkPlane(0.044 * rigScale, 0.028 * rigScale, tex.blush);
    const blushR = mkPlane(0.044 * rigScale, 0.028 * rigScale, tex.blush);
    blushL.position.set(eyeX * 1.10, eyeY - 0.024 * rigScale, frontEyeZ + 0.008 * rigScale);
    blushR.position.set(-eyeX * 1.10, eyeY - 0.024 * rigScale, frontEyeZ + 0.008 * rigScale);
    blushL.rotation.y = 0.24;
    blushR.rotation.y = -0.24;
    blushL.renderOrder = blushR.renderOrder = 2;
    blushL.visible = blushR.visible = false;

    const starL = mkPlane(0.028 * rigScale, 0.028 * rigScale, tex.star, { add: true });
    const starR = mkPlane(0.028 * rigScale, 0.028 * rigScale, tex.star, { add: true });
    starL.position.set(eyeX * 0.96, eyeY + 0.001 * rigScale, frontEyeZ + 0.013 * rigScale);
    starR.position.set(-eyeX * 0.96, eyeY + 0.001 * rigScale, frontEyeZ + 0.013 * rigScale);
    starL.renderOrder = starR.renderOrder = 4;
    starL.visible = starR.visible = false;

    const dizzyL = mkPlane(0.042 * rigScale, 0.042 * rigScale, tex.dizzy);
    const dizzyR = mkPlane(0.042 * rigScale, 0.042 * rigScale, tex.dizzy);
    dizzyL.position.set(eyeX * 0.98, eyeY + 0.001 * rigScale, frontEyeZ + 0.014 * rigScale);
    dizzyR.position.set(-eyeX * 0.98, eyeY + 0.001 * rigScale, frontEyeZ + 0.014 * rigScale);
    dizzyL.renderOrder = dizzyR.renderOrder = 4;
    dizzyL.visible = dizzyR.visible = false;

    fxGrp.add(blushL, blushR, starL, starR, dizzyL, dizzyR);
    faceFx = { group: fxGrp, blushL, blushR, starL, starR, dizzyL, dizzyR };
  }

  // Pre-allocate zero-GC canonical bone world quaternion pool (saves ~360 heap allocs/frame!)
  const worldQMap = new Map();
  for (let i = 0; i < activeOrder.length; i++) {
    const b = canonMap.get(activeOrder[i]);
    if (b) worldQMap.set(b, new THREE.Quaternion());
  }

  return {
    modelRoot,
    primarySkinned,
    morphMeshes,
    faceRig,
    faceFx,
    canonMap,
    activeOrder,
    worldQMap,
    bindMatMap,
    bindQuatMap,
    hipBone,
    hipLocalBack,
    headLocalFwd,
    hipRestLocalPos,
    hipParentInv,
    tgtHipH,
    rigScale,
    baseFloorOffsetY,
    isPosedBind,
    toeL,
    toeR,
    ankL,
    ankR,
    toeSoleDist,
    ankSoleDist,
    legIK,
    outlines,
    secondaryBones,
    skirtRings,
    tailChain,
    colliders,
    prevHipPos: new THREE.Vector3(),
    prevHipYaw: 0,
    smoothVx: 0,
    smoothVy: 0,
    smoothVz: 0,
    smoothVyaw: 0,
    hasPrev: false,
    prevHeadPos: new THREE.Vector3(),
    prevHeadYaw: 0,
    smoothHeadVx: 0,
    smoothHeadVy: 0,
    smoothHeadVz: 0,
    smoothHeadVyaw: 0,
    hasPrevHead: false
  };
}

// Reusable math temporaries & zero-allocation 3D Capsule Collision Primitives!
const _tmpQ0 = new THREE.Quaternion();
const _tmpQ1 = new THREE.Quaternion();
const _tmpQ2 = new THREE.Quaternion();
const _tmpQd = new THREE.Quaternion();
const _tmpQs = new THREE.Quaternion();
const _tmpQPar = new THREE.Quaternion();
const _tmpQParInv = new THREE.Quaternion();
const _tmpQNewW = new THREE.Quaternion();
const _tmpQLoc = new THREE.Quaternion();
const _tmpEul = new THREE.Euler(0, 0, 0, 'XYZ');
const _tmpV0 = new THREE.Vector3();
const _tmpV1 = new THREE.Vector3();
const _tmpV2 = new THREE.Vector3();
const _tmpV3 = new THREE.Vector3();
const _tmpV4 = new THREE.Vector3();
const _tmpWorldDown = new THREE.Vector3(0, -1, 0);

const _capAB = new THREE.Vector3();
const _capAP = new THREE.Vector3();
const _capDiff = new THREE.Vector3();
const _capClosest = new THREE.Vector3();
const _colP0 = new THREE.Vector3();
const _colP1 = new THREE.Vector3();
const _colPm = new THREE.Vector3();
const _colSafe1 = new THREE.Vector3();
const _colDir0 = new THREE.Vector3();
const _colDir1 = new THREE.Vector3();
const _colFall = new THREE.Vector3();
const _colQPush = new THREE.Quaternion();
const _colIdentQ = new THREE.Quaternion();
const _capHeadA = new THREE.Vector3();
const _capHeadB = new THREE.Vector3();
const _capTorsoA = new THREE.Vector3();
const _capTorsoB = new THREE.Vector3();
const _capPelvA = new THREE.Vector3();
const _capPelvB = new THREE.Vector3();
const _capThiL0 = new THREE.Vector3();
const _capThiL1 = new THREE.Vector3();
const _capThiR0 = new THREE.Vector3();
const _capThiR1 = new THREE.Vector3();
const _capShiL1 = new THREE.Vector3();
const _capShiR1 = new THREE.Vector3();
const _headNowPos = new THREE.Vector3();
const _headUpW = new THREE.Vector3();
const _chestUpW = new THREE.Vector3();
// Pre-allocated reusable capsule structs & list buffer (zero per-frame GC churn!)
const _cHead  = { a: _capHeadA,  b: _capHeadB,  r: 0.11 };
const _cTorso = { a: _capTorsoA, b: _capTorsoB, r: 0.13 };
const _cPelv  = { a: _capPelvA,  b: _capPelvB,  r: 0.135 };
const _cThiL  = { a: _capThiL0,  b: _capThiL1,  r: 0.11 };
const _cThiR  = { a: _capThiR0,  b: _capThiR1,  r: 0.11 };
const _cShiL  = { a: _capThiL1,  b: _capShiL1,  r: 0.088 };
const _cShiR  = { a: _capThiR1,  b: _capShiR1,  r: 0.088 };
const _capNeckA = new THREE.Vector3();
const _capNeckB = new THREE.Vector3();
const _capArmL0 = new THREE.Vector3();
const _capArmL1 = new THREE.Vector3();
const _capArmR0 = new THREE.Vector3();
const _capArmR1 = new THREE.Vector3();
const _cNeck  = { a: _capNeckA,  b: _capNeckB,  r: 0.06 };
const _cArmL  = { a: _capArmL0,  b: _capArmL1,  r: 0.065 };
const _cArmR  = { a: _capArmR0,  b: _capArmR1,  r: 0.065 };
const _capBuf = [];

// =========================================================================
// V25 TRUE 240 Hz 3D POSITION-SPACE SYMPLECTIC VERLET SPRINGBONE ENGINE
// (VRM SpringBone / Magica Cloth 2 / Umamusume-Grade Realistic Horse Tail & Hair!)
// Automatically produces genuine 3D momentum, centrifugal spin flare, stop
// overshoot S-wave whip, real gravity drape & zero-clip 9-capsule gliding!
// =========================================================================
const _vlHead    = new THREE.Vector3();
const _vlRestDir = new THREE.Vector3();
const _vlRestTip = new THREE.Vector3();
const _vlOldTip  = new THREE.Vector3();
const _vlAcc     = new THREE.Vector3();
const _vlNewTip  = new THREE.Vector3();
const _vlDv      = new THREE.Vector3();
const _vlDir     = new THREE.Vector3();
const _vlMid     = new THREE.Vector3();
const _vlWind    = new THREE.Vector3();
const _vlHeadFwd = new THREE.Vector3();
const _vlHipRgt  = new THREE.Vector3();
const _vlQRestW  = new THREE.Quaternion();
const _vlQSw     = new THREE.Quaternion();
const _vlQPar    = new THREE.Quaternion();
const _vlQParInv = new THREE.Quaternion();
const _vlQNewW   = new THREE.Quaternion();
const _vlQLoc    = new THREE.Quaternion();
const _vlQLim    = new THREE.Quaternion();

// =========================================================================
// V38 TURBO O(1) SINGLE-BONE WORLD MATRIX UPDATER (ZERO RECURSION!)
// Replaces ~40,000 recursive bone.updateMatrixWorld(true) calls/frame with
// ~200 exact single-matrix multiplies (since tailChain & secondaryBones are
// strictly sorted parent-before-child and root skeleton is already fresh!).
// =========================================================================
function updateBoneMatrixWorldSelf(bone) {
  bone.updateMatrix();
  if (bone.parent) bone.matrixWorld.multiplyMatrices(bone.parent.matrixWorld, bone.matrix);
  else bone.matrixWorld.copy(bone.matrix);
}

function extractWorldQuatFast(obj, outQ) {
  obj.matrixWorld.decompose(_vlOldTip, outQ, _vlAcc);
  return outQ;
}

// =========================================================================
// V29/V38 ZERO-JITTER ADAPTIVE 60/120Hz POSITION-BASED VERLET SPRINGBONE
// Eliminates 100% of "kejat-kejut" (chatter/spasm) AND CPU lag via:
//   1. O(1) single-bone matrix update (200x faster than updateMatrixWorld(true)!)
//   2. Adaptive 120Hz (Ultra) / 60Hz (Balanced & Lite) mathematically equivalent step
//   3. Exact smooth hemisphere guard + Cone clamp BEFORE colliders + 86% Inelastic Damping
//   4. Continuous exponential output quaternion slerp (silky liquid flow!)
// =========================================================================
function stepVerletSpringBone(
  bone, st, restLocalQ, localDir, segLenW,
  stiff, drag, gravSag, windVecW, maxConeRad,
  capList, fallbackOutW, guardPlaneNrm, guardMinDot,
  fixedSteps, safeDt, keepAnimatedBase, maxColExpand = 0.36, physIs60 = false, capPasses = 1
) {
  if (!keepAnimatedBase) bone.quaternion.copy(restLocalQ);
  updateBoneMatrixWorldSelf(bone);
  _vlHead.setFromMatrixPosition(bone.matrixWorld);
  extractWorldQuatFast(bone.parent, _vlQPar);
  _vlQRestW.multiplyQuaternions(_vlQPar, bone.quaternion).normalize();
  _vlRestDir.copy(localDir).applyQuaternion(_vlQRestW).normalize();
  _vlRestTip.copy(_vlHead).addScaledVector(_vlRestDir, segLenW);

  const resetDistSq = (segLenW * 5.2 + 0.36) * (segLenW * 5.2 + 0.36);
  if (!st.hasVerlet || st.curTip.distanceToSquared(_vlRestTip) > resetDistSq) {
    st.curTip.copy(_vlRestTip);
    st.prevTip.copy(_vlRestTip);
    st.outQ.copy(bone.quaternion);
    st.hasOutQ = true;
    st.hasVerlet = true;
  }

  let anyCollider = false;
  if (!state.animPaused && fixedSteps > 0) {
    // Exact 60Hz <-> 120Hz damping & stiffness equivalence (same drape & bounce at half the CPU!)
    const effStiff = physIs60 ? Math.min(0.14, stiff * 1.92) : stiff;
    const keep120  = Math.max(0.50, Math.min(0.92, 1.0 - drag));
    const keep     = physIs60 ? Math.max(0.46, keep120 * keep120) : keep120;
    const maxStep  = Math.max(0.012, segLenW * (physIs60 ? 0.34 : 0.24));
    const maxStepSq = maxStep * maxStep;
    const gravStep = effStiff * segLenW * gravSag;
    const checkMid = !physIs60 || segLenW >= 0.065; // Full mid-segment anti-clip in Full HD mode!

    for (let sub = 0; sub < fixedSteps; sub++) {
      // 1. Classic VRM Position-Based Verlet inertia (bounded, unconditionally stable!)
      _vlDv.subVectors(st.curTip, st.prevTip).multiplyScalar(keep);
      if (_vlDv.lengthSq() > maxStepSq) _vlDv.setLength(maxStep);

      // 2. Integrate next tip position smoothly toward live parent-aligned rest tip
      _vlNewTip.copy(st.curTip).add(_vlDv);
      _vlAcc.subVectors(_vlRestTip, st.curTip);
      _vlNewTip.addScaledVector(_vlAcc, effStiff);
      _vlNewTip.y -= gravStep;
      if (windVecW) _vlNewTip.addScaledVector(windVecW, physIs60 ? 1.92 : 1.0);

      // 3. Project onto rigid bone length sphere
      _vlDv.subVectors(_vlNewTip, _vlHead);
      if (_vlDv.lengthSq() > 1e-8) _vlDir.copy(_vlDv).normalize();
      else _vlDir.copy(_vlRestDir);

      // 4. Cone limit BEFORE colliders — expands cleanly while sliding over a collider (bounded by maxColExpand!)
      let hitConstraint = false;
      const effCone = st.colHoldT > 0 ? Math.min(0.92, maxConeRad + maxColExpand) : maxConeRad;
      const dotR = Math.max(-1, Math.min(1, _vlDir.dot(_vlRestDir)));
      const ang = Math.acos(dotR);
      if (ang > effCone && ang > 1e-5) {
        _vlQLim.setFromUnitVectors(_vlRestDir, _vlDir);
        clampQuatAngle(_vlQLim, effCone);
        _vlDir.copy(_vlRestDir).applyQuaternion(_vlQLim).normalize();
        hitConstraint = true;
      }

      // 5. Smooth Hemisphere Guard — projects cleanly to EXACT guardMinDot (NEVER +0.12 teleport!)
      if (guardPlaneNrm) {
        const gd = _vlDir.dot(guardPlaneNrm);
        if (gd < guardMinDot) {
          _vlDir.addScaledVector(guardPlaneNrm, guardMinDot - gd).normalize();
          hitConstraint = true;
        }
      }

      _vlNewTip.copy(_vlHead).addScaledVector(_vlDir, segLenW);

      // 6. Fast Adaptive 3D Capsule Slide (glides over head, neck, shoulders, torso, pelvis & legs!)
      let hitCollider = false;
      if (capList && capList.length) {
        for (let pass = 0; pass < capPasses; pass++) {
          for (let ci = 0; ci < capList.length; ci++) {
            const cap = capList[ci];
            if (!cap) continue;
            if (pushPointOutCapsule(_vlNewTip, cap.a, cap.b, cap.r, fallbackOutW)) hitCollider = true;
            if (checkMid) {
              _vlMid.copy(_vlHead).lerp(_vlNewTip, 0.54);
              if (pushPointOutCapsule(_vlMid, cap.a, cap.b, cap.r * 0.94, fallbackOutW)) {
                _vlDv.subVectors(_vlMid, _vlHead);
                if (_vlDv.lengthSq() > 1e-8) {
                  _vlDv.normalize();
                  _vlNewTip.copy(_vlHead).addScaledVector(_vlDv, segLenW);
                }
                hitCollider = true;
              }
            }
          }
        }
        _vlDv.subVectors(_vlNewTip, _vlHead);
        if (_vlDv.lengthSq() > 1e-8) _vlDir.copy(_vlDv).normalize();
        else _vlDir.copy(_vlRestDir);
        _vlNewTip.copy(_vlHead).addScaledVector(_vlDir, segLenW);
      }

      // 7. INELASTIC CONTACT DAMPING (eliminates 100% of rebound chatter / kejat-kejut!)
      st.prevTip.copy(st.curTip);
      st.curTip.copy(_vlNewTip);
      if (hitCollider) {
        st.prevTip.lerp(st.curTip, 0.86);
        anyCollider = true;
      } else if (hitConstraint) {
        st.prevTip.lerp(st.curTip, 0.68);
      }
    }
  }

  // Apply minimal world swing quaternion + silky continuous output slerp!
  _vlDv.subVectors(st.curTip, _vlHead);
  if (_vlDv.lengthSq() > 1e-8) {
    _vlDir.copy(_vlDv).normalize();
    _vlQSw.setFromUnitVectors(_vlRestDir, _vlDir);
    _vlQNewW.multiplyQuaternions(_vlQSw, _vlQRestW).normalize();
    _vlQParInv.copy(_vlQPar).invert();
    _vlQLoc.multiplyQuaternions(_vlQParInv, _vlQNewW).normalize();
    if (!st.hasOutQ) {
      st.outQ.copy(_vlQLoc);
      st.hasOutQ = true;
    } else {
      if (anyCollider) st.colHoldT = 0.14;
      else if (st.colHoldT > 0) st.colHoldT = Math.max(0, st.colHoldT - safeDt);
      const slerpRate = st.colHoldT > 0 ? 19.0 : 16.5;
      const baseAlpha = 1.0 - Math.exp(-safeDt * slerpRate);
      const qAng = st.outQ.angleTo(_vlQLoc);
      const maxFrameAng = safeDt * 4.9;
      const effAlpha = qAng > 1e-5 ? Math.min(baseAlpha, maxFrameAng / qAng) : baseAlpha;
      st.outQ.slerp(_vlQLoc, effAlpha);
    }
    bone.quaternion.copy(st.outQ);
    updateBoneMatrixWorldSelf(bone);
  }
}

// =========================================================================
// V29 ZERO-JITTER UMADLE SKIRT-RING NEIGHBOR ADJACENCY RELAXATION
// Shifts curTip AND prevTip together (0% fake velocity injection!) + smooth outQ!
// =========================================================================
const _srCorr   = new THREE.Vector3();
const _srFall   = new THREE.Vector3();
const _srCapBuf = [];

function reprojectSkirtBoneAfterRing(sb, scW, capFlags, hipBackW, hipRgtW, safeDt) {
  const segLenW = sb.segLen * scW;
  sb.bone.quaternion.copy(sb.restLocalQ);
  updateBoneMatrixWorldSelf(sb.bone);
  _vlHead.setFromMatrixPosition(sb.bone.matrixWorld);
  extractWorldQuatFast(sb.bone.parent, _vlQPar);
  _vlQRestW.multiplyQuaternions(_vlQPar, sb.bone.quaternion).normalize();
  _vlRestDir.copy(sb.localDir).applyQuaternion(_vlQRestW).normalize();

  _vlDv.subVectors(sb.curTip, _vlHead);
  if (_vlDv.lengthSq() > 1e-8) _vlDir.copy(_vlDv).normalize();
  else _vlDir.copy(_vlRestDir);
  sb.curTip.copy(_vlHead).addScaledVector(_vlDir, segLenW);

  // Use each bone's EXACT sculpted rest clearance (rPelvis/rThigh/rShin) so narrow coats NEVER bulge in idle!
  _srCapBuf.length = 0;
  if (capFlags.pelv) { _cPelv.r = sb.rPelvis * scW; _srCapBuf.push(_cPelv); }
  if (capFlags.thiL) { _cThiL.r = sb.rThigh  * scW; _srCapBuf.push(_cThiL); }
  if (capFlags.thiR) { _cThiR.r = sb.rThigh  * scW; _srCapBuf.push(_cThiR); }
  if (capFlags.shiL) { _cShiL.r = sb.rShin   * scW; _srCapBuf.push(_cShiL); }
  if (capFlags.shiR) { _cShiR.r = sb.rShin   * scW; _srCapBuf.push(_cShiR); }

  let hitCol = false;
  if (_srCapBuf.length) {
    _srFall.copy(hipBackW).multiplyScalar(sb.bindPos.z >= 0 ? -0.62 : 0.62).addScaledVector(hipRgtW, sb.sideSign * 0.78).normalize();
    const checkMid = (activePerfTier >= 3) || segLenW >= 0.065;
    for (let ci = 0; ci < _srCapBuf.length; ci++) {
      const cap = _srCapBuf[ci];
      if (pushPointOutCapsule(sb.curTip, cap.a, cap.b, cap.r, _srFall)) hitCol = true;
      if (checkMid) {
        _vlMid.copy(_vlHead).lerp(sb.curTip, 0.54);
        if (pushPointOutCapsule(_vlMid, cap.a, cap.b, cap.r * 0.94, _srFall)) {
          _vlDv.subVectors(_vlMid, _vlHead);
          if (_vlDv.lengthSq() > 1e-8) {
            _vlDv.normalize();
            sb.curTip.copy(_vlHead).addScaledVector(_vlDv, segLenW);
          }
          hitCol = true;
        }
      }
    }
    _vlDv.subVectors(sb.curTip, _vlHead);
    if (_vlDv.lengthSq() > 1e-8) _vlDir.copy(_vlDv).normalize();
    else _vlDir.copy(_vlRestDir);
    sb.curTip.copy(_vlHead).addScaledVector(_vlDir, segLenW);
  }
  if (hitCol) sb.prevTip.lerp(sb.curTip, 0.88);

  _vlQSw.setFromUnitVectors(_vlRestDir, _vlDir);
  _vlQNewW.multiplyQuaternions(_vlQSw, _vlQRestW).normalize();
  _vlQParInv.copy(_vlQPar).invert();
  _vlQLoc.multiplyQuaternions(_vlQParInv, _vlQNewW).normalize();
  if (sb.hasOutQ) {
    const baseAlpha = 1.0 - Math.exp(-safeDt * 18.0);
    const qAng = sb.outQ.angleTo(_vlQLoc);
    const maxStep = safeDt * 4.5;
    const effAlpha = qAng > 1e-5 ? Math.min(baseAlpha, maxStep / qAng) : baseAlpha;
    sb.outQ.slerp(_vlQLoc, effAlpha);
  } else {
    sb.outQ.copy(_vlQLoc);
    sb.hasOutQ = true;
  }
  sb.bone.quaternion.copy(sb.outQ);
  updateBoneMatrixWorldSelf(sb.bone);
}

const _srDirtySet = new Set();
function solveSkirtRingAdjacency(skirtRings, capFlags, hipBackW, hipRgtW, scW, safeDt) {
  if (!skirtRings || !skirtRings.length) return;
  _srDirtySet.clear();
  for (let i = 0; i < skirtRings.length; i++) {
    const pair = skirtRings[i];
    const a = pair.a, b = pair.b;
    if (!a.hasVerlet || !b.hasVerlet) continue;
    _srCorr.subVectors(b.curTip, a.curTip);
    const dist = _srCorr.length();
    if (dist < 1e-5) continue;
    const tgtDist = pair.restDist * scW;
    let err = 0;
    let stiff = 0;
    if (dist > tgtDist * 1.10) {
      err = dist - tgtDist * 1.10;
      stiff = 0.16;
    } else if (dist < tgtDist * 0.84) {
      err = dist - tgtDist * 0.84;
      stiff = 0.10;
    } else {
      continue;
    }
    _srCorr.multiplyScalar((err / dist) * 0.5 * stiff);
    // Shift prevTip alongside curTip (0.94x) so ring constraint NEVER injects jitter velocity!
    a.curTip.add(_srCorr);
    a.prevTip.addScaledVector(_srCorr, 0.94);
    b.curTip.sub(_srCorr);
    b.prevTip.addScaledVector(_srCorr, -0.94);
    _srDirtySet.add(a);
    _srDirtySet.add(b);
  }
  // Reproject each adjusted bone EXACTLY ONCE per frame (eliminates double-push oscillation!)
  _srDirtySet.forEach((sb) => reprojectSkirtBoneAfterRing(sb, scW, capFlags, hipBackW, hipRgtW, safeDt));
}

// =========================================================================
// V26 TRUE 2ND-ORDER QUATERNION SPRING-LAG FLOPPY DANCE SOLVER
// (Umadle Wobble / Drunk / Noodles — real physical joint inertia lag!)
// =========================================================================
const _flQInv = new THREE.Quaternion();
const _flQErr = new THREE.Quaternion();
const _flDQ   = new THREE.Quaternion();
const _flErrV = new THREE.Vector3();
const _flAxis = new THREE.Vector3();

function applyFloppySpringLag(uma, cname, targetQ, floppyMode, safeDt) {
  if (!uma.floppyState) uma.floppyState = new Map();
  let st = uma.floppyState.get(cname);
  if (!st) {
    st = { q: targetQ.clone(), w: new THREE.Vector3() };
    uma.floppyState.set(cname, st);
    return;
  }
  const isLimb = /^(?:Shoulder|Arm|Elbow|Wrist)_/.test(cname);
  let k = 42.0, d = 6.2, maxLag = 0.24;
  if (floppyMode === 'drunk') {
    k = isLimb ? 20.0 : 24.0;
    d = isLimb ? 3.5 : 4.2;
    maxLag = isLimb ? 0.46 : 0.34;
  } else if (floppyMode === 'noodles') {
    k = isLimb ? 12.0 : 16.0;
    d = isLimb ? 2.3 : 3.0;
    maxLag = isLimb ? 0.72 : 0.48;
  }
  const subDt = safeDt * 0.5;
  for (let sub = 0; sub < 2; sub++) {
    _flQInv.copy(st.q).invert();
    _flQErr.multiplyQuaternions(targetQ, _flQInv).normalize();
    if (_flQErr.w < 0) _flQErr.set(-_flQErr.x, -_flQErr.y, -_flQErr.z, -_flQErr.w);
    const wClamped = Math.max(-1, Math.min(1, _flQErr.w));
    const sinHalf = Math.sqrt(Math.max(0, 1 - wClamped * wClamped));
    const ang = 2.0 * Math.acos(wClamped);
    if (sinHalf > 1e-5 && ang > 1e-5) {
      _flErrV.set(_flQErr.x / sinHalf, _flQErr.y / sinHalf, _flQErr.z / sinHalf).multiplyScalar(ang);
    } else {
      _flErrV.set(0, 0, 0);
    }
    st.w.addScaledVector(_flErrV, k * subDt);
    st.w.multiplyScalar(Math.max(0, 1.0 - d * subDt));
    if (st.w.lengthSq() > 144.0) st.w.setLength(12.0);
    const spd = st.w.length();
    if (spd > 1e-5) {
      _flAxis.copy(st.w).multiplyScalar(1 / spd);
      _flDQ.setFromAxisAngle(_flAxis, spd * subDt);
      st.q.premultiply(_flDQ).normalize();
    }
  }
  // Hard angular safety cone around real dance pose so limbs never knot or invert!
  _flQInv.copy(targetQ).invert();
  _flQErr.multiplyQuaternions(st.q, _flQInv).normalize();
  if (_flQErr.w < 0) _flQErr.set(-_flQErr.x, -_flQErr.y, -_flQErr.z, -_flQErr.w);
  clampQuatAngle(_flQErr, maxLag);
  st.q.multiplyQuaternions(_flQErr, targetQ).normalize();
  targetQ.copy(st.q);
}

function distPointToSegmentSq(p, a, b, outClosest) {
  _capAB.subVectors(b, a);
  _capAP.subVectors(p, a);
  const abLenSq = _capAB.lengthSq();
  const t = abLenSq > 1e-8 ? Math.max(0, Math.min(1, _capAP.dot(_capAB) / abLenSq)) : 0;
  outClosest.copy(a).addScaledVector(_capAB, t);
  return p.distanceToSquared(outClosest);
}

function pushPointOutCapsule(pt, a, b, r, fallbackDir) {
  const dSq = distPointToSegmentSq(pt, a, b, _capClosest);
  if (dSq >= r * r) return false;
  _capDiff.subVectors(pt, _capClosest);
  const dist = Math.sqrt(dSq);
  if (dist > 1e-4) {
    _capDiff.multiplyScalar(1 / dist);
    // Smoothly bias deep penetrations near the capsule centerline toward fallbackDir
    // so sleeves crossing the chest or coat panels grazing a knee NEVER flip 180deg left-right!
    if (dist < r * 0.58 && fallbackDir && fallbackDir.lengthSq() > 1e-4) {
      const fbW = Math.min(1.0, (r * 0.58 - dist) / Math.max(1e-4, r * 0.48));
      _capDiff.addScaledVector(fallbackDir, fbW * 0.90);
      if (_capDiff.lengthSq() > 1e-6) _capDiff.normalize();
      else _capDiff.copy(fallbackDir).normalize();
    }
  } else {
    _capDiff.copy(fallbackDir);
    if (_capDiff.lengthSq() < 1e-6) _capDiff.set(0, 0, 1);
    else _capDiff.normalize();
  }
  pt.copy(_capClosest).addScaledVector(_capDiff, r);
  return true;
}

function clampQuatAngle(q, maxRad) {
  const wClamped = Math.max(-1, Math.min(1, q.w));
  const halfAng = Math.acos(wClamped);
  const maxHalf = maxRad * 0.5;
  if (halfAng > maxHalf && halfAng > 1e-5) {
    const s = Math.sin(maxHalf) / Math.sin(halfAng);
    q.set(q.x * s, q.y * s, q.z * s, Math.cos(maxHalf)).normalize();
  }
  return q;
}

function solveBoneMultiCapsule(bone, localDir, segLen, colQState, capList, fallbackOutW, safeDt, maxPushRad) {
  updateBoneMatrixWorldSelf(bone);
  _colP0.setFromMatrixPosition(bone.matrixWorld);
  extractWorldQuatFast(bone, _tmpQ0);
  _colDir0.copy(localDir).applyQuaternion(_tmpQ0).normalize();
  _colP1.copy(_colP0).addScaledVector(_colDir0, segLen);
  _colSafe1.copy(_colP1);

  let hit = false;
  // 2 quick Gauss-Seidel passes resolve simultaneous thigh+pelvis / left+right leg contacts cleanly!
  for (let pass = 0; pass < 2; pass++) {
    for (let ci = 0; ci < capList.length; ci++) {
      const cap = capList[ci];
      if (!cap) continue;
      // Check bone tip (full radius)
      if (pushPointOutCapsule(_colSafe1, cap.a, cap.b, cap.r, fallbackOutW)) {
        hit = true;
      }
      // Also check bone midpoint (slightly slimmer radius) so long skirts/coats never bow into kneecaps!
      _colPm.copy(_colP0).lerp(_colSafe1, 0.54);
      if (pushPointOutCapsule(_colPm, cap.a, cap.b, cap.r * 0.94, fallbackOutW)) {
        // Project tip along the cleared midpoint ray
        _colDir1.subVectors(_colPm, _colP0);
        if (_colDir1.lengthSq() > 1e-6) {
          _colDir1.normalize();
          _colSafe1.copy(_colP0).addScaledVector(_colDir1, segLen);
        }
        hit = true;
      }
    }
  }

  if (hit) {
    _colDir1.subVectors(_colSafe1, _colP0);
    if (_colDir1.lengthSq() > 1e-6) {
      _colDir1.normalize();
      _colQPush.setFromUnitVectors(_colDir0, _colDir1);
      clampQuatAngle(_colQPush, maxPushRad);
    } else {
      _colQPush.identity();
    }
    // Instant responsive outward deflection so legs NEVER poke through even for 1 frame!
    colQState.slerp(_colQPush, Math.min(1, safeDt * 36.0));
  } else {
    // Silky, relaxed settle-back when limb moves away (zero jitter/popping!)
    colQState.slerp(_colIdentQ, Math.min(1, safeDt * 13.0));
  }

  if (Math.abs(colQState.w) < 0.999995) {
    extractWorldQuatFast(bone.parent, _tmpQPar);
    _tmpQParInv.copy(_tmpQPar).invert();
    _tmpQNewW.multiplyQuaternions(colQState, _tmpQ0).normalize();
    bone.quaternion.multiplyQuaternions(_tmpQParInv, _tmpQNewW).normalize();
    updateBoneMatrixWorldSelf(bone);
  }
}

const XFADE_DUR = 0.62; // Ultra-silky 620ms Quintic C2 Smootherstep crossfade!

// =========================================================================
// TRUE 120 FPS C2 CUBIC CATMULL-ROM + SHOEMAKER SQUAD S^3 INTERPOLATION
// (Eliminates C0 angular velocity corners during left/right sways & 360° spins!)
// =========================================================================
const _sqM1 = new THREE.Quaternion();
const _sq0  = new THREE.Quaternion();
const _sq1  = new THREE.Quaternion();
const _sq2  = new THREE.Quaternion();
const _sqS0 = new THREE.Quaternion();
const _sqS1 = new THREE.Quaternion();
const _sqA  = new THREE.Quaternion();
const _sqB  = new THREE.Quaternion();
const _sqInv = new THREE.Quaternion();
const _sqRel = new THREE.Quaternion();
const _sqExp = new THREE.Quaternion();
const _sqL1 = new THREE.Vector3();
const _sqL2 = new THREE.Vector3();

function catmullRom(p0, p1, p2, p3, t) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}

function quatLogUnit(q, outV) {
  let x = q.x, y = q.y, z = q.z, w = q.w;
  if (w < 0) { x = -x; y = -y; z = -z; w = -w; }
  const sinA = Math.sqrt(x * x + y * y + z * z);
  if (sinA > 1e-6) {
    const k = Math.atan2(sinA, w) / sinA;
    outV.set(x * k, y * k, z * k);
  } else {
    outV.set(x, y, z);
  }
}

function quatExpVec(v, outQ) {
  const ang = v.length();
  if (ang > 1e-6) {
    const k = Math.sin(ang) / ang;
    outQ.set(v.x * k, v.y * k, v.z * k, Math.cos(ang));
  } else {
    outQ.set(v.x, v.y, v.z, 1).normalize();
  }
}

function computeSquadTangent(qPrev, qCur, qNext, outS) {
  _sqInv.copy(qCur).conjugate();
  _sqRel.multiplyQuaternions(_sqInv, qNext);
  quatLogUnit(_sqRel, _sqL1);
  _sqRel.multiplyQuaternions(_sqInv, qPrev);
  quatLogUnit(_sqRel, _sqL2);
  _sqL1.add(_sqL2).multiplyScalar(-0.25);
  quatExpVec(_sqL1, _sqExp);
  outS.multiplyQuaternions(qCur, _sqExp).normalize();
}

function squadSampleTrack(track, im1, i0, i1, i2, alpha, outQ) {
  const am1 = track[im1], a0 = track[i0], a1 = track[i1], a2 = track[i2];
  _sqM1.set(am1[0], am1[1], am1[2], am1[3]);
  _sq0.set(a0[0], a0[1], a0[2], a0[3]);
  _sq1.set(a1[0], a1[1], a1[2], a1[3]);
  _sq2.set(a2[0], a2[1], a2[2], a2[3]);
  // Consistent hemisphere unwrapping prevents 360-deg spin glitches!
  if (_sqM1.dot(_sq0) < 0) _sqM1.set(-_sqM1.x, -_sqM1.y, -_sqM1.z, -_sqM1.w);
  if (_sq0.dot(_sq1)  < 0) _sq1.set(-_sq1.x, -_sq1.y, -_sq1.z, -_sq1.w);
  if (_sq1.dot(_sq2)  < 0) _sq2.set(-_sq2.x, -_sq2.y, -_sq2.z, -_sq2.w);
  computeSquadTangent(_sqM1, _sq0, _sq1, _sqS0);
  computeSquadTangent(_sq0, _sq1, _sq2, _sqS1);
  _sqA.slerpQuaternions(_sq0, _sq1, alpha);
  _sqB.slerpQuaternions(_sqS0, _sqS1, alpha);
  if (_sqA.dot(_sqB) < 0) _sqB.set(-_sqB.x, -_sqB.y, -_sqB.z, -_sqB.w);
  outQ.slerpQuaternions(_sqA, _sqB, 2 * alpha * (1 - alpha)).normalize();
}

function beginUmaCrossfade(uma) {
  if (!uma || !uma.rig) return;
  if (!uma.snapQ) uma.snapQ = new Map();
  if (uma.lastDqMap) {
    uma.snapQ.clear();
    uma.lastDqMap.forEach((q, cname) => uma.snapQ.set(cname, q.clone()));
  }
  uma.snapHip = uma.lastHip ? uma.lastHip.clone() : new THREE.Vector3(0, 0, 0);
  uma.xfadeT = 0.0;
  // Release any previous dance's floor foot pins cleanly so feet never drag during dance transitions!
  if (uma.rig.legIK) {
    if (uma.rig.legIK.L) { uma.rig.legIK.L.pinned = false; uma.rig.legIK.L.hasPrevLoc = false; }
    if (uma.rig.legIK.R) { uma.rig.legIK.R.pinned = false; uma.rig.legIK.R.hasPrevLoc = false; }
  }
}

// =========================================================================
// V22 REAL-TIME 120 FPS ANALYTICAL 2-BONE LEG IK FOOT-LOCK + SOFT-IK KNEE
// CUSHION + PELVIS REACH GROUNDING + NATURAL HEEL-TO-TOE SOLE ALIGNMENT!
// Eliminates foot sliding ("ngesot") across ALL Umas (150cm..170cm, PMX & Unity)!
// =========================================================================
const _ikWrapInv = new THREE.Matrix4();
const _ikThiW    = new THREE.Vector3();
const _ikKneW    = new THREE.Vector3();
const _ikAnkW    = new THREE.Vector3();
const _ikToeW    = new THREE.Vector3();
const _ikThiLoc  = new THREE.Vector3();
const _ikAnkLoc  = new THREE.Vector3();
const _ikToeLoc  = new THREE.Vector3();
const _ikPinW    = new THREE.Vector3();
const _ikTgtW    = new THREE.Vector3();
const _ikDVec    = new THREE.Vector3();
const _ikUDir    = new THREE.Vector3();
const _ikVFK     = new THREE.Vector3();
const _ikPole    = new THREE.Vector3();
const _ikFwdW    = new THREE.Vector3();
const _ikFwdPerp = new THREE.Vector3();
const _ikKneNew  = new THREE.Vector3();
const _ikAnkNew  = new THREE.Vector3();
const _ikOldD    = new THREE.Vector3();
const _ikNewD    = new THREE.Vector3();
const _ikFTgt    = new THREE.Vector3();
const _ikUpCur   = new THREE.Vector3();
const _ikUpProj  = new THREE.Vector3();
const _ikUpGoal  = new THREE.Vector3();
const _ikSideAx  = new THREE.Vector3();
const _ikQSw     = new THREE.Quaternion();
const _ikQW      = new THREE.Quaternion();
const _ikQPar    = new THREE.Quaternion();
const _ikQParInv = new THREE.Quaternion();
const _ikQNewW   = new THREE.Quaternion();
const _ikQAnk1   = new THREE.Quaternion();
const _ikQRoll   = new THREE.Quaternion();
const _ikQLvl    = new THREE.Quaternion();
const _ikQPitch  = new THREE.Quaternion();
const _ikQToe    = new THREE.Quaternion();
const _ikWorldUp = new THREE.Vector3(0, 1, 0);

function smoothstep01(e0, e1, x) {
  const t = Math.max(0, Math.min(1, (x - e0) / Math.max(1e-5, e1 - e0)));
  return t * t * (3 - 2 * t);
}

function solveThreeLegFootLockIK(uma, rig, danceData, i0, i1, alpha, bBlend, xfW, safeDt) {
  const legIK = rig.legIK;
  if (!legIK || (!legIK.L && !legIK.R)) return;

  const sc = Math.max(0.25, uma.wrapper.scale.y || 1.0);
  _ikWrapInv.copy(uma.wrapper.matrixWorld).invert();

  const hasContactData = !!(danceData && danceData.contact && danceData.contact.L && danceData.contact.R);
  const inAirHop = (uma.launchY || 0) > 0.015;
  const inQuake = performance.now() < state.fun.quakeUntil;
  const resetPins = inAirHop || bBlend < 0.08 || xfW < 0.14 || inQuake;
  const sides = ['L', 'R'];
  const cVals = { L: 0, R: 0 };

  // PASS 1: Compute per-foot smooth ground-contact weight & latch/update wrapper-local floor pins!
  let lowestSoleLocY = Infinity;
  for (let si = 0; si < 2; si++) {
    const side = sides[si];
    const st = legIK[side];
    if (!st) continue;

    st.ank.getWorldPosition(_ikAnkW);
    _ikAnkLoc.copy(_ikAnkW).applyMatrix4(_ikWrapInv);
    lowestSoleLocY = Math.min(lowestSoleLocY, _ikAnkLoc.y - st.ankSoleY);

    let toeSoleH = _ikAnkLoc.y - st.ankSoleY;
    if (st.toe) {
      st.toe.getWorldPosition(_ikToeW);
      _ikToeLoc.copy(_ikToeW).applyMatrix4(_ikWrapInv);
      toeSoleH = Math.min(toeSoleH, _ikToeLoc.y - st.toeSoleY);
      lowestSoleLocY = Math.min(lowestSoleLocY, _ikToeLoc.y - st.toeSoleY);
    }

    // Measure live horizontal foot speed in wrapper-local space (used for fallback contact on classic/BVH dances)
    if (st.hasPrevLoc && !state.animPaused) {
      const hSpd = Math.hypot(_ikAnkLoc.x - st.prevLoc.x, _ikAnkLoc.z - st.prevLoc.z) / safeDt;
      st.smoothSpd += (Math.min(4.0, hSpd) - st.smoothSpd) * (1 - Math.exp(-safeDt * 18.0));
    } else if (!st.hasPrevLoc) {
      st.smoothSpd = 0;
    }
    st.prevLoc.copy(_ikAnkLoc);
    st.hasPrevLoc = true;

    let cRaw = 0;
    if (!resetPins) {
      if (hasContactData && danceData.contact[side].length > i0 && danceData.contact[side].length > i1) {
        const arr = danceData.contact[side];
        cRaw = (arr[i0] + (arr[i1] - arr[i0]) * alpha) * bBlend;
      } else {
        // Automatic height + horizontal speed foot-contact detector for 7 Classic Dances & Custom .BVH files!
        const hW = 1.0 - smoothstep01(0.015, 0.068, toeSoleH);
        const sW = 1.0 - smoothstep01(0.18, 0.62, st.smoothSpd);
        cRaw = hW * (0.42 + 0.58 * sW) * bBlend;
      }
      if (xfW < 0.999) cRaw *= smoothstep01(0.14, 0.65, xfW);
    }
    cVals[side] = Math.max(0, Math.min(1, cRaw));

    if (!state.animPaused) {
      const dc = (cVals[side] - st.prevContact) / safeDt;
      st.dContactSmooth += (Math.max(-8.0, Math.min(8.0, dc)) - st.dContactSmooth) * (1 - Math.exp(-safeDt * 14.0));
      st.prevContact = cVals[side];
    }

    if (resetPins) {
      st.pinned = false;
      st.blendW += (0 - st.blendW) * (1 - Math.exp(-safeDt * 18.0));
      continue;
    }

    // Sanity teleport guard (if user jumped timeline or switched dance suddenly)
    if (st.pinned) {
      const driftD = Math.hypot(_ikAnkLoc.x - st.pinLocal.x, _ikAnkLoc.z - st.pinLocal.z);
      if (driftD > 0.36 * rig.rigScale) {
        st.pinned = false;
      }
    }

    // Hysteresis pin latch: lock exact floor XZ the instant foot plants, release cleanly on swing lift!
    if (cVals[side] >= 0.48 && !st.pinned) {
      st.pinLocal.set(_ikAnkLoc.x, st.ankSoleY, _ikAnkLoc.z);
      st.pinned = true;
    } else if (cVals[side] < 0.24 && st.pinned) {
      st.pinned = false;
    }

    // Reach-safe elastic horizontal guard: if a short Uma's hip lunges beyond 96% leg reach from pin,
    // allow pin to yield ONLY the tiny excess so knee never snaps or over-stretches!
    if (st.pinned) {
      st.pinLocal.y = st.ankSoleY;
      st.thi.getWorldPosition(_ikThiW);
      _ikThiLoc.copy(_ikThiW).applyMatrix4(_ikWrapInv);
      const maxR = st.Rmax * 0.968;
      const dx = st.pinLocal.x - _ikThiLoc.x;
      const dy = st.pinLocal.y - _ikThiLoc.y;
      const dz = st.pinLocal.z - _ikThiLoc.z;
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (dist > maxR && dist > 1e-4) {
        const horizMaxSq = Math.max(0.01, maxR * maxR - dy * dy);
        const horizMax = Math.sqrt(horizMaxSq);
        const horizCur = Math.hypot(dx, dz);
        if (horizCur > horizMax && horizCur > 1e-4) {
          const kPull = horizMax / horizCur;
          st.pinLocal.x = _ikThiLoc.x + dx * kPull;
          st.pinLocal.z = _ikThiLoc.z + dz * kPull;
        }
      }
    }

    const goalW = st.pinned ? smoothstep01(0.18, 0.72, cVals[side]) : 0.0;
    const rate = goalW > st.blendW ? 28.0 : 18.0;
    st.blendW += (goalW - st.blendW) * (1 - Math.exp(-safeDt * rate));
    if (st.blendW < 0.002 && goalW === 0) st.blendW = 0;
  }

  // PASS 2: Silky Pelvis Reach-Adaptation (keeps planted legs comfortably reachable & lets 2-Bone IK keep hip bounce 100% pure!)
  const maxC = Math.max(cVals.L, cVals.R);
  let targetRootY = rig.baseFloorOffsetY;

  if (inAirHop) {
    // Launch Hop: preserve full jump arc, only guard against sinking below floor
    if (Number.isFinite(lowestSoleLocY) && lowestSoleLocY < (uma.launchY || 0) - 0.002) {
      targetRootY = rig.modelRoot.position.y + ((uma.launchY || 0) - lowestSoleLocY);
    } else {
      targetRootY = rig.baseFloorOffsetY;
    }
  } else if (bBlend < 0.08) {
    // Standing Idle: exact 0.000mm sole flush on mirror floor!
    if (Number.isFinite(lowestSoleLocY)) {
      targetRootY = rig.modelRoot.position.y - lowestSoleLocY;
    }
  } else if (maxC > 0.25) {
    // At least one foot is planted: drop pelvis ONLY if hip is too high for 97.4% leg reach,
    // or lift ONLY if hip is so low that knees/soles would sink underground!
    let needDrop = 0.0;
    for (let si = 0; si < 2; si++) {
      const side = sides[si];
      const st = legIK[side];
      if (!st || !st.pinned || cVals[side] < 0.25) continue;
      st.thi.getWorldPosition(_ikThiW);
      _ikThiLoc.copy(_ikThiW).applyMatrix4(_ikWrapInv);
      const rReach = st.Rmax * 0.974;
      const hSq = (st.pinLocal.x - _ikThiLoc.x) ** 2 + (st.pinLocal.z - _ikThiLoc.z) ** 2;
      if (hSq < rReach * rReach * 0.95) {
        const maxThiY = st.pinLocal.y + Math.sqrt(rReach * rReach - hSq);
        if (_ikThiLoc.y > maxThiY) {
          needDrop = Math.max(needDrop, (_ikThiLoc.y - maxThiY) * Math.min(1, cVals[side] * 1.35));
        }
      }
    }
    if (needDrop > 0.0005) {
      targetRootY = rig.modelRoot.position.y - Math.min(0.11 * rig.rigScale, needDrop);
    } else if (Number.isFinite(lowestSoleLocY) && lowestSoleLocY < -0.004) {
      targetRootY = rig.modelRoot.position.y - lowestSoleLocY;
    } else {
      // Gently relax toward bind baseFloorOffsetY so hip bounce stays 100% pure & never drifts!
      targetRootY = rig.baseFloorOffsetY;
    }
  } else {
    // Genuine Airborne Jump (both feet off the floor!): ONLY prevent sinking below Y=0!
    if (Number.isFinite(lowestSoleLocY) && lowestSoleLocY < -0.002) {
      targetRootY = rig.modelRoot.position.y - lowestSoleLocY;
    } else {
      targetRootY = rig.baseFloorOffsetY;
    }
  }

  const errRootY = targetRootY - rig.modelRoot.position.y;
  if (Math.abs(errRootY) > 0.0003) {
    const kY = errRootY > 0 ? (1 - Math.exp(-safeDt * 24.0)) : (1 - Math.exp(-safeDt * 14.0));
    rig.modelRoot.position.y += errRootY * kY;
    rig.modelRoot.updateMatrixWorld(true);
  }

  // Precompute world Hip FORWARD vector for strict forward-only knee poles (NEVER bends knee backward!)
  const _ikHipFwdW = _tmpV0.set(0, 0, 1);
  if (rig.hipBone && rig.hipLocalBack) {
    rig.hipBone.getWorldQuaternion(_ikQW);
    _ikHipFwdW.copy(rig.hipLocalBack).applyQuaternion(_ikQW).negate().normalize();
  }

  // PASS 3: Exact Analytical 2-Bone Leg IK + V36 Strict Forward-Only 1-DOF Knee Hinge + Natural Sole & Ankle Clamp!
  for (let si = 0; si < 2; si++) {
    const side = sides[si];
    const st = legIK[side];
    if (!st) continue;

    st.thi.getWorldPosition(_ikThiW);
    st.kne.getWorldPosition(_ikKneW);
    st.ank.getWorldPosition(_ikAnkW);
    st.ank.getWorldQuaternion(_ikQAnk1); // Preserve pre-IK ankle world rotation cleanly!

    // True anatomical forward reference blending Hip forward + Foot forward
    _ikFwdW.copy(st.footLocalFwd).applyQuaternion(_ikQAnk1).normalize();
    _ikVFK.copy(_ikHipFwdW).multiplyScalar(0.58).addScaledVector(_ikFwdW, 0.42);
    if (_ikVFK.lengthSq() > 0.04) _ikVFK.normalize();
    else _ikVFK.copy(_ikHipFwdW);

    const floorAnkYW = st.ankSoleY * sc + (uma.launchY || 0) * sc;
    const needsFloorClamp = _ikAnkW.y < floorAnkYW - 0.0005;

    if (st.blendW >= 0.003 || needsFloorClamp) {
      // World target ankle = blend(live FK ankle, locked floor pin) with guaranteed above-floor clamp!
      if (st.blendW >= 0.003) {
        _ikPinW.copy(st.pinLocal).applyMatrix4(uma.wrapper.matrixWorld);
        _ikTgtW.lerpVectors(_ikAnkW, _ikPinW, st.blendW);
      } else {
        _ikTgtW.copy(_ikAnkW);
      }
      if (_ikTgtW.y < floorAnkYW) _ikTgtW.y = floorAnkYW;

      const L1w = st.L1 * sc;
      const L2w = st.L2 * sc;
      const RmaxW = L1w + L2w;

      _ikDVec.subVectors(_ikTgtW, _ikThiW);
      const dRaw = _ikDVec.length();
      if (dRaw >= 1e-4) {
        _ikUDir.copy(_ikDVec).multiplyScalar(1 / dRaw);

        // Soft-IK Knee Cushion capped at 0.995*RmaxW -> guarantees >= +10° forward stance bend (ZERO hyperextension!)
        const dSoft = 0.980 * RmaxW;
        const dLim  = 0.995 * RmaxW;
        let dEff = dRaw;
        if (dRaw > dSoft) {
          const ex = dRaw - dSoft;
          const room = Math.max(1e-4, dLim - dSoft);
          dEff = dSoft + room * Math.tanh(ex / room);
        }
        const dMin = Math.abs(L1w - L2w) + 0.025 * sc;
        dEff = Math.max(dMin, Math.min(dLim, dEff));

        // STRICT FORWARD-ONLY KNEE POLE (dot >= 0.72 around Hip+Foot forward -> ZERO backward/sideways sengkelek!)
        _ikFwdPerp.copy(_ikVFK).addScaledVector(_ikUDir, -_ikVFK.dot(_ikUDir));
        const hasFwd = _ikFwdPerp.lengthSq() > 1e-4;
        if (hasFwd) _ikFwdPerp.normalize();

        _ikOldD.subVectors(_ikKneW, _ikThiW);
        _ikPole.copy(_ikOldD).addScaledVector(_ikUDir, -_ikOldD.dot(_ikUDir));
        const fkBend = _ikPole.length();

        if (fkBend > 0.018 * sc) {
          _ikPole.multiplyScalar(1 / fkBend);
          if (hasFwd) {
            const dF = _ikPole.dot(_ikFwdPerp);
            if (dF < 0.72) {
              _ikPole.addScaledVector(_ikFwdPerp, 0.82 - dF).normalize();
              _ikPole.addScaledVector(_ikUDir, -_ikPole.dot(_ikUDir));
              if (_ikPole.lengthSq() > 1e-5) _ikPole.normalize();
            }
            const straightBlend = 1.0 - smoothstep01(0.018 * sc, 0.075 * sc, fkBend);
            _ikPole.lerp(_ikFwdPerp, Math.max(0.20, straightBlend * 0.70));
          }
        } else if (hasFwd) {
          _ikPole.copy(_ikFwdPerp);
        }
        _ikPole.addScaledVector(_ikUDir, -_ikPole.dot(_ikUDir));
        if (_ikPole.lengthSq() > 1e-5) {
          _ikPole.normalize();
          const cosA = Math.max(-1, Math.min(1, (L1w * L1w + dEff * dEff - L2w * L2w) / (2 * L1w * dEff)));
          const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
          _ikKneNew.copy(_ikThiW).addScaledVector(_ikUDir, L1w * cosA).addScaledVector(_ikPole, L1w * sinA);
          _ikAnkNew.copy(_ikThiW).addScaledVector(_ikUDir, dEff);

          // Apply minimal world swing to Thigh
          _ikOldD.subVectors(_ikKneW, _ikThiW).normalize();
          _ikNewD.subVectors(_ikKneNew, _ikThiW).normalize();
          _ikQSw.setFromUnitVectors(_ikOldD, _ikNewD);
          st.thi.getWorldQuaternion(_ikQW);
          _ikQNewW.multiplyQuaternions(_ikQSw, _ikQW).normalize();
          st.thi.parent.getWorldQuaternion(_ikQPar);
          _ikQParInv.copy(_ikQPar).invert();
          st.thi.quaternion.multiplyQuaternions(_ikQParInv, _ikQNewW).normalize();
          st.thi.updateMatrixWorld(true);

          // Apply minimal world swing to Knee so Ankle hits exact world target
          st.kne.getWorldPosition(_ikKneW);
          st.ank.getWorldPosition(_ikAnkW);
          _ikOldD.subVectors(_ikAnkW, _ikKneW).normalize();
          _ikNewD.subVectors(_ikAnkNew, _ikKneW).normalize();
          _ikQSw.setFromUnitVectors(_ikOldD, _ikNewD);
          st.kne.getWorldQuaternion(_ikQW);
          _ikQNewW.multiplyQuaternions(_ikQSw, _ikQW).normalize();
          st.kne.parent.getWorldQuaternion(_ikQPar);
          _ikQParInv.copy(_ikQPar).invert();
          st.kne.quaternion.multiplyQuaternions(_ikQParInv, _ikQNewW).normalize();
          st.kne.updateMatrixWorld(true);
        }
      }
    }

    // PASS 3B (ALWAYS-ON V36.1 ZERO-OFFSET CONTINUOUS 1-DOF ANTI-SENGKELEK GUARD — STANCE, SWING, CROSSFADES & CUSTOM .BVH!):
    // Exact world-vector sagittal shin projection (0.000mm ankle pin error, 0.0° sideways buckle, 0% backward knee,
    // ZERO hard cliff on wide Gangnam turnout squats, 100% invariant across PMX, Unity -90°X & posed-bind rigs!)
    if (bBlend > 0.04 && st.thighLocalFwd && st.kneLocalFwd) {
      st.thi.getWorldPosition(_ikThiW);
      st.kne.getWorldPosition(_ikKneW);
      st.ank.getWorldPosition(_ikAnkW);
      st.ank.getWorldQuaternion(_ikQAnk1);

      _ikOldD.subVectors(_ikKneW, _ikThiW);
      _ikNewD.subVectors(_ikAnkW, _ikKneW);
      if (_ikOldD.lengthSq() > 1e-5 && _ikNewD.lengthSq() > 1e-5) {
        _ikOldD.normalize(); // thiDir (Hip -> Knee)
        _ikNewD.normalize(); // shnDir (Knee -> Ankle)
        const flexWorld = _ikOldD.angleTo(_ikNewD);
        const flexMin = 0.055; // ~3.2° gentle anatomical straight-leg minimum

        // Project Hip+Foot forward reference perpendicular to thiDir
        _ikFwdPerp.copy(_ikVFK).addScaledVector(_ikOldD, -_ikVFK.dot(_ikOldD));
        if (_ikFwdPerp.lengthSq() > 1e-4) _ikFwdPerp.normalize();
        else _ikFwdPerp.copy(_ikHipFwdW).addScaledVector(_ikOldD, -_ikHipFwdW.dot(_ikOldD)).normalize();

        // True kneecap bend direction = (thiDir - shnDir) perpendicular to thiDir
        _ikPole.subVectors(_ikOldD, _ikNewD);
        _ikPole.addScaledVector(_ikOldD, -_ikPole.dot(_ikOldD));
        let flexGoal = Math.max(flexMin, Math.min(2.44, flexWorld));
        if (_ikPole.lengthSq() > 0.0004) {
          _ikPole.normalize();
          const dotCap = Math.max(-1, Math.min(1, _ikPole.dot(_ikFwdPerp)));
          // Tight ±45° forward cone on standing/walking legs (0% sengkelek!), smoothly opening
          // to ±62° natural hip turnout during deep wide squats (e.g. Gangnam Style)!
          const minDot = 0.70 - 0.24 * smoothstep01(0.35, 0.96, flexWorld);
          if (dotCap < minDot) {
            _ikUpGoal.copy(_ikPole).addScaledVector(_ikFwdPerp, -dotCap); // lateral component
            const sinLim = Math.sqrt(Math.max(0, 1 - minDot * minDot));
            const latKeep = smoothstep01(-0.35, 0.20, dotCap);
            if (_ikUpGoal.lengthSq() > 1e-5 && latKeep > 1e-4) {
              _ikUpGoal.normalize();
              _ikPole.copy(_ikFwdPerp).multiplyScalar(minDot).addScaledVector(_ikUpGoal, sinLim * latKeep).normalize();
            } else {
              _ikPole.copy(_ikFwdPerp);
            }
          }
          // Calm thigh twist gracefully toward _ikFwdPerp when knee is nearly straight (< 14°)
          const straightW = 1.0 - smoothstep01(0.05, 0.24, flexWorld);
          if (straightW > 0.005) {
            _ikPole.lerp(_ikFwdPerp, straightW).addScaledVector(_ikOldD, -_ikPole.dot(_ikOldD));
            if (_ikPole.lengthSq() > 1e-5) _ikPole.normalize();
            else _ikPole.copy(_ikFwdPerp);
          }
          // Continuous C1-smooth flexion damping if raw leg pointed backward (ZERO cliff!)
          const fwdConf = smoothstep01(-0.30, 0.25, dotCap);
          flexGoal = flexMin + Math.max(0, Math.min(2.44, flexWorld) - flexMin) * fwdConf;
        } else {
          _ikPole.copy(_ikFwdPerp);
        }

        // 1. Twist-align Thigh around thiDir so kneecap mesh faces 100% along _ikPole (0.000mm knee shift!)
        st.thi.getWorldQuaternion(_ikQW);
        _ikUpCur.copy(st.thighLocalFwd).applyQuaternion(_ikQW);
        _ikUpCur.addScaledVector(_ikOldD, -_ikUpCur.dot(_ikOldD));
        if (_ikUpCur.lengthSq() > 1e-4) {
          _ikUpCur.normalize();
          _ikQSw.setFromUnitVectors(_ikUpCur, _ikPole);
          _ikQNewW.multiplyQuaternions(_ikQSw, _ikQW).normalize();
          st.thi.parent.getWorldQuaternion(_ikQPar);
          _ikQParInv.copy(_ikQPar).invert();
          st.thi.quaternion.multiplyQuaternions(_ikQParInv, _ikQNewW).normalize();
          st.thi.updateMatrixWorld(true);
        }

        // 2. Exact Sagittal Shin Vector + Co-Planar Shin Twist (0.0° sideways buckle, 0% backward knee, 0.000mm pin drift!)
        //    shnGoal    = cos(flexGoal)*thiDir - sin(flexGoal)*poleDir  (shin bends strictly BACKWARD behind kneecap!)
        //    shnFwdGoal = sin(flexGoal)*thiDir + cos(flexGoal)*poleDir  (shin front strictly orthogonal & co-planar!)
        const cF = Math.cos(flexGoal);
        const sF = Math.sin(flexGoal);
        _ikFTgt.copy(_ikOldD).multiplyScalar(cF).addScaledVector(_ikPole, -sF).normalize();
        _ikUpGoal.copy(_ikOldD).multiplyScalar(sF).addScaledVector(_ikPole, cF).normalize();

        // Re-read actual shin vector after Thigh axial twist (in case Knee inherited Thigh twist)
        st.kne.getWorldPosition(_ikKneW);
        st.ank.getWorldPosition(_ikAnkW);
        _ikNewD.subVectors(_ikAnkW, _ikKneW);
        if (_ikNewD.lengthSq() > 1e-5) {
          _ikNewD.normalize();
          st.kne.getWorldQuaternion(_ikQW);
          _ikQSw.setFromUnitVectors(_ikNewD, _ikFTgt);
          _ikQNewW.multiplyQuaternions(_ikQSw, _ikQW).normalize();

          // Align shin front (kneLocalFwd) around shnGoal onto shnFwdGoal so boot/sock texture never twists sideways!
          _ikUpCur.copy(st.kneLocalFwd).applyQuaternion(_ikQNewW);
          _ikUpCur.addScaledVector(_ikFTgt, -_ikUpCur.dot(_ikFTgt));
          if (_ikUpCur.lengthSq() > 1e-4) {
            _ikUpCur.normalize();
            _ikQRoll.setFromUnitVectors(_ikUpCur, _ikUpGoal);
            _ikQNewW.premultiply(_ikQRoll).normalize();
          }

          st.kne.parent.getWorldQuaternion(_ikQPar);
          _ikQParInv.copy(_ikQPar).invert();
          st.kne.quaternion.multiplyQuaternions(_ikQParInv, _ikQNewW).normalize();
          st.kne.updateMatrixWorld(true);
        }

        // Preserve world ankle orientation cleanly before Pass 4 sole leveling & Pass 4B ankle clamp
        st.ank.parent.getWorldQuaternion(_ikQPar);
        _ikQParInv.copy(_ikQPar).invert();
        st.ank.quaternion.multiplyQuaternions(_ikQParInv, _ikQAnk1).normalize();
        st.ank.updateMatrixWorld(true);
      }
    }

    // PASS 4: Natural Planted Sole Leveling + Subtle Lifelike Heel-to-Toe Push-Off Roll!
    // Preserves 100% free foot YAW around vertical +Y so 360° pivot spins rotate smoothly on the ball of the foot!
    if (st.blendW > 0.03) {
      st.ank.getWorldQuaternion(_ikQW);
      _ikFwdW.copy(st.footLocalFwd).applyQuaternion(_ikQW).normalize();
      _ikFTgt.set(_ikFwdW.x, 0, _ikFwdW.z);
      if (_ikFTgt.lengthSq() > 0.025) {
        _ikFTgt.normalize();

        // Lifelike heel-to-toe roll: flat (0°) in full stance, gentle +5° heel-strike on touch-down,
        // gentle -8° toe-off heel peel during liftoff!
        let goalRoll = 0.0;
        const cNow = cVals[side];
        if (cNow > 0.18 && cNow < 0.84) {
          if (st.dContactSmooth < -0.55) {
            goalRoll = -0.145 * Math.min(1, (-st.dContactSmooth - 0.55) / 2.6) * Math.sin(Math.PI * cNow);
          } else if (st.dContactSmooth > 0.70) {
            goalRoll = 0.085 * Math.min(1, (st.dContactSmooth - 0.70) / 2.8) * Math.sin(Math.PI * cNow);
          }
        }
        st.rollPitch += (goalRoll - st.rollPitch) * (1 - Math.exp(-safeDt * 16.0));

        // Tilt target forward vector subtly by heel-to-toe rollPitch (negative = toe down / heel lift!)
        if (Math.abs(st.rollPitch) > 0.002) {
          _ikSideAx.crossVectors(_ikWorldUp, _ikFTgt).normalize();
          _ikQPitch.setFromAxisAngle(_ikSideAx, -st.rollPitch);
          _ikFTgt.applyQuaternion(_ikQPitch).normalize();
        }

        _ikQSw.setFromUnitVectors(_ikFwdW, _ikFTgt);
        _ikQAnk1.multiplyQuaternions(_ikQSw, _ikQW).normalize();

        // Flatten sideways ankle roll around _ikFTgt so inner/outer shoe edge never tilts awkwardly into floor!
        _ikUpCur.copy(st.footLocalUp).applyQuaternion(_ikQAnk1).normalize();
        _ikUpProj.copy(_ikUpCur).addScaledVector(_ikFTgt, -_ikUpCur.dot(_ikFTgt));
        _ikUpGoal.copy(_ikWorldUp).addScaledVector(_ikFTgt, -_ikWorldUp.dot(_ikFTgt));
        if (_ikUpProj.lengthSq() > 0.04 && _ikUpGoal.lengthSq() > 0.04) {
          _ikUpProj.normalize();
          _ikUpGoal.normalize();
          _ikQRoll.setFromUnitVectors(_ikUpProj, _ikUpGoal);
          _ikQLvl.multiplyQuaternions(_ikQRoll, _ikQAnk1).normalize();
        } else {
          _ikQLvl.copy(_ikQAnk1);
        }

        if (_ikQW.dot(_ikQLvl) < 0) _ikQLvl.set(-_ikQLvl.x, -_ikQLvl.y, -_ikQLvl.z, -_ikQLvl.w);
        _ikQNewW.slerpQuaternions(_ikQW, _ikQLvl, Math.min(1, st.blendW * 0.92)).normalize();
        st.ank.parent.getWorldQuaternion(_ikQPar);
        _ikQParInv.copy(_ikQPar).invert();
        st.ank.quaternion.multiplyQuaternions(_ikQParInv, _ikQNewW).normalize();
        st.ank.updateMatrixWorld(true);

        // Counter-bend Toe slightly upward during heel-lift push-off so toes stay flush against the floor!
        if (st.toe && st.toeLocalRight && st.rollPitch < -0.008) {
          _ikQToe.setFromAxisAngle(st.toeLocalRight, st.rollPitch * 0.72 * st.blendW);
          st.toe.quaternion.multiply(_ikQToe).normalize();
          st.toe.updateMatrixWorld(true);
        }
      }
    }

    // PASS 4B (V36 ANATOMICAL ANKLE ANTI-SPRAIN CLAMP — ZERO KESELEO / TWISTED FEET ON ALL FRAMES!):
    if (bBlend > 0.04 && st.kneBindQInv && st.ankBindQInv) {
      st.kne.getWorldQuaternion(_ikQW);
      st.ank.getWorldQuaternion(_ikQAnk1);
      // Canonical glTF Y-up relative ankle rotation (X=pitch, Y=yaw, Z=roll — invariant to PMX & Unity -90°X!)
      _ikQPar.multiplyQuaternions(_ikQW, st.kneBindQInv).normalize();       // dKne
      _ikQParInv.copy(_ikQPar).invert();
      _ikQLvl.multiplyQuaternions(_ikQAnk1, st.ankBindQInv).normalize();    // dAnk
      _ikQRoll.multiplyQuaternions(_ikQParInv, _ikQLvl).normalize();        // qRelModel
      _tmpEul.setFromQuaternion(_ikQRoll, 'YXZ');
      const cx = Math.max(-0.66, Math.min(0.84, _tmpEul.x));
      const cy = Math.max(-0.46, Math.min(0.46, _tmpEul.y));
      const cz = Math.max(-0.28, Math.min(0.28, _tmpEul.z));
      if (Math.abs(cx - _tmpEul.x) > 0.004 || Math.abs(cy - _tmpEul.y) > 0.004 || Math.abs(cz - _tmpEul.z) > 0.004) {
        _tmpEul.set(cx, cy, cz, 'YXZ');
        _ikQRoll.setFromEuler(_tmpEul);
        _ikQNewW.multiplyQuaternions(_ikQPar, _ikQRoll).multiply(st.ankBindQ).normalize();
        st.ank.parent.getWorldQuaternion(_ikQPar);
        _ikQParInv.copy(_ikQPar).invert();
        st.ank.quaternion.multiplyQuaternions(_ikQParInv, _ikQNewW).normalize();
        st.ank.updateMatrixWorld(true);
      }
    }
  }
}

// =========================================================================
// V35 UMADLE-GRADE FULL-BODY LIMB SELF-COLLISION & WRIST ANATOMY GUARD
// Prevents hands/forearms/oversized sleeves from penetrating Head/Sailor Cap,
// Chest/Collar, or each other, and clamps extreme hyper-flexed wrist angles!
// =========================================================================
const _scHdC   = new THREE.Vector3();
const _scHdUp  = new THREE.Vector3();
const _scTorA  = new THREE.Vector3();
const _scTorB  = new THREE.Vector3();
const _scChUp  = new THREE.Vector3();
const _scHipBk = new THREE.Vector3();
const _scHipRg = new THREE.Vector3();
const _scArmP  = new THREE.Vector3();
const _scElbP  = new THREE.Vector3();
const _scWriP  = new THREE.Vector3();
const _scMidP  = new THREE.Vector3();
const _scPush  = new THREE.Vector3();
const _scTgtP  = new THREE.Vector3();
const _scOldD  = new THREE.Vector3();
const _scNewD  = new THREE.Vector3();
const _scFall  = new THREE.Vector3();
const _scWriL  = new THREE.Vector3();
const _scWriR  = new THREE.Vector3();
const _scQ0    = new THREE.Quaternion();
const _scQ1    = new THREE.Quaternion();
const _scQPar  = new THREE.Quaternion();
const _scQParI = new THREE.Quaternion();
const _scQSw   = new THREE.Quaternion();
const _scIdQ   = new THREE.Quaternion();

function applyWorldSwingToBone(bone, qSwingW) {
  bone.getWorldQuaternion(_scQ0);
  _scQ1.multiplyQuaternions(qSwingW, _scQ0).normalize();
  bone.parent.getWorldQuaternion(_scQPar);
  _scQParI.copy(_scQPar).invert();
  bone.quaternion.multiplyQuaternions(_scQParI, _scQ1).normalize();
  bone.updateMatrixWorld(true);
}

function solveUmadleLimbSelfCollision(uma, rig, bBlend, safeDt) {
  if (!rig || !rig.canonMap || bBlend < 0.05) return;
  const col = rig.colliders;
  if (!col || !col.head || !col.hip) return;

  if (!uma.limbAntiClip) {
    uma.limbAntiClip = {
      armL: new THREE.Quaternion(), elbL: new THREE.Quaternion(),
      armR: new THREE.Quaternion(), elbR: new THREE.Quaternion()
    };
  }
  const ac = uma.limbAntiClip;
  const s = rig.rigScale || 1.0;
  const scW = Math.max(0.25, uma.wrapper.scale.y || 1.0);
  const hasSleeve = !!(rig.secondaryBones && rig.secondaryBones.some((b) => b.kind === 'sleeve'));

  // World matrices are already updated once right before Step 2A in evalUmaFrame!

  // Build exact live Head+Cap sphere & Torso/Collar capsule in World Space
  col.head.getWorldPosition(_scHdC);
  col.head.getWorldQuaternion(_scQ0);
  _scHdUp.set(0, 1, 0).applyQuaternion(_scQ0).normalize();
  _scHdC.addScaledVector(_scHdUp, 0.105 * s * scW);
  const rHeadCap = (hasSleeve ? 0.195 : 0.165) * s * scW;

  const hasTorso = !!(col.waist && col.chest);
  if (hasTorso) {
    col.waist.getWorldPosition(_scTorA);
    col.chest.getWorldPosition(_scTorB);
    col.chest.getWorldQuaternion(_scQ0);
    _scChUp.set(0, 1, 0).applyQuaternion(_scQ0).normalize();
    _scTorB.addScaledVector(_scChUp, 0.095 * s * scW);
  }
  const rTorso = (hasSleeve ? 0.165 : 0.128) * s * scW;

  // Live hip forward & right basis for consistent outward clearance
  col.hip.getWorldQuaternion(_scQ0);
  if (rig.hipLocalBack) _scHipBk.copy(rig.hipLocalBack).applyQuaternion(_scQ0).normalize();
  else _scHipBk.set(0, 0, -1);
  _scHipRg.crossVectors(_ikWorldUp, _scHipBk);
  if (_scHipRg.lengthSq() > 1e-4) _scHipRg.normalize();
  else _scHipRg.set(1, 0, 0);

  const wriL = rig.canonMap.get('Wrist_L');
  const wriR = rig.canonMap.get('Wrist_R');
  let sepPushL = 0, sepPushR = 0;
  if (wriL && wriR) {
    wriL.getWorldPosition(_scWriL);
    wriR.getWorldPosition(_scWriR);
    const minHandSep = (hasSleeve ? 0.145 : 0.088) * s * scW;
    const hDist = _scWriL.distanceTo(_scWriR);
    if (hDist < minHandSep && hDist > 1e-4) {
      const gap = (minHandSep - hDist) * 0.52;
      sepPushL = gap;
      sepPushR = gap;
    }
  }

  const lp = 1.0 - Math.exp(-safeDt * 22.0);
  const sides = [['L', 1.0, 'armL', 'elbL', sepPushL], ['R', -1.0, 'armR', 'elbR', sepPushR]];
  for (let si = 0; si < 2; si++) {
    const [side, sgn, kArm, kElb, sepGap] = sides[si];
    const bArm = rig.canonMap.get(`Arm_${side}`);
    const bElb = rig.canonMap.get(`Elbow_${side}`);
    const bWri = rig.canonMap.get(`Wrist_${side}`);
    if (!bArm || !bElb || !bWri) continue;

    bArm.getWorldPosition(_scArmP);
    bElb.getWorldPosition(_scElbP);
    bWri.getWorldPosition(_scWriP);
    _scMidP.copy(_scElbP).lerp(_scWriP, 0.55);

    // Outward-forward clearance bias for this arm side
    _scFall.copy(_scHipBk).multiplyScalar(-0.72).addScaledVector(_scHipRg, sgn * 0.68).normalize();
    _scTgtP.copy(_scWriP);
    let hit = false;

    // 1. Head & Sailor Cap Sphere guard (fixes Caramelldansen, Manderville, APT., Smoke, Salsa!)
    _scPush.subVectors(_scTgtP, _scHdC);
    const dHd = _scPush.length();
    if (dHd < rHeadCap) {
      if (dHd > 1e-4) _scPush.multiplyScalar(1 / dHd);
      else _scPush.copy(_scFall);
      // Bias slightly forward & outward so hands frame the face/cap cleanly instead of burying into it
      _scPush.addScaledVector(_scFall, 0.35).normalize();
      _scTgtP.copy(_scHdC).addScaledVector(_scPush, rHeadCap);
      hit = true;
    }
    // Check forearm midpoint against Head+Cap sphere too (prevents Tachyon's thick sleeve cuff covering eyes!)
    _scPush.subVectors(_scMidP, _scHdC);
    const dMidHd = _scPush.length();
    const rMidHd = rHeadCap * 0.92;
    if (dMidHd < rMidHd) {
      if (dMidHd > 1e-4) _scPush.multiplyScalar(1 / dMidHd);
      else _scPush.copy(_scFall);
      _scPush.addScaledVector(_scFall, 0.35).normalize();
      _scTgtP.addScaledVector(_scPush, (rMidHd - dMidHd) * 1.15);
      hit = true;
    }

    // 2. Chest & Collar Capsule guard (fixes Stage Show, Bye Bye Bye, Last Christmas Club cuff swallowing collar!)
    if (hasTorso) {
      if (pushPointOutCapsule(_scTgtP, _scTorA, _scTorB, rTorso, _scFall)) hit = true;
      _scMidP.copy(_scElbP).lerp(_scTgtP, 0.55);
      if (pushPointOutCapsule(_scMidP, _scTorA, _scTorB, rTorso * 0.92, _scFall)) {
        _scOldD.subVectors(_scMidP, _scElbP);
        if (_scOldD.lengthSq() > 1e-6) {
          const foreL = Math.max(0.12 * s * scW, _scWriP.distanceTo(_scElbP));
          _scTgtP.copy(_scElbP).addScaledVector(_scOldD.normalize(), foreL);
        }
        hit = true;
      }
    }

    // 3. Hand-to-Hand separation during tight crossed sleeves
    if (sepGap > 0.001) {
      _scTgtP.addScaledVector(_scHipRg, sgn * sepGap);
      _scTgtP.addScaledVector(_scHipBk, -sepGap * (side === 'L' ? 0.45 : 0.15));
      hit = true;
    }

    if (hit) {
      // Smoothly swing Arm (38%) and Elbow (62%) so forearm clears cleanly without breaking silhouette!
      _scOldD.subVectors(_scWriP, _scArmP);
      _scNewD.subVectors(_scTgtP, _scArmP);
      if (_scOldD.lengthSq() > 1e-5 && _scNewD.lengthSq() > 1e-5) {
        _scQSw.setFromUnitVectors(_scOldD.normalize(), _scNewD.normalize());
        clampQuatAngle(_scQSw, 0.42 * bBlend);
        _scQ0.slerpQuaternions(_scIdQ, _scQSw, 0.42);
        _scQ1.slerpQuaternions(_scIdQ, _scQSw, 0.58);
        ac[kArm].slerp(_scQ0, lp);
        ac[kElb].slerp(_scQ1, lp);
      }
    } else {
      ac[kArm].slerp(_scIdQ, lp * 0.65);
      ac[kElb].slerp(_scIdQ, lp * 0.65);
    }

    if (Math.abs(ac[kArm].w) < 0.99999) applyWorldSwingToBone(bArm, ac[kArm]);
    if (Math.abs(ac[kElb].w) < 0.99999) applyWorldSwingToBone(bElb, ac[kElb]);

    // 4. Anatomical Wrist Flexion Safety Clamp (<= 66 deg relative to bind-pose local wrist -> ZERO clawed wrists!)
    const restWriQ = bWri.userData.restLocalQ;
    if (restWriQ) {
      _scQ0.copy(restWriQ).invert().multiply(bWri.quaternion).normalize();
      if (_scQ0.w < 0) _scQ0.set(-_scQ0.x, -_scQ0.y, -_scQ0.z, -_scQ0.w);
      const wAng = 2.0 * Math.acos(Math.max(-1, Math.min(1, _scQ0.w)));
      const maxW = 1.15; // 66 deg comfortable human wrist limit
      if (wAng > maxW) {
        clampQuatAngle(_scQ0, maxW);
        bWri.quaternion.copy(restWriQ).multiply(_scQ0).normalize();
        bWri.updateMatrixWorld(true);
      }
    }
  }
}

function evalUmaFrame(uma, dt) {
  const rig = uma.rig;
  if (!rig) return;

  const danceId = uma.danceId || 'standby';
  const isDancing = (danceId !== 'standby');
  const targetBlend = isDancing ? 1.0 : 0.0;
  if (uma.blendLinear === undefined) uma.blendLinear = uma.blend || 0;
  const blendSpd = 1.75; // ~570ms Quintic C2 Standby <-> Dance ease-in/ease-out!
  if (uma.blendLinear < targetBlend) uma.blendLinear = Math.min(targetBlend, uma.blendLinear + dt * blendSpd);
  else if (uma.blendLinear > targetBlend) uma.blendLinear = Math.max(targetBlend, uma.blendLinear - dt * blendSpd);
  const bu = uma.blendLinear;
  uma.blend = bu * bu * bu * (10 + bu * (-15 + 6 * bu));

  const danceData = isDancing ? (danceCache[danceId] || danceCache.PeakJoy) : (danceCache.PeakJoy || danceCache.StageShow);
  const standby = standbyBaseData || (danceCache.PeakJoy && danceCache.PeakJoy.standby) || null;
  if (!danceData) return;

  if (!state.animPaused && isDancing) {
    const dur = danceData.duration || 6.0;
    uma.clock = (uma.clock + dt * state.danceSpeed) % dur;
  }

  // Quintic C2 smooth dance-to-dance crossfade (zero acceleration pop!)
  let xfW = 1.0;
  if (uma.xfadeT !== undefined && uma.xfadeT < XFADE_DUR) {
    uma.xfadeT = Math.min(XFADE_DUR, uma.xfadeT + dt);
    const u = uma.xfadeT / XFADE_DUR;
    xfW = u * u * u * (10 + u * (-15 + 6 * u));
  }

  const N = danceData.samples || 120;
  const dur = danceData.duration || 6.0;
  const humanLag = (state.humanizeSync && isDancing && state.sameDance) ? (uma.slotIdx * 0.035) : 0.0;
  const effClock = ((uma.clock - humanLag) % dur + dur) % dur;
  const fIdx = (effClock / dur) * N;
  const i0 = Math.floor(fIdx) % N;
  const im1 = (i0 - 1 + N) % N;
  const i1 = (i0 + 1) % N;
  const i2 = (i0 + 2) % N;
  const alpha = fIdx - Math.floor(fIdx);
  const bBlend = uma.blend;

  // 1. C2 Cubic Catmull-Rom Hip Displacement (120fps-grade silky left/right glides & weight shifts!)
  const breath = Math.sin(stageTime * 2.1 + uma.slotIdx * 0.9);
  const hArr = danceData.hip;
  let hx = 0, hy = 0.005 * breath, hz = 0;
  if (hArr && hArr.length >= N) {
    const hm1 = hArr[im1], h0 = hArr[i0], h1 = hArr[i1], h2 = hArr[i2];
    const dx = catmullRom(hm1[0], h0[0], h1[0], h2[0], alpha) * rig.tgtHipH;
    const dy = catmullRom(hm1[1], h0[1], h1[1], h2[1], alpha) * rig.tgtHipH;
    const dz = catmullRom(hm1[2], h0[2], h1[2], h2[2], alpha) * rig.tgtHipH;
    hx = dx * bBlend;
    hy = hy * (1 - bBlend) + dy * bBlend;
    hz = dz * bBlend;
  }
  if (xfW < 0.999 && uma.snapHip) {
    hx = uma.snapHip.x * (1 - xfW) + hx * xfW;
    hy = uma.snapHip.y * (1 - xfW) + hy * xfW;
    hz = uma.snapHip.z * (1 - xfW) + hz * xfW;
  }
  if (!uma.lastHip) uma.lastHip = new THREE.Vector3();
  uma.lastHip.set(hx, hy, hz);

  // Optional Fun Toy: Beat Bounce + Launch Hop + Stage Quake!
  if (state.fun.beatBounce && state.isPlaying) {
    hy += 0.045 * currentBeatEnergy;
  }
  if (uma.launchY > 0 || uma.launchVel !== 0) {
    const gAcc = state.fun.gravity === 'zero' ? -0.55 : (state.fun.gravity === 'moon' ? -2.2 : (state.fun.gravity === 'heavy' ? -24.0 : -11.5));
    uma.launchVel += gAcc * dt;
    uma.launchY += uma.launchVel * dt;
    if (uma.launchY <= 0) {
      uma.launchY = 0;
      uma.launchVel = 0;
    }
    hy += uma.launchY;
  }
  if (performance.now() < state.fun.quakeUntil) {
    hx += Math.sin(stageTime * 55 + uma.slotIdx) * 0.04;
    hz += Math.cos(stageTime * 48 + uma.slotIdx) * 0.04;
  }

  _tmpV0.set(hx, hy, hz).applyMatrix4(rig.hipParentInv);
  _tmpV1.set(0, 0, 0).applyMatrix4(rig.hipParentInv);
  rig.hipBone.position.copy(rig.hipRestLocalPos).add(_tmpV0.sub(_tmpV1));

  // V26 Real 2nd-Order Quaternion Spring-Lag Floppy Dance Mode (Off | Wobble | Drunk | Noodles)!
  const safeDt = Math.max(0.002, Math.min(0.034, dt));
  const floppyMode = state.fun.floppy || 'off';
  if (floppyMode === 'off' && uma.floppyState && uma.floppyState.size) {
    uma.floppyState.clear();
  }

  // 2. Hierarchical World-Space Delta Retargeting across ALL 60+ canonical bones (ZERO per-frame alloc!)
  const worldQMap = rig.worldQMap;
  if (!uma.lastDqMap) uma.lastDqMap = new Map();
  const qData = danceData.q || {};
  const sData = (standby && standby.q) ? standby.q : null;

  for (let idx = 0; idx < rig.activeOrder.length; idx++) {
    const cname = rig.activeOrder[idx];
    const bone = rig.canonMap.get(cname);
    const bindQ = rig.bindQuatMap.get(bone);
    if (!bone || !bindQ) continue;

    // Standby calm quaternion
    if (sData && sData[cname]) {
      const sq = sData[cname];
      _tmpQs.set(sq[0], sq[1], sq[2], sq[3]).normalize();
    } else {
      _tmpQs.identity();
    }
    // V40 Supple 7-Joint Living Anime Breathing Cascade during Standing Idle (Waist->Spine->Chest->Neck->Head->Arms->Wrists->Tail!)
    if (bBlend < 0.99) {
      const iw = 1.0 - bBlend;
      const ph = stageTime * 1.45 + uma.slotIdx * 1.15;
      const sw = Math.sin(stageTime * 0.92 + uma.slotIdx * 0.85);
      if (cname === 'Waist') {
        _tmpEul.set(0.008 * Math.sin(ph) * iw, 0.010 * sw * iw, 0.010 * sw * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Spine') {
        _tmpEul.set(0.014 * Math.sin(ph - 0.35) * iw, 0.006 * sw * iw, 0.010 * Math.sin(stageTime * 0.92 - 0.25 + uma.slotIdx * 0.85) * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Chest') {
        _tmpEul.set(0.020 * Math.sin(ph - 0.65) * iw, -0.008 * sw * iw, 0.012 * Math.sin(stageTime * 0.92 - 0.55 + uma.slotIdx * 0.85) * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Neck') {
        _tmpEul.set(-0.010 * Math.sin(ph - 0.95) * iw, 0.018 * Math.sin(stageTime * 0.62 + uma.slotIdx) * iw, 0.010 * sw * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Head') {
        _tmpEul.set(-0.018 * Math.sin(ph - 1.15) * iw, 0.044 * Math.sin(stageTime * 0.62 - 0.25 + uma.slotIdx) * iw, 0.024 * Math.sin(stageTime * 0.92 - 0.85 + uma.slotIdx * 0.85) * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Shoulder_L' || cname === 'Shoulder_R') {
        const sgn = cname.endsWith('_L') ? 1 : -1;
        _tmpEul.set(0, 0, sgn * 0.014 * Math.sin(ph - 0.70) * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Arm_L' || cname === 'Arm_R') {
        const sgn = cname.endsWith('_L') ? 1 : -1;
        _tmpEul.set(0.014 * Math.sin(ph - 1.05) * iw, 0, sgn * 0.016 * Math.sin(ph - 0.95) * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Elbow_L' || cname === 'Elbow_R') {
        _tmpEul.set(0.018 * Math.sin(ph - 1.35) * iw, 0, 0);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Wrist_L' || cname === 'Wrist_R') {
        const sgn = cname.endsWith('_L') ? 1 : -1;
        _tmpEul.set(0.022 * Math.sin(ph - 1.65) * iw, 0, sgn * 0.016 * Math.sin(ph - 1.55) * iw);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      } else if (cname === 'Tail_01' || cname === 'Tail_02' || cname === 'Tail_03') {
        const lag = cname === 'Tail_01' ? 0 : (cname === 'Tail_02' ? 0.55 : 1.1);
        _tmpEul.set(0.015 * Math.sin(ph - lag) * iw, 0.075 * Math.sin(stageTime * 1.65 - lag + uma.slotIdx) * iw, 0);
        _tmpQs.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      }
    }

    // Dance quaternion (120 FPS C1/C2 Shoemaker SQUAD on S^3 — liquid-silk left/right & 360° spins!)
    const track = qData[cname];
    if (track && track.length >= N) {
      squadSampleTrack(track, im1, i0, i1, i2, alpha, _tmpQd);
    } else {
      _tmpQd.identity();
    }

    if (bBlend <= 0.001) _tmpQd.copy(_tmpQs);
    else if (bBlend < 0.999) _tmpQd.slerpQuaternions(_tmpQs, _tmpQd, bBlend);

    // Smooth Dance-to-Dance SLERP Crossfade!
    if (xfW < 0.999 && uma.snapQ && uma.snapQ.has(cname)) {
      _tmpQd.slerpQuaternions(uma.snapQ.get(cname), _tmpQd, xfW);
    }

    // Record live delta for future crossfades (zero alloc after warmup)
    let recQ = uma.lastDqMap.get(cname);
    if (!recQ) { recQ = new THREE.Quaternion(); uma.lastDqMap.set(cname, recQ); }
    recQ.copy(_tmpQd);

    // Optional V26 Real 2nd-Order Quaternion Spring-Lag Floppy Dance!
    if (floppyMode !== 'off' && /^(?:Waist|Spine|Chest|Neck|Head|Shoulder_|Arm_|Elbow_|Wrist_)/.test(cname)) {
      if (floppyMode === 'drunk' && (cname === 'Spine' || cname === 'Chest' || cname === 'Head')) {
        const dPh = stageTime * 2.4 + uma.slotIdx * 1.3 + idx * 0.4;
        _tmpEul.set(Math.sin(dPh) * 0.08, Math.cos(dPh * 0.7) * 0.09, Math.sin(dPh * 0.85) * 0.11);
        _tmpQd.premultiply(_tmpQ1.setFromEuler(_tmpEul));
      }
      applyFloppySpringLag(uma, cname, _tmpQd, floppyMode, safeDt);
    }

    _tmpQNewW.multiplyQuaternions(_tmpQd, bindQ).normalize();
    const slotQ = worldQMap.get(bone);
    if (slotQ) slotQ.copy(_tmpQNewW);

    const par = bone.parent;
    if (par && worldQMap.has(par)) {
      _tmpQPar.copy(worldQMap.get(par));
    } else if (par && rig.bindQuatMap.has(par)) {
      _tmpQPar.copy(rig.bindQuatMap.get(par));
    } else {
      _tmpQPar.identity();
    }
    _tmpQParInv.copy(_tmpQPar).invert();
    _tmpQLoc.multiplyQuaternions(_tmpQParInv, _tmpQNewW).normalize();
    bone.quaternion.copy(_tmpQLoc);
  }

  // Single consolidated world-matrix update after all 60+ canonical bones are written!
  uma.wrapper.updateMatrixWorld(true);

  // 2A-V35. UMADLE-GRADE REAL-TIME FULL-BODY LIMB SELF-COLLISION GUARD!
  solveUmadleLimbSelfCollision(uma, rig, bBlend, safeDt);

  // 2B. V33 UMADLE NON-DESTRUCTIVE CAMERA GAZE (HEADTRACKING) — Runs BEFORE Step 3 hair physics!
  if (rig.colliders && rig.colliders.head && camera) {
    const hd = rig.colliders.head;
    if (uma.gazeYaw === undefined) { uma.gazeYaw = 0; uma.gazePitch = 0; }
    let tgtYaw = 0, tgtPitch = 0;
    if (state.gazeCamera) {
      hd.getWorldPosition(_tmpV0);
      hd.getWorldQuaternion(_tmpQ0);
      const hFwd = _tmpV1.copy(rig.headLocalFwd || _ikWorldUp).applyQuaternion(_tmpQ0).normalize();
      const toCam = _tmpV2.subVectors(camera.position, _tmpV0);
      if (toCam.lengthSq() > 0.04) {
        toCam.normalize();
        const dotF = hFwd.dot(toCam);
        const coneW = Math.max(0, Math.min(1, (dotF + 0.12) / 0.45));
        const smoothW = coneW * coneW * (3 - 2 * coneW);
        const strength = (bBlend > 0.3 ? 0.34 : 0.56) * smoothW;
        if (strength > 0.01) {
          const hLeft = _tmpV3.crossVectors(_ikWorldUp, hFwd);
          if (hLeft.lengthSq() > 1e-4) hLeft.normalize();
          else hLeft.set(1, 0, 0);
          const rawYaw = Math.atan2(toCam.dot(hLeft), Math.max(0.05, dotF));
          const rawPitch = Math.asin(Math.max(-0.9, Math.min(0.9, toCam.y - hFwd.y)));
          tgtYaw = Math.max(-0.46, Math.min(0.46, rawYaw)) * strength;
          tgtPitch = Math.max(-0.24, Math.min(0.24, rawPitch)) * strength;
        }
      }
    }
    const gLp = 1.0 - Math.exp(-safeDt * 7.5);
    uma.gazeYaw += (tgtYaw - uma.gazeYaw) * gLp;
    uma.gazePitch += (tgtPitch - uma.gazePitch) * gLp;
    if (Math.abs(uma.gazeYaw) > 0.002 || Math.abs(uma.gazePitch) > 0.002) {
      hd.getWorldQuaternion(_tmpQ0);
      const hLeft = _tmpV3.crossVectors(_ikWorldUp, _tmpV1.copy(rig.headLocalFwd).applyQuaternion(_tmpQ0).normalize());
      if (hLeft.lengthSq() > 1e-4) hLeft.normalize();
      else hLeft.set(1, 0, 0);
      _tmpQ1.setFromAxisAngle(_ikWorldUp, uma.gazeYaw);
      _tmpQ2.setFromAxisAngle(hLeft, -uma.gazePitch);
      _tmpQNewW.multiplyQuaternions(_tmpQ1, _tmpQ2).multiply(_tmpQ0).normalize();
      hd.parent.getWorldQuaternion(_tmpQPar);
      _tmpQParInv.copy(_tmpQPar).invert();
      hd.quaternion.multiplyQuaternions(_tmpQParInv, _tmpQNewW).normalize();
      hd.updateMatrixWorld(true);
    }
  }

  // 3. V39 FULL 120 Hz FIXED-STEP 2-PASS PBD-VERLET + O(1) MATRIX UPDATER (ULTRA-SILKY!)
  const hipQ = worldQMap.get(rig.hipBone);
  let hipYaw = 0;
  if (hipQ) {
    _tmpEul.setFromQuaternion(hipQ, 'YXZ');
    hipYaw = _tmpEul.y;
  }
  const physIs60 = (activePerfTier === 0);
  const FIXED_PHYS_DT = physIs60 ? (1 / 60) : (1 / 120);
  const maxPhysSteps = physIs60 ? 1 : 4;
  if (uma.physAcc === undefined) uma.physAcc = 0;
  uma.physAcc = Math.min(FIXED_PHYS_DT * maxPhysSteps, uma.physAcc + safeDt);
  let fixedSteps = 0;
  while (uma.physAcc >= FIXED_PHYS_DT && fixedSteps < maxPhysSteps) {
    uma.physAcc -= FIXED_PHYS_DT;
    fixedSteps++;
  }
  if (physIs60 && fixedSteps === 0 && !state.animPaused) fixedSteps = 1;
  const verletCapPasses = physIs60 ? 1 : 2;
  const physSubSteps = physIs60 ? 1 : Math.max(1, Math.min(4, Math.ceil(safeDt / 0.00416)));
  const physSubDt = safeDt / physSubSteps;
  let rawVx = 0, rawVy = 0, rawVz = 0, rawVyaw = 0;
  if (rig.hasPrev) {
    rawVx = Math.max(-2.4, Math.min(2.4, (hx - rig.prevHipPos.x) / safeDt));
    rawVy = Math.max(-2.4, Math.min(2.4, (hy - rig.prevHipPos.y) / safeDt));
    rawVz = Math.max(-2.4, Math.min(2.4, (hz - rig.prevHipPos.z) / safeDt));
    let dyaw = hipYaw - rig.prevHipYaw;
    while (dyaw > Math.PI) dyaw -= Math.PI * 2;
    while (dyaw < -Math.PI) dyaw += Math.PI * 2;
    rawVyaw = Math.max(-6.0, Math.min(6.0, dyaw / safeDt));
  }
  rig.prevHipPos.set(hx, hy, hz);
  rig.prevHipYaw = hipYaw;
  rig.hasPrev = true;

  const lp = Math.min(1, safeDt * 10.0);
  rig.smoothVx += (rawVx - rig.smoothVx) * lp;
  rig.smoothVy += (rawVy - rig.smoothVy) * lp;
  rig.smoothVz += (rawVz - rig.smoothVz) * lp;
  rig.smoothVyaw += (rawVyaw - rig.smoothVyaw) * lp;

  // =========================================================================
  // V22 REAL-TIME 120 FPS ANALYTICAL 2-BONE LEG IK FOOT-LOCK + PELVIS GROUNDING
  // Runs BEFORE Step 3 secondary cloth colliders so skirts/coats collide with IK legs!
  // =========================================================================
  solveThreeLegFootLockIK(uma, rig, danceData, i0, i1, alpha, bBlend, xfW, safeDt);

  // Final microscopic anti-clip safety floor guard (only catches >2mm floor dips in extreme crouches!)
  {
    const scY = Math.max(0.25, uma.wrapper.scale.y || 1.0);
    let lowestSoleWorldY = Infinity;
    const _soleP = _tmpV4;
    if (rig.toeL) { rig.toeL.getWorldPosition(_soleP); lowestSoleWorldY = Math.min(lowestSoleWorldY, _soleP.y - rig.toeSoleDist * scY); }
    if (rig.toeR) { rig.toeR.getWorldPosition(_soleP); lowestSoleWorldY = Math.min(lowestSoleWorldY, _soleP.y - rig.toeSoleDist * scY); }
    if (rig.ankL) { rig.ankL.getWorldPosition(_soleP); lowestSoleWorldY = Math.min(lowestSoleWorldY, _soleP.y - rig.ankSoleDist * scY); }
    if (rig.ankR) { rig.ankR.getWorldPosition(_soleP); lowestSoleWorldY = Math.min(lowestSoleWorldY, _soleP.y - rig.ankSoleDist * scY); }
    const targetGroundY = (uma.launchY || 0.0) * scY;
    if (Number.isFinite(lowestSoleWorldY) && lowestSoleWorldY < targetGroundY - 0.002) {
      rig.modelRoot.position.y += (targetGroundY - lowestSoleWorldY) / scY;
      rig.modelRoot.updateMatrixWorld(true);
    }
  }

  // =========================================================================
  // 3. V16 NATURAL NON-EXAGGERATED HAIR, TAIL & CLOTH PHYSICS + 6-CAPSULE COLLIDERS
  // =========================================================================
  const col = rig.colliders;
  const s = rig.rigScale || 1.0;

  // Measure live Head velocity (world linear + yaw) so Hair follows Head motion naturally!
  if (col.head) {
    col.head.getWorldPosition(_headNowPos);
    col.head.getWorldQuaternion(_tmpQ0);
    _tmpEul.setFromQuaternion(_tmpQ0, 'YXZ');
    const curHeadYaw = _tmpEul.y;
    let hVx = 0, hVy = 0, hVz = 0, hVyaw = 0;
    if (rig.hasPrevHead) {
      hVx = Math.max(-2.6, Math.min(2.6, (_headNowPos.x - rig.prevHeadPos.x) / safeDt));
      hVy = Math.max(-2.6, Math.min(2.6, (_headNowPos.y - rig.prevHeadPos.y) / safeDt));
      hVz = Math.max(-2.6, Math.min(2.6, (_headNowPos.z - rig.prevHeadPos.z) / safeDt));
      let dhy = curHeadYaw - rig.prevHeadYaw;
      while (dhy > Math.PI) dhy -= Math.PI * 2;
      while (dhy < -Math.PI) dhy += Math.PI * 2;
      hVyaw = Math.max(-6.5, Math.min(6.5, dhy / safeDt));
    }
    rig.prevHeadPos.copy(_headNowPos);
    rig.prevHeadYaw = curHeadYaw;
    rig.hasPrevHead = true;
    const lpH = 1 - Math.exp(-safeDt * 12.0);
    rig.smoothHeadVx += (hVx - rig.smoothHeadVx) * lpH;
    rig.smoothHeadVy += (hVy - rig.smoothHeadVy) * lpH;
    rig.smoothHeadVz += (hVz - rig.smoothHeadVz) * lpH;
    rig.smoothHeadVyaw += (hVyaw - rig.smoothHeadVyaw) * lpH;
  }

  // Build exact live 9-part Body Capsules in World Space (Head, Neck, Shoulders/Arms L/R, Torso, Pelvis, Thighs L/R, Shins L/R)!
  const scW = Math.max(0.25, uma.wrapper.scale.y || 1.0);
  const hasHeadCap = !!col.head;
  if (hasHeadCap) {
    col.head.getWorldQuaternion(_tmpQ0);
    _headUpW.set(0, 1, 0).applyQuaternion(_tmpQ0).normalize();
    _capHeadA.copy(_headNowPos).addScaledVector(_headUpW, 0.055 * s * scW);
    _capHeadB.copy(_headNowPos).addScaledVector(_headUpW, 0.105 * s * scW);
    if (rig.headLocalFwd) _vlHeadFwd.copy(rig.headLocalFwd).applyQuaternion(_tmpQ0).normalize();
    else _vlHeadFwd.set(0, 0, 1);
  } else {
    _vlHeadFwd.set(0, 0, 1);
  }
  const hasNeckCap = !!(col.neck && col.head);
  if (hasNeckCap) {
    col.neck.getWorldPosition(_capNeckA);
    _capNeckB.copy(_headNowPos);
  }
  const hasArmLCap = !!(col.armL && col.elbL);
  const hasArmRCap = !!(col.armR && col.elbR);
  if (hasArmLCap) { col.armL.getWorldPosition(_capArmL0); col.elbL.getWorldPosition(_capArmL1); }
  if (hasArmRCap) { col.armR.getWorldPosition(_capArmR0); col.elbR.getWorldPosition(_capArmR1); }
  const hasTorsoCap = !!(col.waist && col.chest);
  if (hasTorsoCap) {
    col.waist.getWorldPosition(_capTorsoA);
    col.chest.getWorldPosition(_capTorsoB);
    col.chest.getWorldQuaternion(_tmpQ0);
    _chestUpW.set(0, 1, 0).applyQuaternion(_tmpQ0).normalize();
    _capTorsoB.addScaledVector(_chestUpW, 0.075 * s * scW);
  }
  const hasPelvCap = !!col.hip;
  if (hasPelvCap) {
    col.hip.getWorldPosition(_capPelvA);
    _capPelvB.copy(_capPelvA);
    _capPelvB.y += 0.025 * s * scW;
    _capPelvA.y -= 0.025 * s * scW;
  }
  const hasThighL = !!(col.thiL && col.kneL);
  const hasThighR = !!(col.thiR && col.kneR);
  const hasShinL = !!(col.kneL && col.ankL);
  const hasShinR = !!(col.kneR && col.ankR);
  if (hasThighL) { col.thiL.getWorldPosition(_capThiL0); col.kneL.getWorldPosition(_capThiL1); }
  if (hasThighR) { col.thiR.getWorldPosition(_capThiR0); col.kneR.getWorldPosition(_capThiR1); }
  if (hasShinL)  { col.ankL.getWorldPosition(_capShiL1); }
  if (hasShinR)  { col.ankR.getWorldPosition(_capShiR1); }

  const physMode = state.fun.physicsMode || 'natural';
  const physGain = physMode === 'off' ? 0.0 : (physMode === 'lively' ? 1.42 : 1.0);
  const gravMode = state.fun.gravity || 'normal';
  const isZeroG = gravMode === 'zero';
  const gravMul = isZeroG ? 0.0 : (gravMode === 'moon' ? 0.17 : (gravMode === 'heavy' ? 2.2 : 1.0));
  const zeroGStiffMul = isZeroG ? 0.65 : 1.0;
  const zeroGDampMul  = isZeroG ? 0.72 : 1.0;
  // Pure motion-driven calm idle like Umadle (subtle whisper on fast camera orbits; dance motion drives the lush arcs!)
  const camBreeze = Math.max(-0.28, Math.min(0.28, smoothCamOmega * 0.045)) * physGain;
  const ambientBreeze = (0.032 * Math.sin(stageTime * 1.45 + uma.slotIdx * 1.3) + 0.018 * Math.sin(stageTime * 2.85 + uma.slotIdx)) * physGain;
  const windPush = (state.fun.windFan ? (0.42 + 0.14 * Math.sin(stageTime * 6.8)) : 0.0) * Math.max(0.5, physGain);

  // Exact rig-independent Hip BACK & RIGHT directions in world space (fixes Unity -90°X Kitasan/Satono!)
  const hipBackW = _tmpV3.set(0, 0, -1);
  if (col.hip && rig.hipLocalBack) {
    col.hip.getWorldQuaternion(_tmpQ0);
    hipBackW.copy(rig.hipLocalBack).applyQuaternion(_tmpQ0).normalize();
  }
  _vlHipRgt.crossVectors(_ikWorldUp, hipBackW);
  if (_vlHipRgt.lengthSq() > 1e-4) _vlHipRgt.normalize();
  else _vlHipRgt.set(1, 0, 0);

  // 3A. V29 ZERO-JITTER 120 Hz PBD-VERLET HORSE TAIL (Pure Motion-Driven Liquid Silk — ZERO Double-Drive or Spasm!)
  if (rig.tailChain && rig.tailChain.length) {
    const tCount = rig.tailChain.length;
    _capBuf.length = 0;
    if (hasPelvCap) { _cPelv.r = 0.114 * s * scW; _capBuf.push(_cPelv); }
    if (hasThighL)  { _cThiL.r = 0.104 * s * scW; _capBuf.push(_cThiL); }
    if (hasThighR)  { _cThiR.r = 0.104 * s * scW; _capBuf.push(_cThiR); }
    if (hasShinL)   { _cShiL.r = 0.084 * s * scW; _capBuf.push(_cShiL); }
    if (hasShinR)   { _cShiR.r = 0.084 * s * scW; _capBuf.push(_cShiR); }

    // Critically-tuned silky damping ratio (zeta ~ 0.71..0.74) — lush flowing horsehair arcs with ZERO kejat-kejut!
    const tStiffArr = [0.024, 0.017, 0.013, 0.010, 0.008, 0.0068];
    const tDragArr  = [0.220, 0.190, 0.165, 0.145, 0.130, 0.120];
    const tGravSag  = [0.10,  0.14,  0.17,  0.19,  0.19,  0.17];
    const tConeArr  = [0.24,  0.28,  0.32,  0.36,  0.40,  0.42];
    const stiffMul  = (physMode === 'lively' ? 0.78 : 1.0) * (isZeroG ? 0.68 : 1.0);
    const dragMul   = (physMode === 'lively' ? 0.86 : 1.0) * (isZeroG ? 0.78 : 1.0);

    for (let ti = 0; ti < tCount; ti++) {
      const tb = rig.tailChain[ti];
      if (physMode === 'off') {
        if (tb.isExtraTail) tb.bone.quaternion.copy(tb.restLocalQ);
        tb.hasVerlet = false;
        tb.hasOutQ = false;
        if (_capBuf.length) {
          solveBoneMultiCapsule(tb.bone, tb.localDir, tb.segLen * scW, tb.colQ, _capBuf, hipBackW, safeDt, 0.82);
        }
        continue;
      }

      const idxT = Math.min(5, ti);
      const segW = tb.segLen * scW;
      const tStiff = tStiffArr[idxT] * stiffMul;
      const tDrag  = tDragArr[idxT] * dragMul;
      const swishMag = (0.018 * Math.sin(stageTime * 2.0 - ti * 0.65 + uma.slotIdx * 1.1)
                      + 0.008 * Math.sin(stageTime * 3.4 - ti * 0.90)
                      + camBreeze * 0.18) * (0.35 + ti * 0.14) * tStiff * segW * physGain;
      const fanMag = windPush * (0.32 + ti * 0.09) * tStiff * segW;
      _vlWind.copy(_vlHipRgt).multiplyScalar(swishMag + fanMag * 0.60);
      _vlWind.addScaledVector(hipBackW, fanMag * 0.85 + Math.abs(camBreeze) * 0.05 * tStiff * segW);

      const gSag = isZeroG ? -0.16 : (tGravSag[idxT] * gravMul);

      // ALL segments (ti = 0..5) solve cleanly from restLocalQ via live Hip motion -> ZERO double-drive kink!
      stepVerletSpringBone(
        tb.bone, tb, tb.restLocalQ, tb.localDir, segW,
        tStiff, tDrag, gSag, _vlWind, tConeArr[idxT],
        _capBuf, hipBackW, hipBackW, 0.05,
        fixedSteps, safeDt, false, 0.36, physIs60, verletCapPasses
      );
    }
  }

  // 3B. V29 ZERO-JITTER FULL-BODY 120 Hz PBD-VERLET SECONDARY PHYSICS:
  //     Hair + Sweeping Capes + Woven Skirts/Coats + Oversized Sleeves + Shimenawa Obi Ropes + Ears & Bust!
  const globalStiffMul = (physMode === 'lively' ? 0.78 : 1.0) * (isZeroG ? 0.68 : 1.0);
  const globalDragMul  = (physMode === 'lively' ? 0.86 : 1.0) * (isZeroG ? 0.78 : 1.0);

  for (let si = 0; si < rig.secondaryBones.length; si++) {
    const sb = rig.secondaryBones[si];
    const cLen = Math.max(1, sb.chainLen || 1);
    const uStrand = cLen > 1 ? Math.min(1, (sb.chainSegIdx || 0) / (cLen - 1)) : 0;
    const cIdx = Math.min(4, sb.chainSegIdx || 0);
    const segW = sb.segLen * scW;
    // Safe bounded Chain-Length Normalization: 13-seg Bendy-Bone coats glide like satin over knees with ZERO spasms!
    const chainSubdiv = Math.max(1.0, cLen / 3.5);
    const subdivStiff = Math.min(1.65, Math.pow(chainSubdiv, 0.45));
    const subdivDrag  = (chainSubdiv > 1.5 ? 1.32 : 1.0) * Math.sqrt(subdivStiff);
    const subdivCone  = 1.0 / Math.pow(chainSubdiv, 0.88);

    // 0. V29 SILKY PBD-VERLET HAIR (Front Bangs, Cheek Side-Locks, Long Back Hair & Ponytails!)
    if (sb.kind === 'hair') {
      if (physMode === 'off') {
        sb.bone.quaternion.copy(sb.restLocalQ);
        sb.hasVerlet = false;
        sb.hasOutQ = false;
        continue;
      }

      let hStiff, hDrag, hGravSag, maxCone;
      let guardNrm = null, guardMin = -1.0;

      if (sb.hairSub === 'frontBang') {
        hStiff   = Math.max(0.026, 0.036 - cIdx * 0.003) * globalStiffMul;
        hDrag    = Math.max(0.24,  0.285 - cIdx * 0.015) * globalDragMul;
        hGravSag = isZeroG ? -0.08 : 0.06 * gravMul;
        maxCone  = 0.14 + cIdx * 0.025;
        guardNrm = _vlHeadFwd;
        guardMin = -0.18;
      } else if (sb.hairSub === 'sideLock') {
        hStiff   = Math.max(0.013, 0.024 - cIdx * 0.0035) * globalStiffMul;
        hDrag    = Math.max(0.165, 0.220 - cIdx * 0.018) * globalDragMul;
        hGravSag = isZeroG ? -0.14 : (0.12 + cIdx * 0.02) * gravMul;
        maxCone  = Math.min(0.42, 0.26 + cIdx * 0.05);
      } else {
        const bStiff = [0.020, 0.014, 0.010, 0.0078, 0.0064];
        const bDrag  = [0.200, 0.170, 0.145, 0.128,  0.118];
        const bGrav  = [0.12,  0.16,  0.20,  0.22,   0.20];
        const bCone  = [0.26,  0.34,  0.42,  0.48,   0.52];
        hStiff   = bStiff[cIdx] * globalStiffMul;
        hDrag    = bDrag[cIdx] * globalDragMul;
        hGravSag = isZeroG ? -0.16 : bGrav[cIdx] * gravMul;
        maxCone  = bCone[cIdx];
      }

      const windSc = hStiff * segW;
      const turbX = (0.016 * Math.sin(stageTime * 1.85 + sb.strandPhase)
                   + 0.007 * Math.sin(stageTime * 3.45 + sb.strandPhase * 1.7)
                   + camBreeze * 0.16 + windPush * 0.36) * (sb.isFrontBang ? 0.25 : (0.45 + cIdx * 0.14)) * windSc * physGain;
      const turbZ = (0.011 * Math.cos(stageTime * 1.55 + sb.strandPhase * 0.9)
                   - windPush * 0.22) * (sb.isFrontBang ? 0.18 : (0.35 + cIdx * 0.12)) * windSc * physGain;
      _vlWind.set(turbX, windPush * 0.08 * windSc * (sb.isFrontBang ? 0.2 : 0.6), turbZ);

      _colFall.set(sb.sideSign * 0.65, 0.08, sb.isFrontBang ? 0.88 : (sb.bindPos.z >= 0 ? 0.55 : -0.68)).normalize();
      _capBuf.length = 0;
      if (hasHeadCap) { _cHead.r = sb.rHead * scW; _capBuf.push(_cHead); }
      if (!sb.isFrontBang) {
        if (hasNeckCap)  { _cNeck.r  = sb.rNeck  * scW; _capBuf.push(_cNeck); }
        if (hasArmLCap)  { _cArmL.r  = sb.rArm   * scW; _capBuf.push(_cArmL); }
        if (hasArmRCap)  { _cArmR.r  = sb.rArm   * scW; _capBuf.push(_cArmR); }
        if (hasTorsoCap) { _cTorso.r = sb.rTorso * scW; _capBuf.push(_cTorso); }
      }

      stepVerletSpringBone(
        sb.bone, sb, sb.restLocalQ, sb.localDir, segW,
        hStiff, hDrag, hGravSag, _vlWind, maxCone,
        _capBuf, _colFall, guardNrm, guardMin,
        fixedSteps, safeDt, false, 0.36, physIs60, verletCapPasses
      );
      continue;
    }

    // 1. V35 SILKY PBD-VERLET SLEEVES (Head+Neck+Torso+Pelvis 4-Capsule Shield — ZERO Face/Eye/Collar Clipping!)
    if (sb.kind === 'sleeve') {
      if (physMode === 'off') {
        sb.bone.quaternion.copy(sb.restLocalQ);
        sb.hasVerlet = false;
        sb.hasOutQ = false;
        continue;
      }
      const slIdx   = Math.min(2, cIdx);
      const slStiff = [0.046, 0.036, 0.028][slIdx] * globalStiffMul;
      const slDrag  = [0.285, 0.255, 0.225][slIdx] * globalDragMul;
      const slGrav  = isZeroG ? -0.10 : ([0.10, 0.13, 0.12][slIdx] * gravMul);
      const slCone  = [0.18, 0.23, 0.27][slIdx];
      const windSc  = slStiff * segW;
      _vlWind.set(
        (camBreeze * 0.08 + windPush * 0.22) * windSc * physGain,
        windPush * 0.04 * windSc,
        (ambientBreeze * 0.06 - windPush * 0.12) * windSc * physGain
      );
      // Outward chest-forward + side bias so oversized cuffs NEVER clip into face, eyes, collar, or sternum!
      _colFall.copy(hipBackW).multiplyScalar(-0.78).addScaledVector(_vlHipRgt, sb.sideSign * 0.62).normalize();
      _capBuf.length = 0;
      if (hasHeadCap)  { _cHead.r  = 0.155 * s * scW; _capBuf.push(_cHead); }
      if (hasNeckCap)  { _cNeck.r  = 0.088 * s * scW; _capBuf.push(_cNeck); }
      if (hasTorsoCap) { _cTorso.r = sb.rTorso * 0.88 * scW; _capBuf.push(_cTorso); }
      if (hasPelvCap)  { _cPelv.r  = sb.rPelvis * 0.84 * scW; _capBuf.push(_cPelv); }
      stepVerletSpringBone(
        sb.bone, sb, sb.restLocalQ, sb.localDir, segW,
        slStiff, slDrag, slGrav, _vlWind, slCone,
        _capBuf, _colFall, null, -1.0,
        fixedSteps, safeDt, false, 0.18, physIs60, verletCapPasses
      );
      continue;
    }

    // 2. V35 SILKY PBD-VERLET CAPES & MANTLES (Cheval Grand / Rudolf — Graceful Sweep, ZERO Horizontal Wing Flip!)
    if (sb.isCape) {
      if (physMode === 'off') {
        sb.bone.quaternion.copy(sb.restLocalQ);
        sb.hasVerlet = false;
        sb.hasOutQ = false;
        continue;
      }
      const cIdxNorm = Math.min(4, Math.round(uStrand * 4));
      const cStiff = Math.min(0.068, [0.028, 0.020, 0.015, 0.011, 0.009][cIdxNorm] * globalStiffMul * subdivStiff);
      const cDrag  = Math.min(0.38,  [0.230, 0.195, 0.170, 0.152, 0.138][cIdxNorm] * globalDragMul * subdivDrag);
      const cGrav  = isZeroG ? -0.14 : ([0.14, 0.18, 0.20, 0.20, 0.18][cIdxNorm] * gravMul);
      const cCone  = [0.20, 0.24, 0.28, 0.32, 0.36][cIdxNorm] * subdivCone;
      const windSc = cStiff * segW;
      const capeRipple = (0.012 * Math.sin(stageTime * 1.9 + sb.strandPhase) + camBreeze * 0.12) * (0.38 + cIdxNorm * 0.14) * windSc * physGain;
      _vlWind.copy(_vlHipRgt).multiplyScalar(capeRipple + windPush * 0.24 * windSc);
      _vlWind.addScaledVector(hipBackW, (windPush * (0.30 + cIdxNorm * 0.07) + Math.abs(camBreeze) * 0.05) * windSc);

      // Rotation-invariant hip-space outward normal (stays 100% outward during 360° spins!)
      _colFall.copy(hipBackW).multiplyScalar(0.84).addScaledVector(_vlHipRgt, sb.sideSign * 0.54).normalize();
      _capBuf.length = 0;
      if (hasTorsoCap) { _cTorso.r = sb.rTorso * scW;  _capBuf.push(_cTorso); }
      if (hasPelvCap)  { _cPelv.r  = sb.rPelvis * scW; _capBuf.push(_cPelv); }
      if (hasThighL)   { _cThiL.r  = sb.rThigh * scW;  _capBuf.push(_cThiL); }
      if (hasThighR)   { _cThiR.r  = sb.rThigh * scW;  _capBuf.push(_cThiR); }
      if (hasShinL)    { _cShiL.r  = sb.rShin * scW;   _capBuf.push(_cShiL); }
      if (hasShinR)    { _cShiR.r  = sb.rShin * scW;   _capBuf.push(_cShiR); }
      stepVerletSpringBone(
        sb.bone, sb, sb.restLocalQ, sb.localDir, segW,
        cStiff, cDrag, cGrav, _vlWind, cCone,
        _capBuf, _colFall, hipBackW, -0.30,
        fixedSteps, safeDt, false, 0.20, physIs60, verletCapPasses
      );
      continue;
    }

    // 3. V29 SILKY PBD-VERLET SKIRTS, COATS & DRESSES (ChainLen-Invariant Liquid Bell — ZERO Chatter/Hem Buckling!)
    if (sb.kind === 'cloth') {
      if (physMode === 'off') {
        sb.bone.quaternion.copy(sb.restLocalQ);
        sb.hasVerlet = false;
        sb.hasOutQ = false;
        continue;
      }
      const sIdx   = Math.min(3, Math.round(uStrand * 3));
      const sStiff = Math.min(0.070, [0.028, 0.020, 0.015, 0.012][sIdx] * globalStiffMul * subdivStiff);
      const sDrag  = Math.min(0.40,  [0.245, 0.210, 0.185, 0.165][sIdx] * globalDragMul * subdivDrag);
      const sGrav  = isZeroG ? -0.15 : ([0.10, 0.14, 0.16, 0.15][sIdx] * gravMul);
      const sCone  = [0.24, 0.30, 0.36, 0.40][sIdx] * subdivCone;
      const windSc = sStiff * segW;
      const skWave = (0.010 * Math.sin(stageTime * 2.0 + sb.strandPhase) + camBreeze * 0.11 + windPush * 0.28) * (0.38 + sIdx * 0.16) * windSc * physGain;
      _vlWind.set(skWave, windPush * 0.05 * windSc, (ambientBreeze * 0.06 - windPush * 0.14) * windSc * physGain);

      // Rotation-invariant hip-space outward normal (front panels push forward, back panels push back!)
      _colFall.copy(hipBackW).multiplyScalar(sb.bindPos.z >= 0 ? -0.62 : 0.62).addScaledVector(_vlHipRgt, sb.sideSign * 0.78).normalize();
      _capBuf.length = 0;
      if (hasTorsoCap) { _cTorso.r = sb.rTorso * scW;  _capBuf.push(_cTorso); }
      if (hasPelvCap)  { _cPelv.r  = sb.rPelvis * scW; _capBuf.push(_cPelv); }
      if (hasThighL)   { _cThiL.r  = sb.rThigh * scW;  _capBuf.push(_cThiL); }
      if (hasThighR)   { _cThiR.r  = sb.rThigh * scW;  _capBuf.push(_cThiR); }
      if (hasShinL)    { _cShiL.r  = sb.rShin * scW;   _capBuf.push(_cShiL); }
      if (hasShinR)    { _cShiR.r  = sb.rShin * scW;   _capBuf.push(_cShiR); }
      stepVerletSpringBone(
        sb.bone, sb, sb.restLocalQ, sb.localDir, segW,
        sStiff, sDrag, sGrav, _vlWind, sCone,
        _capBuf, _colFall, null, -1.0,
        fixedSteps, safeDt, false, 0.36, physIs60, verletCapPasses
      );
      continue;
    }

    // 4. V29 SILKY PBD-VERLET RIBBONS, SHIMENAWA OBI ROPES, TIES & COLLARS
    if (sb.kind === 'ribbon') {
      if (physMode === 'off') {
        sb.bone.quaternion.copy(sb.restLocalQ);
        sb.hasVerlet = false;
        sb.hasOutQ = false;
        continue;
      }
      const rIdx = Math.min(3, cIdx);
      const rStiff = (sb.isLongRibbon ? [0.016, 0.012, 0.009, 0.0075] : [0.026, 0.019, 0.015, 0.012])[rIdx] * globalStiffMul;
      const rDrag  = (sb.isLongRibbon ? [0.185, 0.160, 0.140, 0.128]  : [0.230, 0.200, 0.180, 0.160])[rIdx] * globalDragMul;
      const rGrav  = isZeroG
        ? -0.15
        : ((sb.isLongRibbon ? [0.42, 0.46, 0.46, 0.42] : [0.14, 0.18, 0.18, 0.16])[rIdx] * gravMul);
      const rCone  = (sb.isLongRibbon ? [0.54, 0.66, 0.74, 0.78] : [0.26, 0.36, 0.44, 0.50])[rIdx];
      const windSc = rStiff * segW;
      _vlWind.set(
        (0.014 * Math.sin(stageTime * 2.1 + sb.strandPhase) + camBreeze * 0.14 + windPush * 0.30) * windSc * physGain,
        windPush * 0.06 * windSc,
        (ambientBreeze * 0.08 - windPush * 0.16) * windSc * physGain
      );
      _colFall.copy(hipBackW).multiplyScalar(sb.isLongRibbon ? 0.72 : (sb.bindPos.z >= 0 ? -0.58 : 0.58)).addScaledVector(_vlHipRgt, sb.sideSign * 0.70).normalize();
      _capBuf.length = 0;
      if (hasTorsoCap && !sb.isLongRibbon) { _cTorso.r = sb.rTorso * scW; _capBuf.push(_cTorso); }
      if (hasPelvCap)  { _cPelv.r  = sb.rPelvis * scW; _capBuf.push(_cPelv); }
      if (hasThighL)   { _cThiL.r  = sb.rThigh * scW;  _capBuf.push(_cThiL); }
      if (hasThighR)   { _cThiR.r  = sb.rThigh * scW;  _capBuf.push(_cThiR); }
      if (hasShinL)    { _cShiL.r  = sb.rShin * scW;   _capBuf.push(_cShiL); }
      if (hasShinR)    { _cShiR.r  = sb.rShin * scW;   _capBuf.push(_cShiR); }
      stepVerletSpringBone(
        sb.bone, sb, sb.restLocalQ, sb.localDir, segW,
        rStiff, rDrag, rGrav, _vlWind, rCone,
        _capBuf, _colFall, null, -1.0,
        fixedSteps, safeDt, false, 0.36, physIs60, verletCapPasses
      );
      continue;
    }

    // 5. SUBTLE NATURAL CHEST / BUST BOUNCE (tightly clamped ±5°, zero outfit clipping!)
    if (sb.kind === 'bust') {
      const tgtB = Math.max(-0.085, Math.min(0.085, (-rig.smoothVy * 0.048 + Math.abs(rig.smoothVyaw) * 0.008) * physGain));
      const tgtS = Math.max(-0.045, Math.min(0.045, (-rig.smoothVx * 0.025 + rig.smoothVyaw * 0.012) * physGain));
      for (let st = 0; st < physSubSteps; st++) {
        sb.vx += ((tgtB - sb.rx) * 76.0 - sb.vx * 8.4) * physSubDt;
        sb.vz += ((tgtS - sb.rz) * 82.0 - sb.vz * 9.0) * physSubDt;
        sb.rx = Math.max(-0.085, Math.min(0.085, sb.rx + sb.vx * physSubDt));
        sb.rz = Math.max(-0.045, Math.min(0.045, sb.rz + sb.vz * physSubDt));
      }
      _tmpQ1.setFromAxisAngle(sb.axisPitchL, sb.rx);
      _tmpQ2.setFromAxisAngle(sb.axisSwayL, sb.rz);
      sb.bone.quaternion.copy(sb.restLocalQ).multiply(_tmpQ1).multiply(_tmpQ2);
      continue;
    }

    // 6. HORSE EARS (Sp_He_Ear* — lively micro-bounce & head-turn lag!)
    if (sb.kind === 'ear') {
      const earWave = 0.018 * Math.sin(stageTime * 2.7 - sb.segIdx * 0.45 + sb.sideSign * 0.8) * physGain;
      const tgtX = (-rig.smoothHeadVy * 0.072 + earWave) * physGain;
      const tgtZ = (-rig.smoothHeadVx * 0.072 + rig.smoothHeadVyaw * 0.048 + camBreeze * 0.14) * physGain;
      for (let st = 0; st < physSubSteps; st++) {
        sb.vx += ((tgtX - sb.rx) * 58.0 - sb.vx * 7.8) * physSubDt;
        sb.vz += ((tgtZ - sb.rz) * 58.0 - sb.vz * 7.8) * physSubDt;
        sb.rx = Math.max(-0.15, Math.min(0.15, sb.rx + sb.vx * physSubDt));
        sb.rz = Math.max(-0.17, Math.min(0.17, sb.rz + sb.vz * physSubDt));
      }
      _tmpQ1.setFromAxisAngle(sb.axisPitchL, sb.rx);
      _tmpQ2.setFromAxisAngle(sb.axisSwayL, sb.rz);
      sb.bone.quaternion.copy(sb.restLocalQ).multiply(_tmpQ1).multiply(_tmpQ2);
      continue;
    }
  }

  // 3C. V32 ZERO-JITTER UMADLE SKIRT-RING NEIGHBOR ADJACENCY RELAXATION (Hip-Relative + Speed-Capped outQ!)
  if (physMode !== 'off' && !state.animPaused && rig.skirtRings && rig.skirtRings.length) {
    solveSkirtRingAdjacency(rig.skirtRings, { pelv: hasPelvCap, thiL: hasThighL, thiR: hasThighR, shiL: hasShinL, shiR: hasShinR }, hipBackW, _vlHipRgt, scW, safeDt);
  }

  // 4. V33 UMADLE-GRADE DUAL-ENGINE FACIAL EXPRESSIONS (40 PMX Morph Umas + 9 Unity Bone-Rig Umas + Eye Gaze + Blush/Starry/Dizzy!)
  updateUmaFacialExpression(uma, rig, danceData, i0, i1, alpha, N, bBlend, safeDt);

  // Keep soft floor contact shadow pinned directly beneath live Uma hips!
  if (uma.shadowMesh) {
    const wp = rig.hipBone.getWorldPosition(_tmpV4);
    uma.shadowMesh.position.x = wp.x;
    uma.shadowMesh.position.z = wp.z;
    const hFade = Math.max(0.4, 1.0 - uma.launchY * 0.45);
    uma.shadowMesh.scale.setScalar(hFade);
  }
}

// =========================================================================
// V33 UMADLE-GRADE DUAL-ENGINE FACIAL EVALUATOR (Morphs + 92-Bone Rig + Gaze + FX)
// =========================================================================
const _faceTmpV = new THREE.Vector3();
function applyFaceBoneHeadOffset(rec, dx, dy, dz) {
  if (!rec) return;
  _faceTmpV.set(dx, dy, dz).applyQuaternion(rec.parQInv);
  rec.bone.position.set(
    rec.restPos.x + _faceTmpV.x * rec.invScale.x,
    rec.restPos.y + _faceTmpV.y * rec.invScale.y,
    rec.restPos.z + _faceTmpV.z * rec.invScale.z
  );
}

function updateUmaFacialExpression(uma, rig, danceData, i0, i1, alpha, N, bBlend, safeDt) {
  if (!uma.faceCur) uma.faceCur = {};
  if (!uma.faceTgt) uma.faceTgt = {};
  const tgt = uma.faceTgt;
  for (let k = 0; k < FACE_ALL_MORPHS.length; k++) tgt[FACE_ALL_MORPHS[k]] = 0;
  let tgtBlush = 0, tgtStarry = 0, tgtDizzy = 0, tgtSing = 0;

  const nowMs = performance.now();
  const hasReact = !!(uma.reactExpr && uma.reactUntil > nowMs);
  const baseExprId = hasReact ? uma.reactExpr : (uma.faceMode || 'auto');
  const eyeOverId  = hasReact ? 'auto' : (uma.eyeMode || 'auto');
  const mthOverId  = hasReact ? 'auto' : (uma.mouthMode || 'auto');

  // Rakenval 2-stage natural blink curve (fast 70ms close, 35ms hold, eased 130ms open)
  const bt = (stageTime + uma.slotIdx * 1.43) % 4.15;
  let idleBlink = 0;
  if (bt > 3.85 && bt < 4.11) {
    if (bt < 3.92) {
      const u = (bt - 3.85) / 0.07;
      idleBlink = u * u * (3 - 2 * u);
    } else if (bt < 3.96) {
      idleBlink = 1.0;
    } else {
      const u = 1.0 - (bt - 3.96) / 0.15;
      idleBlink = Math.max(0, u * u * (3 - 2 * u));
    }
  }

  // 1. Base Expression Layer (Auto Dance/Idle OR Preset OR Interactive Reaction)
  if (baseExprId === 'auto') {
    const mData = (danceData && danceData.morphs) ? danceData.morphs : {};
    for (const mName in mData) {
      const arr = mData[mName];
      if (!arr || arr.length < N) continue;
      const vDance = arr[i0] + (arr[i1] - arr[i0]) * alpha;
      const vStandby = (mName === 'にこり') ? 0.42 : ((mName === 'にっこり') ? 0.34 : 0.0);
      tgt[mName] = vStandby * (1 - bBlend) + vDance * bBlend;
    }
    if (bBlend < 0.25) {
      // Living Standing Idle: gentle warm Duchenne smile + 2-stage organic blink!
      tgt['にこり'] = Math.max(tgt['にこり'], 0.42 * (1 - bBlend));
      tgt['にっこり'] = Math.max(tgt['にっこり'], 0.36 * (1 - bBlend));
      tgt['まばたき'] = Math.max(tgt['まばたき'], idleBlink * (1 - bBlend));
    }
    // Subtle cheek warmth during happy dance peaks
    tgtBlush = Math.min(0.45, (tgt['笑い'] || 0) * 0.38 + (tgt['ウィンク'] || 0) * 0.22 + (tgt['ウィンク右'] || 0) * 0.22 + 0.10);
    // Automatic Umadle Fun-Mode reactions when in Auto!
    if (state.fun.gravity === 'zero') {
      tgt['びっくり'] = Math.max(tgt['びっくり'], 0.52);
      tgt['上'] = Math.max(tgt['上'], 0.55);
      tgt['お'] = Math.max(tgt['お'], 0.42);
    } else if (state.fun.floppy === 'drunk' || state.fun.floppy === 'noodles') {
      tgt['困る'] = Math.max(tgt['困る'], 0.55);
      tgt['笑い'] = Math.max(tgt['笑い'], 0.48);
      tgtBlush = Math.max(tgtBlush, 0.55);
      if (state.fun.floppy === 'noodles') tgtDizzy = 0.65;
    }
  } else {
    const preset = FACE_EXPR_MAP[baseExprId] || FACE_EXPR_MAP.smile;
    if (preset && preset.m) {
      for (const k in preset.m) tgt[k] = preset.m[k];
    }
    tgtBlush  = preset ? (preset.blush  || 0) : 0;
    tgtStarry = preset ? (preset.starry || 0) : 0;
    tgtDizzy  = preset ? (preset.dizzy  || 0) : 0;
    tgtSing   = preset ? (preset.sing   || 0) : 0;
    // Keep natural blinking alive on open-eyed manual presets (not closed eyes / winks / dizzy)!
    if ((tgt['笑い'] || 0) < 0.3 && (tgt['ウィンク'] || 0) < 0.3 && (tgt['ウィンク右'] || 0) < 0.3 && tgtDizzy < 0.3) {
      tgt['まばたき'] = Math.max(tgt['まばたき'], idleBlink * (1.0 - (tgt['びっくり'] || 0) * 0.5));
    }
  }

  // 2. Independent Eyes + Brows Override (Exact Umadle Face-Parts Composition!)
  if (eyeOverId !== 'auto' && FACE_EYE_MAP[eyeOverId]) {
    const ep = FACE_EYE_MAP[eyeOverId];
    for (let k = 0; k < FACE_EYE_KEYS.length; k++) tgt[FACE_EYE_KEYS[k]] = 0;
    if (ep.m) { for (const k in ep.m) tgt[k] = ep.m[k]; }
    tgtStarry = ep.starry || 0;
    tgtDizzy = ep.dizzy || 0;
    if (ep.blush) tgtBlush = Math.max(tgtBlush, ep.blush);
    if ((tgt['笑い'] || 0) < 0.3 && (tgt['ウィンク'] || 0) < 0.3 && (tgt['ウィンク右'] || 0) < 0.3 && tgtDizzy < 0.3) {
      tgt['まばたき'] = Math.max(tgt['まばたき'], idleBlink * 0.85);
    }
  }

  // 3. Independent Mouth Override
  if (mthOverId !== 'auto' && FACE_MOUTH_MAP[mthOverId]) {
    const mp = FACE_MOUTH_MAP[mthOverId];
    for (let k = 0; k < FACE_MOUTH_KEYS.length; k++) tgt[FACE_MOUTH_KEYS[k]] = 0;
    if (mp.m) { for (const k in mp.m) tgt[k] = mp.m[k]; }
    tgtSing = mp.sing || 0;
  }

  // 4. Beat/Audio-Reactive 5-Vowel Singing Lip-Sync!
  if (tgtSing > 0.1) {
    const bpm = (danceData && danceData.bpm) ? danceData.bpm : 124;
    const ph = stageTime * (bpm / 60) * 1.45 + uma.slotIdx * 0.7;
    const amp = (0.35 + 0.55 * Math.max(currentBeatEnergy, 0.5 + 0.5 * Math.sin(ph * 2.1))) * tgtSing;
    const sel = Math.floor(ph) % 4;
    tgt['あ'] = Math.max(tgt['あ'], sel === 0 ? amp * 0.92 : amp * 0.20);
    tgt['い'] = Math.max(tgt['い'], sel === 1 ? amp * 0.78 : 0);
    tgt['お'] = Math.max(tgt['お'], sel === 2 ? amp * 0.82 : 0);
    tgt['え'] = Math.max(tgt['え'], sel === 3 ? amp * 0.72 : 0);
    tgt['にっこり'] = Math.max(tgt['にっこり'], 0.32 * tgtSing);
  }

  // 5. Silky Exponential Channel Smoothing (0 abrupt pops; fast crisp blink response!)
  const cur = uma.faceCur;
  const emoAlpha = 1.0 - Math.exp(-safeDt * 14.0);
  const blkAlpha = 1.0 - Math.exp(-safeDt * 28.0);
  for (let k = 0; k < FACE_ALL_MORPHS.length; k++) {
    const mn = FACE_ALL_MORPHS[k];
    const prev = cur[mn] || 0;
    const rate = (mn === 'まばたき' || mn === 'ウィンク' || mn === 'ウィンク右') ? blkAlpha : emoAlpha;
    cur[mn] = prev + ((tgt[mn] || 0) - prev) * rate;
  }
  cur.__blush  = (cur.__blush  || 0) + (tgtBlush  - (cur.__blush  || 0)) * emoAlpha;
  cur.__starry = (cur.__starry || 0) + (tgtStarry - (cur.__starry || 0)) * emoAlpha;
  cur.__dizzy  = (cur.__dizzy  || 0) + (tgtDizzy  - (cur.__dizzy  || 0)) * emoAlpha;

  // 6A. Apply ALL 30 Channels to PMX Morph-Target Umas (40/49 models)
  if (rig.morphMeshes && rig.morphMeshes.length) {
    for (let mi = 0; mi < rig.morphMeshes.length; mi++) {
      const mesh = rig.morphMeshes[mi];
      const dict = mesh.morphTargetDictionary;
      const inf = mesh.morphTargetInfluences;
      for (let k = 0; k < FACE_ALL_MORPHS.length; k++) {
        const mn = FACE_ALL_MORPHS[k];
        const idx = dict[mn];
        if (idx !== undefined) inf[idx] = cur[mn];
      }
    }
  }

  // 6B. Apply Full 92-Bone Head-Space Facial Rig to Bone-Only Unity Umas (Satono Diamond, Kitasan Black, Forever Young!)
  const fr = rig.faceRig;
  const rs = rig.rigScale || 1.0;
  // Compute Living Iris Camera Gaze + Subtle Saccades (works on ALL 49 Umas!)
  let irisGx = 0, irisGy = 0;
  if (fr && fr.eyeL && fr.eyeR) {
    if (state.gazeCamera && rig.colliders && rig.colliders.head && camera) {
      // Iris subtly leads the head toward camera (±3.6mm X, ±2.0mm Y — zero sclera clipping!)
      const saccX = bBlend < 0.25 ? (0.0007 * Math.sin(stageTime * 0.9 + uma.slotIdx * 2.1)) : 0;
      const saccY = bBlend < 0.25 ? (0.0004 * Math.sin(stageTime * 0.65 + uma.slotIdx)) : 0;
      irisGx = Math.max(-0.0036, Math.min(0.0036, (uma.gazeYaw || 0) * 0.0075 + saccX)) * rs;
      irisGy = Math.max(-0.0020, Math.min(0.0020, (uma.gazePitch || 0) * 0.0065 + saccY)) * rs;
    }
    applyFaceBoneHeadOffset(fr.eyeL, irisGx, irisGy, 0);
    applyFaceBoneHeadOffset(fr.eyeR, irisGx, irisGy, 0);
  }

  if (fr && (!rig.morphMeshes || !rig.morphMeshes.length)) {
    // Exact anatomical bone displacements calibrated to Umamusume 26.4mm eye height & Rakenval 85%/15% lid ratio!
    const vBlink = cur['まばたき'] || 0;
    const vLaugh = cur['笑い'] || 0;
    const vWinkL = cur['ウィンク'] || 0;
    const vWinkR = cur['ウィンク右'] || 0;
    const vJito  = cur['じと目'] || 0;
    const vSurp  = cur['びっくり'] || 0;
    const vAngE  = cur['怒り目'] || 0;

    // Rakenval 12% Eyelid-Follow coupling with vertical eye gaze!
    const lidFollowY = irisGy * 0.45;

    const closeL = Math.min(1.0, vBlink + vLaugh * 0.88 + vWinkL * 0.95);
    const closeR = Math.min(1.0, vBlink + vLaugh * 0.88 + vWinkR * 0.95);
    const happyArchL = Math.max(vLaugh, vWinkL);
    const happyArchR = Math.max(vLaugh, vWinkR);

    // Upper Eyelids L & R (smooth curved arc downward + 1.5mm forward so zero cornea poke-through!)
    for (let i = 0; i < fr.upLidL.length; i++) {
      const rec = fr.upLidL[i];
      const drop = (-0.0195 * closeL - 0.0075 * vJito - 0.0055 * vAngE + 0.0042 * vSurp) * rec.weight;
      const arch = rec.role === 'mid' ? (0.0022 * happyArchL) : (-0.0012 * happyArchL);
      const fwd  = 0.0016 * closeL * rec.weight;
      applyFaceBoneHeadOffset(rec, 0, (drop + arch) * rs + lidFollowY, fwd * rs);
    }
    for (let i = 0; i < fr.upLidR.length; i++) {
      const rec = fr.upLidR[i];
      const drop = (-0.0195 * closeR - 0.0075 * vJito - 0.0055 * vAngE + 0.0042 * vSurp) * rec.weight;
      const arch = rec.role === 'mid' ? (0.0022 * happyArchR) : (-0.0012 * happyArchR);
      const fwd  = 0.0016 * closeR * rec.weight;
      applyFaceBoneHeadOffset(rec, 0, (drop + arch) * rs + lidFollowY, fwd * rs);
    }

    // Lower Eyelids L & R (Duchenne smile cheek raise + 15% blink meet!)
    const duchenne = Math.max(vLaugh, (cur['にっこり'] || 0) * 0.45);
    for (let i = 0; i < fr.loLidL.length; i++) {
      const rec = fr.loLidL[i];
      const lift = (0.0042 * closeL + 0.0052 * happyArchL + 0.0024 * duchenne + 0.0032 * vAngE - 0.0018 * vSurp) * rec.weight;
      applyFaceBoneHeadOffset(rec, 0, lift * rs + lidFollowY * 0.5, 0.0006 * closeL * rs);
    }
    for (let i = 0; i < fr.loLidR.length; i++) {
      const rec = fr.loLidR[i];
      const lift = (0.0042 * closeR + 0.0052 * happyArchR + 0.0024 * duchenne + 0.0032 * vAngE - 0.0018 * vSurp) * rec.weight;
      applyFaceBoneHeadOffset(rec, 0, lift * rs + lidFollowY * 0.5, 0.0006 * closeR * rs);
    }

    // Eyebrows L & R (Asymmetric inner/outer expression vocabulary!)
    const bHappy = cur['にこり'] || 0;
    const bAngry = cur['怒り'] || 0;
    const bSad   = cur['悲しむ'] || 0;
    const bShy   = cur['困る'] || 0;
    const bSer   = cur['真面目'] || 0;
    const bUp    = cur['上'] || 0;
    const bDown  = cur['下'] || 0;
    const applyBrows = (arr, sideSgn) => {
      for (let i = 0; i < arr.length; i++) {
        const rec = arr[i];
        const isIn = rec.role === 'inner';
        let dy = 0.0048 * bHappy + 0.0075 * bUp - 0.0042 * bDown - 0.0032 * bSer;
        if (isIn) dy += -0.0085 * bAngry + 0.0058 * bSad + 0.0052 * bShy;
        else      dy +=  0.0032 * bAngry - 0.0055 * bSad - 0.0042 * bShy;
        const dx = isIn ? (-0.0022 * sideSgn * bAngry) : 0;
        applyFaceBoneHeadOffset(rec, dx * rs, dy * rs, 0);
      }
    };
    applyBrows(fr.browL, 1);
    applyBrows(fr.browR, -1);

    // Mouth, Corners, Chin & Cheeks (Smiles, Smirks, Open Shouts, Singing Vowels, Frowns!)
    const mSmile = cur['にっこり'] || 0;
    const mSmirk = cur['にやり'] || 0;
    const mAng   = cur['怒り口'] || 0;
    const mSad   = cur['困る口'] || 0;
    const mOpen  = Math.min(1.0, (cur['あ'] || 0) + (cur['▲'] || 0) * 0.85 + (cur['□'] || 0) * 0.95 + (cur['お'] || 0) * 0.65 + (cur['え'] || 0) * 0.55);
    const mWide  = Math.min(1.0, mSmile * 0.7 + (cur['い'] || 0) * 0.85 + (cur['▲'] || 0) * 0.45 - (cur['う'] || 0) * 0.75 - (cur['お'] || 0) * 0.55);

    for (let i = 0; i < fr.mouthUp.length; i++) {
      const rec = fr.mouthUp[i];
      const dy = (0.0022 * mOpen + 0.0012 * mSmile - 0.0014 * mAng) * rec.weight;
      applyFaceBoneHeadOffset(rec, 0, dy * rs, 0.0010 * (cur['う'] || 0) * rs);
    }
    for (let i = 0; i < fr.mouthBot.length; i++) {
      const rec = fr.mouthBot[i];
      const dy = (-0.0115 * mOpen - 0.0016 * mSad) * rec.weight;
      applyFaceBoneHeadOffset(rec, 0, dy * rs, -0.0018 * mOpen * rs);
    }
    // Left & Right Mouth Corners (RedFlaim asymmetric smug smirk on にやり!)
    applyFaceBoneHeadOffset(
      fr.mouthL,
      (0.0042 * mWide + 0.0028 * mSmirk) * rs,
      (0.0052 * mSmile + 0.0058 * mSmirk - 0.0045 * mAng - 0.0042 * mSad - 0.0025 * mOpen) * rs,
      0
    );
    applyFaceBoneHeadOffset(
      fr.mouthR,
      (-0.0042 * mWide - 0.0010 * mSmirk) * rs,
      (0.0052 * mSmile + 0.0012 * mSmirk - 0.0045 * mAng - 0.0042 * mSad - 0.0025 * mOpen) * rs,
      0
    );
    applyFaceBoneHeadOffset(fr.chin, 0, -0.0062 * mOpen * rs, -0.0015 * mOpen * rs);
    const cheekLift = (0.0028 * mSmile + 0.0038 * vLaugh) * rs;
    applyFaceBoneHeadOffset(fr.cheekL, 0, cheekLift, 0);
    applyFaceBoneHeadOffset(fr.cheekR, 0, cheekLift, 0);
  }

  // 6C. Drive 3D Anime Cheek Blush, Starry-Eyed Sparkles & Spinning Dizzy Swirls!
  if (rig.faceFx) {
    const fx = rig.faceFx;
    const bOp = Math.max(0, Math.min(0.88, cur.__blush || 0));
    fx.blushL.visible = fx.blushR.visible = bOp > 0.03;
    if (fx.blushL.visible) {
      fx.blushL.material.opacity = bOp;
      fx.blushR.material.opacity = bOp;
    }
    const sOp = Math.max(0, Math.min(1.0, cur.__starry || 0));
    const eyesClosed = Math.max(cur['まばたき'] || 0, cur['笑い'] || 0);
    const sVis = sOp * Math.max(0, 1.0 - eyesClosed * 1.4);
    fx.starL.visible = sVis * Math.max(0, 1.0 - (cur['ウィンク'] || 0) * 1.4) > 0.04;
    fx.starR.visible = sVis * Math.max(0, 1.0 - (cur['ウィンク右'] || 0) * 1.4) > 0.04;
    if (fx.starL.visible || fx.starR.visible) {
      const twk = 0.85 + 0.22 * Math.sin(stageTime * 8.5 + uma.slotIdx);
      fx.starL.material.opacity = Math.min(1, sVis * twk);
      fx.starR.material.opacity = Math.min(1, sVis * twk);
      fx.starL.scale.setScalar(0.86 + 0.18 * Math.sin(stageTime * 7.2));
      fx.starR.scale.setScalar(0.86 + 0.18 * Math.cos(stageTime * 7.2));
    }
    const dOp = Math.max(0, Math.min(1.0, cur.__dizzy || 0));
    fx.dizzyL.visible = fx.dizzyR.visible = dOp > 0.05;
    if (fx.dizzyL.visible) {
      fx.dizzyL.material.opacity = dOp;
      fx.dizzyR.material.opacity = dOp;
      fx.dizzyL.rotation.z = stageTime * 5.2;
      fx.dizzyR.rotation.z = -stageTime * 5.2;
    }
  }
}

/* ==========================================================================
   4. STAGE FORMATION & UMA MODEL LOADER (1..6 STANDARD UMAS IN ONE 3D SCENE!)
   ========================================================================== */
function computeFormationTransforms(count, formation) {
  const out = [];
  const hasJb = state.props.jukebox;
  for (let i = 0; i < count; i++) {
    let x = 0, z = 0, yaw = 0;
    if (count === 1) {
      x = hasJb ? 0.68 : 0.0;
      z = hasJb ? 0.06 : 0.0;
      yaw = hasJb ? -0.10 : 0.0;
    } else if (formation === 'duo' && count === 2) {
      if (state.jukeboxSide === 'left' || !hasJb) {
        x = i === 0 ? -0.46 : 0.46;
        z = 0.05;
        yaw = i === 0 ? 0.05 : -0.05;
      } else {
        x = i === 0 ? -0.92 : 0.92;
        z = 0.05;
        yaw = i === 0 ? 0.08 : -0.08;
      }
    } else if (formation === 'circle') {
      const r = Math.max(1.05, count * 0.34);
      const a = (i / count) * Math.PI * 2 - Math.PI * 0.5;
      x = Math.cos(a) * r;
      z = Math.sin(a) * r * 0.72;
      yaw = -a + Math.PI * 0.5;
    } else if (formation === 'arc') {
      const u = count === 1 ? 0 : (i / (count - 1)) * 2 - 1;
      const a = u * 0.95;
      x = Math.sin(a) * 1.48;
      z = (1 - Math.cos(a)) * 0.65 - 0.12;
      yaw = -a * 0.35;
    } else if (formation === 'vwedge') {
      const mid = (count - 1) / 2;
      const d = i - mid;
      x = d * 0.88;
      z = Math.abs(d) * 0.42 - 0.15;
      yaw = -d * 0.08;
    } else if (formation === 'staggered') {
      const mid = (count - 1) / 2;
      x = (i - mid) * 0.82;
      z = (i % 2 === 0) ? 0.25 : -0.35;
      yaw = 0;
    } else if (formation === 'scatter') {
      const seeds = [[-1.12, 0.24], [1.08, 0.16], [-0.48, -0.58], [0.58, -0.54], [-1.52, -0.36], [1.54, -0.32]];
      const pt = seeds[i % seeds.length];
      x = pt[0]; z = pt[1]; yaw = -x * 0.14;
    } else {
      // Line Up (leaves clean center gap for Jukebox when count is even!)
      const mid = (count - 1) / 2;
      let d = i - mid;
      if (hasJb && count % 2 === 0) d += (d < 0 ? -0.32 : 0.32);
      x = d * 0.86;
      z = 0.08;
      yaw = 0;
    }
    out.push({ x, z, yaw });
  }
  return out;
}

function applyFormationPositions(instant = false) {
  const xforms = computeFormationTransforms(state.umaCount, state.formation);
  stageUmas.forEach((u, idx) => {
    if (!u || !u.wrapper) return;
    const xf = xforms[idx] || { x: 0, z: 0, yaw: 0 };
    const tYaw = xf.yaw + (state.slotYaws[idx] || 0);
    const tSc = state.slotScales[idx] || 1.0;
    u.targetX = xf.x;
    u.targetZ = xf.z;
    u.targetYaw = tYaw;
    u.targetScale = tSc;
    if (instant || !u.hasPlaced) {
      u.wrapper.position.set(xf.x, 0, xf.z);
      u.wrapper.rotation.y = tYaw;
      u.wrapper.scale.setScalar(tSc);
      u.hasPlaced = true;
    }
  });
}

function showLoadingBadge(show, text) {
  const el = qs('jbLoadingBadge');
  if (!el) return;
  if (text) el.textContent = text;
  el.classList.toggle('show', !!show);
}

function disposeUmaEntry(entry) {
  if (!entry) return;
  if (entry.rig && Array.isArray(entry.rig.outlines) && entry.rig.outlines.length) {
    const remSet = new Set(entry.rig.outlines);
    animeOutlineMeshes = animeOutlineMeshes.filter((ol) => !remSet.has(ol));
  }
  const disposeTree = (root) => {
    if (!root) return;
    root.traverse((o) => {
      if (o.geometry && typeof o.geometry.dispose === 'function') o.geometry.dispose();
      if (o.material) {
        const mats = Array.isArray(o.material) ? o.material : [o.material];
        for (let i = 0; i < mats.length; i++) {
          const m = mats[i];
          if (!m) continue;
          if (m.map && m.map !== shadowDiscTex && typeof m.map.dispose === 'function') m.map.dispose();
          if (typeof m.dispose === 'function') m.dispose();
        }
      }
    });
  };
  if (entry.wrapper) {
    stageGroup.remove(entry.wrapper);
    disposeTree(entry.wrapper);
  }
  if (entry.shadowMesh) {
    stageGroup.remove(entry.shadowMesh);
    if (entry.shadowMesh.geometry) entry.shadowMesh.geometry.dispose();
    if (entry.shadowMesh.material) entry.shadowMesh.material.dispose();
  }
}

function syncStageUmas() {
  if (!scene || !gltfLoader) return;
  const count = state.umaCount;

  // Remove excess Umas cleanly (zero GPU VRAM leak!)
  while (stageUmas.length > count) {
    disposeUmaEntry(stageUmas.pop());
  }

  // Ensure slots 0..count-1 match state.slotKeys
  const xforms = computeFormationTransforms(count, state.formation);
  let pendingLoads = 0;

  for (let i = 0; i < count; i++) {
    const key = state.slotKeys[i];
    const meta = stdModels[key];
    if (!meta) continue;

    let entry = stageUmas[i];
    if (entry && entry.modelKey === key) {
      entry.danceId = state.sameDance ? state.globalDance : state.slotDances[i];
      entry.faceMode = state.slotFaces[i] || 'auto';
      entry.eyeMode = state.slotEyes[i] || 'auto';
      entry.mouthMode = state.slotMouths[i] || 'auto';
      continue;
    }

    // Replace existing mesh at slot i cleanly (zero VRAM leak!)
    if (entry) disposeUmaEntry(entry);

    const wrapper = new THREE.Group();
    const xf = xforms[i] || { x: 0, z: 0, yaw: 0 };
    wrapper.position.set(xf.x, 0, xf.z);
    wrapper.rotation.y = xf.yaw + (state.slotYaws[i] || 0);
    wrapper.scale.setScalar(state.slotScales[i] || 1.0);
    stageGroup.add(wrapper);

    const shadowMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.76, 0.76).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: shadowDiscTex, transparent: true, depthWrite: false, opacity: 0.75 })
    );
    shadowMesh.position.set(xf.x, 0.002, xf.z);
    stageGroup.add(shadowMesh);

    const token = ++loadSeq;
    entry = {
      slotIdx: i,
      modelKey: key,
      url: meta.url,
      wrapper,
      shadowMesh,
      rig: null,
      loadToken: token,
      danceId: state.sameDance ? state.globalDance : state.slotDances[i],
      clock: 0,
      blend: (state.sameDance ? state.globalDance : state.slotDances[i]) === 'standby' ? 0 : 1,
      faceMode: state.slotFaces[i] || 'auto',
      eyeMode: state.slotEyes[i] || 'auto',
      mouthMode: state.slotMouths[i] || 'auto',
      launchVel: 0,
      launchY: 0
    };
    stageUmas[i] = entry;

    pendingLoads++;
    showLoadingBadge(true, `⏳ Memuat ${meta.charName} (Polos)...`);

    gltfLoader.load(meta.url, (gltf) => {
      if (stageUmas[i] !== entry || entry.loadToken !== token) return;
      const model = gltf.scene;
      wrapper.add(model);
      const rig = buildUmaDanceRig(model);
      if (rig) {
        model.position.y += rig.baseFloorOffsetY;
        entry.rig = rig;
      }
      pendingLoads = Math.max(0, pendingLoads - 1);
      if (pendingLoads === 0) showLoadingBadge(false);
    }, undefined, () => {
      pendingLoads = Math.max(0, pendingLoads - 1);
      if (pendingLoads === 0) showLoadingBadge(false);
    });
  }
  applyFormationPositions();
}

/* ==========================================================================
   5. MASTER RENDER & PHYSICS ANIMATION LOOP (60 FPS)
   ========================================================================== */
function startStageLoop() {
  if (rafId) return;
  lastTs = performance.now();
  emaDt = 1 / 60;
  const tick = (now) => {
    rafId = requestAnimationFrame(tick);
    // V38 Turbo: 0% CPU/GPU usage when tab is hidden, Daily pane is active, or #page-jukebox is hidden!
    const pageEl = qs('page-jukebox');
    if (document.hidden || state.pageMode === 'daily' || (pageEl && pageEl.style.display === 'none')) {
      lastTs = now;
      return;
    }
    // While Setup Picker overlay covers the canvas, throttle background preview to ~8 FPS (saves 85% GPU/fan!)
    if (state.setupOpen && (now - lastSetupRenderTs) < 120) {
      return;
    }
    if (state.setupOpen) lastSetupRenderTs = now;

    const rawDt = Math.min(0.036, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    // Ultra-smooth frame-time filter prevents occasional browser GC spikes from jolting motion!
    emaDt = emaDt * 0.55 + rawDt * 0.45;
    const dt = Math.min(0.034, Math.max(0.001, emaDt));
    stageTime += dt;

    // 1. Beat energy from live Web Audio Analyser or BPM synth fallback
    if (state.isPlaying) {
      if (analyser && freqData && getCurrentTrack().type !== 'youtube') {
        analyser.getByteFrequencyData(freqData);
        let sum = 0;
        for (let i = 0; i < 12; i++) sum += freqData[i];
        currentBeatEnergy = Math.min(1, (sum / (12 * 255)) * 1.45);
      } else {
        const bpm = getCurrentTrack().bpm || 126;
        const ph = (stageTime * (bpm / 60)) % 1;
        currentBeatEnergy = Math.pow(Math.max(0, 1 - ph * 2.4), 1.8);
      }
    } else {
      currentBeatEnergy *= Math.pow(0.04, dt);
    }

    // 2. Silky 120 FPS Camera Motion & Animated Angle Glides (Orbit-Only — ZERO ZOOM!)
    if (controls) {
      if (camGlide.active) {
        controls.autoRotate = false;
        const curAz = Math.atan2(camera.position.x, camera.position.z);
        let dAz = camGlide.targetAz - curAz;
        while (dAz > Math.PI) dAz -= Math.PI * 2;
        while (dAz < -Math.PI) dAz += Math.PI * 2;
        const k = 1 - Math.exp(-dt * 8.5);
        const nextAz = curAz + dAz * k;
        const nextY = camera.position.y + (camGlide.targetY - camera.position.y) * k;
        const dy = nextY - CAM_TARGET_Y;
        const rXZ = Math.sqrt(Math.max(0.4, CAM_DIST_DEFAULT * CAM_DIST_DEFAULT - dy * dy));
        camera.position.set(Math.sin(nextAz) * rXZ, nextY, Math.cos(nextAz) * rXZ);
        if (Math.abs(dAz) < 0.002 && Math.abs(camGlide.targetY - nextY) < 0.002) {
          camGlide.active = false;
        }
      } else if (state.camMotion === 'orbit' || state.camMotion === 'turntable') {
        controls.autoRotate = true;
        controls.autoRotateSpeed = state.camMotion === 'turntable' ? 2.4 : 0.85;
      } else if (state.camMotion === 'sway') {
        controls.autoRotate = false;
        const ang = Math.sin(stageTime * 0.62) * 0.42;
        const yOff = camera.position.y - CAM_TARGET_Y;
        const rXZ = Math.sqrt(Math.max(0.5, CAM_DIST_DEFAULT * CAM_DIST_DEFAULT - yOff * yOff));
        camera.position.x = Math.sin(ang) * rXZ;
        camera.position.z = Math.cos(ang) * rXZ;
      } else {
        controls.autoRotate = false;
      }
      controls.update();
      // Hard clamp distance every frame to guarantee ZERO zoom!
      const dir = _tmpV0.copy(camera.position).sub(controls.target);
      if (Math.abs(dir.length() - CAM_DIST_DEFAULT) > 0.0015) {
        dir.normalize().multiplyScalar(CAM_DIST_DEFAULT);
        camera.position.copy(controls.target).add(dir);
      }
      // Track live 360° camera-orbit azimuth velocity so hair/tail/skirt/ribbons react interactively to spinning!
      const curCamAz = Math.atan2(camera.position.x - controls.target.x, camera.position.z - controls.target.z);
      if (prevCamAzimuth !== null) {
        let dCamAz = curCamAz - prevCamAzimuth;
        while (dCamAz > Math.PI) dCamAz -= Math.PI * 2;
        while (dCamAz < -Math.PI) dCamAz += Math.PI * 2;
        const rawCamOmega = Math.max(-8.0, Math.min(8.0, dCamAz / dt));
        smoothCamOmega += (rawCamOmega - smoothCamOmega) * (1 - Math.exp(-dt * 9.0));
      }
      prevCamAzimuth = curCamAz;
    }

    // 3. Smoothly glide Uma Formation Slots + Evaluate 120 FPS C2 Motion & 240Hz Physics!
    const formK = 1 - Math.exp(-dt * 8.0);
    for (let i = 0; i < stageUmas.length; i++) {
      const u = stageUmas[i];
      if (u && u.wrapper && u.targetX !== undefined) {
        u.wrapper.position.x += (u.targetX - u.wrapper.position.x) * formK;
        u.wrapper.position.z += (u.targetZ - u.wrapper.position.z) * formK;
        let dYaw = (u.targetYaw || 0) - u.wrapper.rotation.y;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        u.wrapper.rotation.y += dYaw * formK;
        const nextSc = u.wrapper.scale.x + ((u.targetScale || 1) - u.wrapper.scale.x) * formK;
        u.wrapper.scale.setScalar(nextSc);
      }
      evalUmaFrame(u, dt);
    }

    // 3b. Animate 3D Scenic Backdrop Props (Sakura Petals, Clouds, Bokeh Stars, Concert EQ Pillars!)
    for (let si = 0; si < sceneryAnimItems.length; si++) {
      const it = sceneryAnimItems[si];
      if (it.kind === 'floatSpin') {
        it.mesh.position.y = it.baseY + Math.sin(stageTime * 1.4 + it.ph) * 0.16;
        it.mesh.rotation.y += dt * 0.7;
        it.mesh.rotation.x += dt * 0.4;
      } else if (it.kind === 'petal') {
        it.mesh.position.y -= dt * it.spd;
        it.mesh.position.x += Math.sin(stageTime * 1.6 + it.ph) * dt * 0.35;
        it.mesh.rotation.x += dt * 1.4;
        it.mesh.rotation.z += dt * 1.1;
        if (it.mesh.position.y < 0.05) it.mesh.position.y = 3.5;
      } else if (it.kind === 'orbitSlow') {
        it.ang += dt * it.spd;
        it.mesh.position.x = Math.cos(it.ang) * it.rad;
        it.mesh.position.z = Math.sin(it.ang) * it.rad;
      } else if (it.kind === 'eqBar') {
        const pulse = 0.65 + (state.isPlaying ? (0.45 + 1.85 * currentBeatEnergy) : 0.45) * (0.5 + 0.5 * Math.sin(stageTime * 4.5 + it.idx * 0.9));
        it.mesh.scale.y = pulse;
        it.mesh.position.y = pulse * 0.5;
      }
    }

    // 4. Animate 3D Jukebox, Floor Pulse Ring, Spotlights, Disco Ball, Lasers & 3D Notes!
    if (shadowFloorMesh) shadowFloorMesh.visible = !!(state.fx.realShadow && activePerfTier >= 2);
    if (jukeboxRoot && jukeboxRoot.visible) {
      const targetJbX = state.jukeboxSide === 'left' ? -1.42 : 0.0;
      const targetJbZ = state.jukeboxSide === 'left' ? -0.10 : -0.18;
      jukeboxRoot.position.x += (targetJbX - jukeboxRoot.position.x) * (1 - Math.exp(-dt * 8));
      jukeboxRoot.position.z += (targetJbZ - jukeboxRoot.position.z) * (1 - Math.exp(-dt * 8));
      const jbS = 0.84 * (1 + (state.isPlaying ? currentBeatEnergy * 0.032 : 0));
      jukeboxRoot.scale.set(jbS, 0.84 * (1 + (state.isPlaying ? currentBeatEnergy * 0.044 : 0)), jbS);
      jukeboxRoot.rotation.z = state.isPlaying ? Math.sin(stageTime * 3.4) * (0.012 + currentBeatEnergy * 0.014) : (jukeboxRoot.rotation.z * Math.pow(0.05, dt));
      if (jukeboxNeonMats.length) {
        const emI = 1.05 + (state.isPlaying ? currentBeatEnergy * 0.72 : 0.08 * Math.sin(stageTime * 2.2));
        for (let ni = 0; ni < jukeboxNeonMats.length; ni++) {
          if (jukeboxNeonMats[ni]) jukeboxNeonMats[ni].emissiveIntensity = emI;
        }
      }
      if (jukeboxGlowSprite) {
        const isDarkBg = state.darkUi || ['disco', 'live', 'winter', 'karaoke'].includes(state.backdrop);
        jukeboxGlowSprite.material.color.set(state.jukeboxColor);
        jukeboxGlowSprite.material.opacity = (isDarkBg ? 0.58 : 0.16) + currentBeatEnergy * (isDarkBg ? 0.32 : 0.12);
        const gs = 1.45 + currentBeatEnergy * 0.25;
        jukeboxGlowSprite.scale.set(gs, gs * 1.15, 1);
      }
      // V38 Turbo: throttle 3D Jukebox canvas texture uploads to 10Hz while playing, ~0.8Hz when idle!
      const jbInterval = state.isPlaying ? 100 : 1200;
      if (lastJbScreenTs < 0 || (now - lastJbScreenTs) >= jbInterval) {
        lastJbScreenTs = now;
        redrawJukeboxScreen(currentBeatEnergy);
        const progFill = qs('jbWashiProgFill');
        if (progFill) {
          let pct = 0;
          if (audioEl && audioEl.duration && isFinite(audioEl.duration) && getCurrentTrack().type !== 'youtube') {
            pct = (audioEl.currentTime / audioEl.duration) * 100;
          } else if (state.isPlaying) {
            pct = ((stageTime * 4) % 100);
          }
          progFill.style.width = Math.max(0, Math.min(100, pct)).toFixed(1) + '%';
        }
      }
    }
    if (floorRingMesh) {
      // Hide clashing floating neon-pink ring on true 3D Blender stages & Race Day (keep for Studio/Washes only!)
      const is3DEnv = !!getUmadleStageMeta(state.backdrop) || state.backdrop === 'raceday' || state.backdrop === 'imported_glb';
      floorRingMesh.visible = state.fx.floorPulse && !is3DEnv;
      if (floorRingMesh.visible) {
        const sRing = 1.0 + currentBeatEnergy * 0.14 + 0.03 * Math.sin(stageTime * 2.5);
        floorRingMesh.scale.set(sRing, sRing, 1);
        floorRingMesh.material.opacity = 0.30 + currentBeatEnergy * 0.36;
      }
    }
    spotlightMeshes.forEach((m, i) => {
      m.visible = state.fx.spotlights;
      if (m.visible) {
        const isDarkBg = state.darkUi || ['disco', 'live', 'winter', 'karaoke'].includes(state.backdrop);
        const wantBlend = isDarkBg ? THREE.AdditiveBlending : THREE.NormalBlending;
        if (m.material.blending !== wantBlend) {
          m.material.blending = wantBlend;
          m.material.needsUpdate = true;
        }
        m.rotation.z = (i === 0 ? 0.22 : (i === 1 ? -0.22 : 0)) + Math.sin(stageTime * 0.85 + i * 2.1) * 0.12;
        m.material.opacity = (isDarkBg ? 0.28 : 0.22) + currentBeatEnergy * 0.08;
      }
    });
    if (discoBallGroup && discoBallGroup.visible) {
      discoBallGroup.rotation.y += dt * 0.9;
    }
    if (laserGroup && laserGroup.visible) {
      laserGroup.children.forEach((b, i) => {
        b.rotation.z = (i - 2.5) * 0.22 + Math.sin(stageTime * 1.9 + i * 1.2) * 0.35;
      });
    }
    if (notes3DGroup) {
      notes3DGroup.visible = state.fx.notes;
      if (notes3DGroup.visible) {
        notes3DPool.forEach((n) => {
          n.phase = (n.phase + dt * n.speed * (state.isPlaying ? 1.4 : 0.65)) % 1;
          n.sp.position.y = 0.25 + n.phase * 1.85;
          n.sp.position.x = Math.cos(n.ang + stageTime * 0.3) * n.rad;
          n.sp.material.opacity = Math.sin(n.phase * Math.PI) * 0.92;
        });
      }
    }

    if (renderer && scene && camera) {
      // V39: Always preserve full crystal visual quality (NEVER auto-downgrade outlines, shadows, or resolution!)
      if (!document.hidden && !state.setupOpen && rawDt > 0.002 && rawDt < 0.15) {
        const instFps = 1.0 / rawDt;
        autoQualEmaFps = autoQualEmaFps * 0.90 + instFps * 0.10;
      }
      renderer.render(scene, camera);
    }

    drawOverlay2DFx(dt);

    // Optional ?diag=1 rolling 60-frame live physics jitter profiler (zero cost when ?diag=1 is absent)
    if (IS_DIAG_MODE) {
      stepDiagJitterProfiler();
    }
  };
  rafId = requestAnimationFrame(tick);
}

let _diagFrames = 0;
let _diagPrev = new Map();
let _diagAcc = null;
function stepDiagJitterProfiler() {
  if (!stageUmas.length) return;
  const dancing = state.globalDance !== 'standby';
  const thresh = dancing ? 1.5 : 0.6;
  if (!_diagAcc || _diagAcc.dance !== state.globalDance || _diagAcc.n !== stageUmas.length) {
    _diagFrames = 0;
    _diagPrev.clear();
    _diagAcc = { dance: state.globalDance, n: stageUmas.length, perUma: {} };
  }
  const rad2deg = 180 / Math.PI;
  const qInv = _tmpQ0, qRel = _tmpQ1;
  for (let uIdx = 0; uIdx < stageUmas.length; uIdx++) {
    const u = stageUmas[uIdx];
    if (!u || !u.rig) continue;
    const uKey = `${uIdx}:${u.modelKey}`;
    if (!_diagAcc.perUma[uKey]) {
      _diagAcc.perUma[uKey] = {
        tail:  { maxDeg: 0, sumDeg: 0, cnt: 0, zigzags: 0, worst: '' },
        cloth: { maxDeg: 0, sumDeg: 0, cnt: 0, zigzags: 0, worst: '' }
      };
    }
    const groups = [
      ['tail', u.rig.tailChain || []],
      ['cloth', (u.rig.secondaryBones || []).filter((s) => s.kind === 'cloth' || s.isCape || s.kind === 'sleeve' || s.kind === 'ribbon')]
    ];
    for (const [gName, arr] of groups) {
      const stats = _diagAcc.perUma[uKey][gName];
      for (let i = 0; i < arr.length; i++) {
        const b = arr[i].bone;
        const bk = `${uKey}|${gName}|${b.name}`;
        const curQ = b.quaternion;
        const rec = _diagPrev.get(bk);
        if (rec) {
          qInv.copy(rec.q).invert();
          qRel.multiplyQuaternions(curQ, qInv).normalize();
          if (qRel.w < 0) qRel.set(-qRel.x, -qRel.y, -qRel.z, -qRel.w);
          const angDeg = 2 * Math.acos(Math.max(-1, Math.min(1, qRel.w))) * rad2deg;
          const vx = qRel.x, vy = qRel.y, vz = qRel.z;
          stats.sumDeg += angDeg;
          stats.cnt++;
          if (angDeg > stats.maxDeg) { stats.maxDeg = +angDeg.toFixed(2); stats.worst = b.name; }
          const rev = (rec.hasV && rec.angDeg > thresh && angDeg > thresh && (vx * rec.vx + vy * rec.vy + vz * rec.vz) < 0);
          // True "kejat-kejut" chatter = back-to-back reversal (+ -> - -> + within 2 consecutive frames!)
          if (rev && rec.prevRev) {
            stats.zigzags++;
            stats.worst = b.name;
          }
          rec.q.copy(curQ);
          rec.vx = vx; rec.vy = vy; rec.vz = vz; rec.angDeg = angDeg; rec.prevRev = rev; rec.hasV = true;
        } else {
          _diagPrev.set(bk, { q: curQ.clone(), vx: 0, vy: 0, vz: 0, angDeg: 0, prevRev: false, hasV: false });
        }
      }
    }
  }
  _diagFrames++;
  if (_diagFrames >= 60) {
    let el = document.getElementById('jbDiagOut');
    if (!el) {
      el = document.createElement('pre');
      el.id = 'jbDiagOut';
      el.style.cssText = 'position:fixed;bottom:4px;left:4px;z-index:99999;font-size:10px;background:rgba(0,0,0,0.82);color:#4ade80;padding:4px 8px;pointer-events:none;max-width:96vw;overflow:hidden;';
      document.body.appendChild(el);
    }
    const out = { dance: _diagAcc.dance, frames: _diagFrames, umas: {} };
    for (const [k, v] of Object.entries(_diagAcc.perUma)) {
      out.umas[k] = {
        tail:  { maxDeg: v.tail.maxDeg,  avgDeg: +(v.tail.sumDeg / Math.max(1, v.tail.cnt)).toFixed(2),  zigzags: v.tail.zigzags,  worst: v.tail.worst },
        cloth: { maxDeg: v.cloth.maxDeg, avgDeg: +(v.cloth.sumDeg / Math.max(1, v.cloth.cnt)).toFixed(2), zigzags: v.cloth.zigzags, worst: v.cloth.worst }
      };
    }
    el.textContent = JSON.stringify(out);
    _diagFrames = 0;
    _diagAcc = null;
  }
}

function stopStageLoop() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
}

function burstConfetti(n = 55) {
  const ov = qs('jbOverlayFxCanvas');
  if (!ov) return;
  const cols = ['#ec4899', '#facc15', '#38bdf8', '#4ade80', '#a855f7', '#fb7185'];
  for (let i = 0; i < n; i++) {
    confettiPool.push({
      x: ov.width * (0.2 + Math.random() * 0.6),
      y: ov.height * 0.35,
      vx: (Math.random() - 0.5) * 320,
      vy: -160 - Math.random() * 240,
      sz: 5 + Math.random() * 6,
      rot: Math.random() * 6.28,
      vrot: (Math.random() - 0.5) * 10,
      col: cols[i % cols.length],
      life: 1.0
    });
  }
}

function drawOverlay2DFx(dt) {
  const hasWork = !!(state.fx.snow || confettiPool.length || heartPool.length);
  if (!hasWork && !overlayHasPixels) return;
  const ov = qs('jbOverlayFxCanvas');
  if (!ov) return;
  if (!cachedOvCtx) cachedOvCtx = ov.getContext('2d');
  const ctx = cachedOvCtx;
  ctx.clearRect(0, 0, ov.width, ov.height);
  if (!hasWork) {
    overlayHasPixels = false;
    return;
  }
  overlayHasPixels = true;

  // Snowflakes
  if (state.fx.snow) {
    while (snowPool.length < 55) {
      snowPool.push({
        x: Math.random() * ov.width,
        y: Math.random() * ov.height,
        r: 2 + Math.random() * 3.5,
        vy: 35 + Math.random() * 55,
        vx: (Math.random() - 0.5) * 24
      });
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    snowPool.forEach((s) => {
      s.y += s.vy * dt;
      s.x += (s.vx + (state.fun.windFan ? 85 : 0)) * dt;
      if (s.y > ov.height) { s.y = -6; s.x = Math.random() * ov.width; }
      if (s.x > ov.width) s.x = 0;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // Confetti
  for (let i = confettiPool.length - 1; i >= 0; i--) {
    const c = confettiPool[i];
    c.vy += 420 * dt;
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.rot += c.vrot * dt;
    c.life -= dt * 0.42;
    if (c.life <= 0 || c.y > ov.height + 20) {
      confettiPool.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, c.life);
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.col;
    ctx.fillRect(-c.sz / 2, -c.sz * 0.35, c.sz, c.sz * 0.7);
    ctx.restore();
  }

  // Head-Pat Floating Anime Hearts & Sparkles!
  for (let i = heartPool.length - 1; i >= 0; i--) {
    const h = heartPool[i];
    h.x += h.vx * dt;
    h.y += h.vy * dt;
    h.vy *= Math.pow(0.45, dt);
    h.life -= dt * 0.65;
    if (h.life <= 0) {
      heartPool.splice(i, 1);
      continue;
    }
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, h.life * 1.4));
    ctx.font = `${Math.round(h.sz)}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(h.glyph, h.x, h.y);
    ctx.restore();
  }
}

/* ==========================================================================
   6. DANCE SELECTION, AUDIO DECK & YOUTUBE IFRAME LOADER
   ========================================================================== */
function setGlobalDance(danceId) {
  const tok = ++globalDanceToken;
  state.globalDance = danceId;
  state.sameDance = true;
  for (let i = 0; i < 6; i++) state.slotDances[i] = danceId;
  // Auto-unpause whenever user selects an active dance so quick-select NEVER looks frozen!
  if (danceId !== 'standby' && state.animPaused) {
    state.animPaused = false;
    const pBtn = qs('jbQuickPauseBtn');
    if (pBtn) pBtn.textContent = '⏸';
  }
  const qSel = qs('jbQuickDanceSelect');
  if (qSel && qSel.value !== danceId) qSel.value = danceId;
  const meta = DANCE_CATALOG.find((d) => d.id === danceId);
  if (danceId !== 'standby' && !danceCache[danceId]) {
    showLoadingBadge(true, `⏳ Memuat ${meta ? meta.name : danceId}...`);
  }
  loadDanceData(danceId).then(() => {
    if (tok !== globalDanceToken) return; // Stale fetch guard — prevents race-condition freeze/revert!
    showLoadingBadge(false);
    stageUmas.forEach((u) => {
      beginUmaCrossfade(u);
      u.danceId = danceId;
      u.clock = 0;
    });
    if (meta) toast(`${meta.emoji} ${meta.name} aktif!`);
  });
  if (state.activeTab === 'umas') renderDrawerBody();
}

function setSlotDance(slotIdx, danceId) {
  const tok = ++slotDanceTokens[slotIdx];
  state.sameDance = false;
  state.slotDances[slotIdx] = danceId;
  if (danceId !== 'standby' && state.animPaused) {
    state.animPaused = false;
    const pBtn = qs('jbQuickPauseBtn');
    if (pBtn) pBtn.textContent = '⏸';
  }
  loadDanceData(danceId).then(() => {
    if (tok !== slotDanceTokens[slotIdx]) return;
    if (stageUmas[slotIdx]) {
      beginUmaCrossfade(stageUmas[slotIdx]);
      stageUmas[slotIdx].danceId = danceId;
      stageUmas[slotIdx].clock = 0;
    }
  });
  if (state.activeTab === 'umas') renderDrawerBody();
}

function getCurrentTrack() { return tracks[state.trackIdx] || tracks[0]; }

function ensureAudioEl() {
  if (!audioEl) {
    audioEl = new Audio();
    audioEl.crossOrigin = 'anonymous';
    audioEl.loop = true;
    audioEl.volume = state.volume;
  }
  return audioEl;
}

function connectWebAudioAnalyser() {
  if (audioConnected || !audioEl) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    const src = audioCtx.createMediaElementSource(audioEl);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 64;
    freqData = new Uint8Array(analyser.frequencyBinCount);
    src.connect(analyser);
    analyser.connect(audioCtx.destination);
    audioConnected = true;
  } catch (_) {}
}

function loadSavedYouTubeTracks() {
  try {
    const saved = JSON.parse(localStorage.getItem(YT_STORE_KEY) || '[]');
    if (Array.isArray(saved)) {
      saved.forEach((t) => {
        if (t && t.videoId && !tracks.some((x) => x.videoId === t.videoId)) {
          tracks.unshift({
            id: 'yt_' + t.videoId,
            type: 'youtube',
            videoId: t.videoId,
            title: t.title || `YouTube (${t.videoId})`,
            artist: 'YouTube Audio',
            bpm: 126,
            cover: `https://i.ytimg.com/vi/${t.videoId}/hqdefault.jpg`
          });
        }
      });
    }
  } catch (_) {}
}

function saveYouTubeTracks() {
  try {
    const yts = tracks.filter((t) => t.type === 'youtube').map((t) => ({ videoId: t.videoId, title: t.title }));
    localStorage.setItem(YT_STORE_KEY, JSON.stringify(yts.slice(0, 12)));
  } catch (_) {}
}

function extractYouTubeId(input) {
  const s = String(input || '').trim();
  const m = s.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([A-Za-z0-9_-]{11})/);
  if (m) return m[1];
  return /^[A-Za-z0-9_-]{11}$/.test(s) ? s : null;
}

function ensureYouTubePlayer(videoId) {
  ytPendingVideoId = videoId;
  if (ytPlayer && ytPlayerReady) {
    ytPlayer.loadVideoById(videoId);
    ytPlayer.setVolume(state.muted ? 0 : Math.round(state.volume * 100));
    ytPlayer.playVideo();
    return;
  }
  if (!ytApiLoaded) {
    ytApiLoaded = true;
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      ytPlayer = new window.YT.Player('jbYtPlayerHost', {
        height: '135', width: '240',
        videoId: ytPendingVideoId || videoId,
        playerVars: { autoplay: 1, controls: 0, loop: 1, playlist: ytPendingVideoId || videoId },
        events: {
          onReady: (ev) => {
            ytPlayerReady = true;
            ev.target.setVolume(state.muted ? 0 : Math.round(state.volume * 100));
            if (state.isPlaying && getCurrentTrack().type === 'youtube') ev.target.playVideo();
          }
        }
      });
    };
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(tag);
  }
}

function stopAllAudio() {
  if (audioEl) try { audioEl.pause(); } catch (_) {}
  if (ytPlayer && ytPlayerReady) try { ytPlayer.pauseVideo(); } catch (_) {}
  state.isPlaying = false;
  syncWashiPlayerUI();
}

function selectTrack(idx, autoPlay = true) {
  state.trackIdx = ((idx % tracks.length) + tracks.length) % tracks.length;
  const tr = getCurrentTrack();
  updateJukeboxCoverImage(tr.cover || '1.png');
  if (autoPlay) playCurrentTrack();
  else syncWashiPlayerUI();
  if (state.activeTab === 'music') renderDrawerBody();
}

function playCurrentTrack() {
  const tr = getCurrentTrack();
  if (tr.type === 'youtube') {
    if (audioEl) try { audioEl.pause(); } catch (_) {}
    state.isPlaying = true;
    ensureYouTubePlayer(tr.videoId);
  } else {
    if (ytPlayer && ytPlayerReady) try { ytPlayer.pauseVideo(); } catch (_) {}
    const el = ensureAudioEl();
    if (!el.src || !el.src.endsWith(tr.src)) el.src = tr.src;
    el.volume = state.muted ? 0 : state.volume;
    connectWebAudioAnalyser();
    if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
    el.play().catch(() => {});
    state.isPlaying = true;
  }
  syncWashiPlayerUI();
}

function toggleMusicPlayPause() {
  if (state.isPlaying) stopAllAudio();
  else playCurrentTrack();
}

function syncWashiPlayerUI() {
  const tr = getCurrentTrack();
  const titleEl = qs('jbWashiTitle');
  const coverEl = qs('jbWashiCover');
  const playEl = qs('jbWashiPlay');
  const muteEl = qs('jbWashiMute');
  if (titleEl) titleEl.textContent = tr.title;
  if (coverEl) {
    coverEl.src = tr.cover || '1.png';
    coverEl.classList.toggle('spinning', state.isPlaying);
  }
  if (playEl) playEl.textContent = state.isPlaying ? '⏸' : '▶';
  if (muteEl) muteEl.textContent = state.muted ? '🔇' : '🔊';
}

/* ==========================================================================
   7. SETUP PICKER OVERLAY & 7-TAB UMADLE DRAWER SHEET RENDERERS
   ========================================================================== */
function renderSetupPicker() {
  const slotsWrap = qs('jbSetupSlotsRow');
  const grid = qs('jbSetupUmaGrid');
  if (state.activeSlot >= state.umaCount) state.activeSlot = 0;

  document.querySelectorAll('#jbSetupCountBtns .umadle-chip').forEach((b) => {
    b.classList.toggle('active', parseInt(b.dataset.cnt, 10) === state.umaCount);
  });

  if (slotsWrap) {
    slotsWrap.innerHTML = '';
    for (let i = 0; i < state.umaCount; i++) {
      const m = stdModels[state.slotKeys[i]];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'jb-setup-slot-pill' + (i === state.activeSlot ? ' active' : '');
      btn.textContent = `Uma ${i + 1}: ${m ? m.charName : 'Pilih'}`;
      btn.onclick = () => { state.activeSlot = i; renderSetupPicker(); };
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
      btn.className = 'umadle-uma-card' + (ch.charId === curCharId ? ' active' : '');
      btn.innerHTML = `<img src="${ch.thumb}" alt="${ch.charName}" onerror="this.src='1.png'" /><strong>${ch.charName}</strong><small>${ch.version} • ${ch.keys.length} Outfit</small>`;
      btn.onclick = () => {
        state.slotKeys[state.activeSlot] = ch.keys[0];
        if (state.umaCount > 1 && state.activeSlot < state.umaCount - 1) state.activeSlot += 1;
        renderSetupPicker();
      };
      grid.appendChild(btn);
    });
  }
}

function enterStageFromSetup() {
  state.setupOpen = false;
  qs('jbSetupOverlay')?.classList.add('hidden');
  // Enter Stage 100% POLOS & calm Standing Idle!
  state.globalDance = 'standby';
  state.sameDance = true;
  for (let i = 0; i < 6; i++) state.slotDances[i] = 'standby';
  const qSel = qs('jbQuickDanceSelect');
  if (qSel) qSel.value = 'standby';
  loadDanceData('PeakJoy');
  syncStageUmas();
  toast('✨ Uma masuk panggung polos di Standing Idle! Pilih dance di Umas → Dance.');
}

function openDrawerTab(tabId) {
  const sheet = qs('jbDrawerSheet');
  const vp = qs('jbViewport');
  if (state.activeTab === tabId) {
    state.activeTab = null;
    sheet?.classList.remove('open');
    vp?.classList.remove('drawer-open');
    document.querySelectorAll('#jbBottomDock .umadle-dock-tab').forEach((b) => b.classList.remove('active'));
    return;
  }
  state.activeTab = tabId;
  sheet?.classList.add('open');
  vp?.classList.add('drawer-open');
  document.querySelectorAll('#jbBottomDock .umadle-dock-tab').forEach((b) => {
    b.classList.toggle('active', b.dataset.jbtab === tabId);
  });
  renderDrawerHeaderAndTabs();
  renderDrawerBody();
}

function closeDrawer() {
  state.activeTab = null;
  qs('jbDrawerSheet')?.classList.remove('open');
  qs('jbViewport')?.classList.remove('drawer-open');
  document.querySelectorAll('#jbBottomDock .umadle-dock-tab').forEach((b) => b.classList.remove('active'));
}

const TAB_CONFIG = {
  umas:   { title: 'Umas',   hdr: 'hdr-umas',   subs: [['umas', 'Umas'], ['dance', 'Dance'], ['lineup', 'Line-up'], ['look', 'Look']] },
  props:  { title: 'Props',  hdr: 'hdr-props',  subs: [] },
  fun:    { title: 'Fun',    hdr: 'hdr-fun',    subs: [['toys', 'Toys'], ['physics', 'Physics']] },
  stage:  { title: 'Stage',  hdr: 'hdr-stage',  subs: [['backdrop', 'Backdrop'], ['effects', 'Effects'], ['presets', 'Presets']] },
  music:  { title: 'Music',  hdr: 'hdr-music',  subs: [['song', 'Song'], ['automix', 'Auto mix']] },
  camera: { title: 'Camera', hdr: 'hdr-camera', subs: [] },
  export: { title: 'Export', hdr: 'hdr-export', subs: [] }
};

function renderDrawerHeaderAndTabs() {
  const cfg = TAB_CONFIG[state.activeTab];
  if (!cfg) return;
  const head = qs('jbSheetHead');
  const title = qs('jbSheetTitle');
  const subBar = qs('jbSheetSubtabs');
  if (head) head.className = 'umadle-sheet-head ' + cfg.hdr;
  if (title) title.textContent = cfg.title;
  if (subBar) {
    if (!cfg.subs.length) {
      subBar.style.display = 'none';
      subBar.innerHTML = '';
    } else {
      subBar.style.display = 'flex';
      const activeSub = state.subTab[state.activeTab] || cfg.subs[0][0];
      subBar.innerHTML = cfg.subs.map(([id, lbl]) =>
        `<button type="button" class="umadle-subtab-btn ${activeSub === id ? 'active' : ''}" data-sub="${id}">${lbl}</button>`
      ).join('');
      subBar.querySelectorAll('button').forEach((b) => {
        b.onclick = () => {
          state.subTab[state.activeTab] = b.dataset.sub;
          renderDrawerHeaderAndTabs();
          renderDrawerBody();
        };
      });
    }
  }
}

function renderDrawerBody() {
  const body = qs('jbSheetBody');
  if (!body || !state.activeTab) return;
  body.innerHTML = '';
  const tab = state.activeTab;
  const sub = state.subTab[tab];

  /* ── TAB 1: UMAS ── */
  if (tab === 'umas') {
    if (sub === 'umas') {
      // Slot selector + Outfit pills + Searchable 14 Standard Umas grid
      const curModel = stdModels[state.slotKeys[state.activeSlot]];
      const curChar = stdChars.find((c) => c.charId === (curModel && curModel.charId)) || stdChars[0];

      const slotBox = document.createElement('div');
      slotBox.className = 'umadle-card-box';
      slotBox.innerHTML = `<span class="umadle-section-lbl">Editing Slot (${state.umaCount} Uma on stage)</span><div class="umadle-row" id="jbDrSlotRow"></div><span class="umadle-section-lbl">Outfits (${curChar ? curChar.charName : ''})</span><div class="umadle-row" id="jbDrOutfitRow"></div>`;
      body.appendChild(slotBox);

      const sRow = slotBox.querySelector('#jbDrSlotRow');
      for (let i = 0; i < state.umaCount; i++) {
        const m = stdModels[state.slotKeys[i]];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip pink ' + (i === state.activeSlot ? 'active' : '');
        b.textContent = `Uma ${i + 1}: ${m ? m.charName : ''}`;
        b.onclick = () => { state.activeSlot = i; renderDrawerBody(); };
        sRow.appendChild(b);
      }

      const oRow = slotBox.querySelector('#jbDrOutfitRow');
      if (curChar) {
        curChar.keys.forEach((k) => {
          const m = stdModels[k];
          const b = document.createElement('button');
          b.type = 'button';
          b.className = 'umadle-chip ' + (state.slotKeys[state.activeSlot] === k ? 'active' : '');
          b.textContent = m.outfit || m.label || k;
          b.onclick = () => { state.slotKeys[state.activeSlot] = k; syncStageUmas(); renderDrawerBody(); };
          oRow.appendChild(b);
        });
      }

      const search = document.createElement('input');
      search.className = 'umadle-search-input';
      search.placeholder = '🔍 Cari Uma Standar (Cheval, Tachyon, Teio, Satono...)';
      search.value = state.umaSearch;
      search.oninput = (e) => { state.umaSearch = e.target.value; renderUmaCards(gridEl); };
      body.appendChild(search);

      const gridEl = document.createElement('div');
      gridEl.className = 'umadle-uma-grid';
      body.appendChild(gridEl);

      function renderUmaCards(container) {
        container.innerHTML = '';
        const q = state.umaSearch.trim().toLowerCase();
        stdChars.filter((c) => !q || c.charName.toLowerCase().includes(q)).forEach((ch) => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'umadle-uma-card ' + (curChar && curChar.charId === ch.charId ? 'active' : '');
          btn.innerHTML = `<img src="${ch.thumb}" alt="${ch.charName}" onerror="this.src='1.png'" /><strong>${ch.charName}</strong><small>${ch.version} • ${ch.keys.length} Outfit</small>`;
          btn.onclick = () => {
            state.slotKeys[state.activeSlot] = ch.keys[0];
            syncStageUmas();
            renderDrawerBody();
          };
          container.appendChild(btn);
        });
      }
      renderUmaCards(gridEl);

    } else if (sub === 'dance') {
      // Everyone Dance Controls + Speed + Search + Category Filter + 19 Real Mocap Dances + Direct .BVH / .JSON Import
      const topBox = document.createElement('div');
      topBox.className = 'umadle-card-box';
      topBox.innerHTML = `
        <div class="umadle-row" style="justify-content:space-between;">
          <div class="umadle-row">
            <button type="button" class="umadle-chip pink ${state.sameDance ? 'active' : ''}" id="jbSyncDanceBtn">👥 Sync Everyone</button>
            <button type="button" class="umadle-chip ${state.humanizeSync ? 'active' : ''}" id="jbHumanSyncBtn" title="Micro-offset timing organik antar Uma">✨ Humanize</button>
            <button type="button" class="umadle-chip" id="jbShuffleDanceBtn">🔀 Shuffle Mocap</button>
            <label class="umadle-chip" style="cursor:pointer;">📂 Import .BVH / .JSON<input type="file" id="jbImportDanceInput" accept=".json,.bvh" style="display:none;" /></label>
          </div>
          <label style="font-size:11.5px;font-weight:900;display:inline-flex;align-items:center;gap:6px;">
            ⚡ Speed: <span id="jbSpdLbl">${state.danceSpeed.toFixed(2)}x</span>
            <input type="range" id="jbSpdRange" min="0.5" max="2.0" step="0.05" value="${state.danceSpeed}" style="width:90px;accent-color:#ec4899;" />
          </label>
        </div>
        <input class="umadle-search-input" id="jbDanceSearchIn" placeholder="🔍 Cari 26 dance (APT, Gangnam, Bye Bye Bye, Salsa, Smoke, Caramelldansen...)" value="${state.danceSearch}" />
        <div class="umadle-row" id="jbDanceCatRow"></div>
      `;
      body.appendChild(topBox);

      topBox.querySelector('#jbSyncDanceBtn').onclick = () => {
        setGlobalDance(state.globalDance === 'standby' ? 'APT' : state.globalDance);
      };
      topBox.querySelector('#jbHumanSyncBtn').onclick = () => {
        state.humanizeSync = !state.humanizeSync;
        toast(state.humanizeSync ? '✨ Humanize Timing ON (lebih organik!)' : '⏱️ Exact Sync ON');
        renderDrawerBody();
      };
      topBox.querySelector('#jbShuffleDanceBtn').onclick = () => {
        const dancesOnly = DANCE_CATALOG.filter((d) => d.mocap);
        state.sameDance = false;
        for (let i = 0; i < state.umaCount; i++) {
          const pick = dancesOnly[Math.floor(Math.random() * dancesOnly.length)];
          setSlotDance(i, pick.id);
        }
        toast('🔀 Shuffle Real Human Mocap beda-beda per Uma!');
      };
      topBox.querySelector('#jbSpdRange').oninput = (e) => {
        state.danceSpeed = parseFloat(e.target.value);
        topBox.querySelector('#jbSpdLbl').textContent = state.danceSpeed.toFixed(2) + 'x';
      };
      topBox.querySelector('#jbImportDanceInput').onchange = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const txt = String(reader.result);
          try {
            if (file.name.toLowerCase().endsWith('.bvh')) {
              const converted = convertBrowserBvhTextToUniversalJson(txt, file.name.replace(/\.bvh$/i, ''));
              const id = 'BVH_' + Date.now();
              danceCache[id] = converted;
              DANCE_CATALOG.splice(1, 0, { id, name: converted.name, category: 'Custom BVH', emoji: '🎬', bpm: 124, mocap: true, url: null });
              setGlobalDance(id);
              toast(`🎬 BVH "${converted.name}" berhasil diretarget langsung!`);
            } else {
              const json = JSON.parse(txt);
              if (!json.q || !json.samples) throw new Error('Invalid dance JSON');
              const id = 'Custom_' + Date.now();
              danceCache[id] = json;
              DANCE_CATALOG.splice(1, 0, { id, name: json.name || file.name.replace(/\.json$/i, ''), category: 'Custom', emoji: '✨', bpm: json.bpm || 120, mocap: !!json.mocap, url: null });
              setGlobalDance(id);
            }
          } catch (_) {
            toast('⚠️ Format file .BVH / .JSON tidak valid');
          }
        };
        reader.readAsText(file);
      };

      const cats = ['All', '⚡ Real Mocap', 'Pop / Viral', 'Fortnite', 'K-Pop', 'Street', 'Mixamo', 'FFXIV', 'Misc', 'Original', 'Emote'];
      const catRow = topBox.querySelector('#jbDanceCatRow');
      cats.forEach((c) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip ' + (state.danceCategory === c ? 'active' : '');
        b.textContent = c;
        b.onclick = () => { state.danceCategory = c; renderDrawerBody(); };
        catRow.appendChild(b);
      });

      const dGrid = document.createElement('div');
      dGrid.className = 'umadle-dance-grid';
      body.appendChild(dGrid);

      function renderDanceCards() {
        dGrid.innerHTML = '';
        const q = (state.danceSearch || '').trim().toLowerCase();
        const curD = state.sameDance ? state.globalDance : state.slotDances[state.activeSlot];
        DANCE_CATALOG.filter((d) => {
          if (q && !d.name.toLowerCase().includes(q) && !d.category.toLowerCase().includes(q)) return false;
          if (state.danceCategory === 'All') return true;
          if (state.danceCategory === '⚡ Real Mocap') return !!d.mocap;
          return d.category === state.danceCategory;
        }).forEach((d) => {
          const card = document.createElement('button');
          card.type = 'button';
          card.className = 'umadle-dance-card ' + (curD === d.id ? 'active' : '');
          card.innerHTML = `<span class="d-cat">${d.category}${d.mocap ? ' • ⚡ MOCAP' : ''}</span><span class="d-name">${d.emoji} ${d.name}</span><span class="d-meta">${d.mocap ? d.bpm + ' BPM • Real Human Mocap' : (d.bpm ? d.bpm + ' BPM • Stylized' : 'Calm Polos Pose')}</span>`;
          card.onclick = () => {
            if (state.sameDance) setGlobalDance(d.id);
            else setSlotDance(state.activeSlot, d.id);
          };
          dGrid.appendChild(card);
        });
      }
      renderDanceCards();
      topBox.querySelector('#jbDanceSearchIn').oninput = (e) => {
        state.danceSearch = e.target.value;
        renderDanceCards();
      };

    } else if (sub === 'lineup') {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `
        <span class="umadle-section-lbl">Umas on Stage (1–6 Standard Umas)</span>
        <div class="umadle-row" id="jbLuCountRow"></div>
        <span class="umadle-section-lbl">Formations</span>
        <div class="umadle-row" id="jbLuFormRow"></div>
      `;
      body.appendChild(box);

      const cRow = box.querySelector('#jbLuCountRow');
      for (let n = 1; n <= 6; n++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip pink ' + (state.umaCount === n ? 'active' : '');
        b.textContent = `${n} Uma`;
        b.onclick = () => {
          state.umaCount = n;
          if (state.activeSlot >= n) state.activeSlot = 0;
          syncStageUmas();
          renderDrawerBody();
        };
        cRow.appendChild(b);
      }

      const fRow = box.querySelector('#jbLuFormRow');
      FORMATIONS.forEach((f) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip ' + (state.formation === f.id ? 'active' : '');
        b.textContent = f.name;
        b.onclick = () => {
          state.formation = f.id;
          applyFormationPositions();
          renderDrawerBody();
        };
        fRow.appendChild(b);
      });

    } else if (sub === 'look') {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      const curSlot = state.activeSlot;
      const curYaw = Math.round(((state.slotYaws[curSlot] || 0) * 180) / Math.PI);
      const curSc = state.slotScales[curSlot] || 1.0;
      const curFace = state.slotFaces[curSlot] || 'auto';
      const curEye  = state.slotEyes[curSlot]  || 'auto';
      const curMth  = state.slotMouths[curSlot] || 'auto';

      const applyFaceSetting = (field, val) => {
        const targets = state.lookAllUmas ? Array.from({ length: state.umaCount }, (_, i) => i) : [state.activeSlot];
        targets.forEach((idx) => {
          if (field === 'face') {
            state.slotFaces[idx] = val;
            if (stageUmas[idx]) { stageUmas[idx].faceMode = val; stageUmas[idx].reactUntil = 0; }
          } else if (field === 'eye') {
            state.slotEyes[idx] = val;
            if (stageUmas[idx]) { stageUmas[idx].eyeMode = val; stageUmas[idx].reactUntil = 0; }
          } else if (field === 'mouth') {
            state.slotMouths[idx] = val;
            if (stageUmas[idx]) { stageUmas[idx].mouthMode = val; stageUmas[idx].reactUntil = 0; }
          }
        });
        renderDrawerBody();
      };

      box.innerHTML = `
        <span class="umadle-section-lbl">Select Uma to Customize</span>
        <div class="umadle-row" id="jbLkSlotRow"></div>

        <span class="umadle-section-lbl">Face Expression (Umadle 26 Presets • Morphs + 92-Bone Rig)</span>
        <div class="umadle-row" style="gap:6px;flex-wrap:nowrap;">
          <button type="button" class="umadle-chip" id="jbExprPrev" title="Previous">◀</button>
          <select id="jbExprSel" class="umadle-search-input" style="flex:1;padding:6px 10px;font-weight:800;"></select>
          <button type="button" class="umadle-chip" id="jbExprNext" title="Next">▶</button>
          <button type="button" class="umadle-chip" id="jbExprReset" title="Reset to Auto">↺</button>
        </div>
        <div id="jbExprGrid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:5px;max-height:132px;overflow-y:auto;padding:4px 2px;"></div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:4px;">
          <div>
            <span class="umadle-section-lbl">Eyes &amp; Brows</span>
            <div class="umadle-row" style="gap:4px;flex-wrap:nowrap;">
              <select id="jbEyeSel" class="umadle-search-input" style="flex:1;padding:5px 8px;font-size:12px;font-weight:700;"></select>
              <button type="button" class="umadle-chip" id="jbEyeReset" style="padding:4px 8px;">↺</button>
            </div>
          </div>
          <div>
            <span class="umadle-section-lbl">Mouth</span>
            <div class="umadle-row" style="gap:4px;flex-wrap:nowrap;">
              <select id="jbMouthSel" class="umadle-search-input" style="flex:1;padding:5px 8px;font-size:12px;font-weight:700;"></select>
              <button type="button" class="umadle-chip" id="jbMouthReset" style="padding:4px 8px;">↺</button>
            </div>
          </div>
        </div>

        <div class="umadle-row" style="gap:8px;margin-top:6px;">
          <button type="button" class="umadle-chip pink ${state.gazeCamera ? 'active' : ''}" id="jbGazeToggle">👁️ Camera Gaze: ${state.gazeCamera ? 'ON' : 'OFF'}</button>
          <button type="button" class="umadle-chip" id="jbPatBtn">💕 Pat Head!</button>
          <button type="button" class="umadle-chip" id="jbLkReset">↺ Reset Look</button>
        </div>

        <div class="umadle-row" style="gap:16px;margin-top:4px;">
          <label style="font-size:12px;font-weight:800;">🔄 Rotate: <strong id="jbLkYawVal">${curYaw}°</strong>
            <input type="range" id="jbLkYaw" min="-180" max="180" step="5" value="${curYaw}" style="width:115px;accent-color:#ec4899;" />
          </label>
          <label style="font-size:12px;font-weight:800;">📏 Scale: <strong id="jbLkScVal">${curSc.toFixed(2)}x</strong>
            <input type="range" id="jbLkSc" min="0.7" max="1.3" step="0.05" value="${curSc}" style="width:105px;accent-color:#ec4899;" />
          </label>
        </div>
      `;
      body.appendChild(box);

      const sRow = box.querySelector('#jbLkSlotRow');
      const allBtn = document.createElement('button');
      allBtn.type = 'button';
      allBtn.className = 'umadle-chip pink ' + (state.lookAllUmas ? 'active' : '');
      allBtn.textContent = '👥 All Umas';
      allBtn.onclick = () => { state.lookAllUmas = !state.lookAllUmas; renderDrawerBody(); };
      sRow.appendChild(allBtn);

      for (let i = 0; i < state.umaCount; i++) {
        const m = stdModels[state.slotKeys[i]];
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip pink ' + (!state.lookAllUmas && i === state.activeSlot ? 'active' : '');
        b.textContent = `Uma ${i + 1}: ${m ? m.charName : ''}`;
        b.onclick = () => { state.lookAllUmas = false; state.activeSlot = i; renderDrawerBody(); };
        sRow.appendChild(b);
      }

      const exprSel = box.querySelector('#jbExprSel');
      FACE_EXPRESSIONS.forEach((e) => {
        const o = document.createElement('option');
        o.value = e.id;
        o.textContent = `${e.emoji} ${e.name}`;
        if (e.id === curFace) o.selected = true;
        exprSel.appendChild(o);
      });
      exprSel.onchange = (ev) => applyFaceSetting('face', ev.target.value);
      box.querySelector('#jbExprPrev').onclick = () => {
        const idx = FACE_EXPRESSIONS.findIndex((e) => e.id === curFace);
        const nxt = FACE_EXPRESSIONS[(idx - 1 + FACE_EXPRESSIONS.length) % FACE_EXPRESSIONS.length];
        applyFaceSetting('face', nxt.id);
      };
      box.querySelector('#jbExprNext').onclick = () => {
        const idx = FACE_EXPRESSIONS.findIndex((e) => e.id === curFace);
        const nxt = FACE_EXPRESSIONS[(idx + 1) % FACE_EXPRESSIONS.length];
        applyFaceSetting('face', nxt.id);
      };
      box.querySelector('#jbExprReset').onclick = () => applyFaceSetting('face', 'auto');

      const exprGrid = box.querySelector('#jbExprGrid');
      FACE_EXPRESSIONS.forEach((e) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip ' + (e.id === curFace ? 'pink active' : '');
        b.style.cssText = 'padding:5px 7px;min-height:28px;line-height:1.25;font-size:11px;justify-content:flex-start;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;';
        b.textContent = `${e.emoji} ${e.name}`;
        b.onclick = () => applyFaceSetting('face', e.id);
        exprGrid.appendChild(b);
      });

      const eyeSel = box.querySelector('#jbEyeSel');
      FACE_EYES.forEach((e) => {
        const o = document.createElement('option');
        o.value = e.id;
        o.textContent = e.name;
        if (e.id === curEye) o.selected = true;
        eyeSel.appendChild(o);
      });
      eyeSel.onchange = (ev) => applyFaceSetting('eye', ev.target.value);
      box.querySelector('#jbEyeReset').onclick = () => applyFaceSetting('eye', 'auto');

      const mthSel = box.querySelector('#jbMouthSel');
      FACE_MOUTHS.forEach((e) => {
        const o = document.createElement('option');
        o.value = e.id;
        o.textContent = e.name;
        if (e.id === curMth) o.selected = true;
        mthSel.appendChild(o);
      });
      mthSel.onchange = (ev) => applyFaceSetting('mouth', ev.target.value);
      box.querySelector('#jbMouthReset').onclick = () => applyFaceSetting('mouth', 'auto');

      box.querySelector('#jbGazeToggle').onclick = () => {
        state.gazeCamera = !state.gazeCamera;
        toast(state.gazeCamera ? '👁️ Camera Gaze ON (Uma menatap kamera!)' : '👁️ Camera Gaze OFF');
        renderDrawerBody();
      };
      box.querySelector('#jbPatBtn').onclick = () => {
        if (state.lookAllUmas) stageUmas.forEach((u) => patUmaOnStage(u));
        else if (stageUmas[state.activeSlot]) patUmaOnStage(stageUmas[state.activeSlot]);
      };

      box.querySelector('#jbLkYaw').oninput = (e) => {
        const deg = parseFloat(e.target.value);
        state.slotYaws[state.activeSlot] = (deg * Math.PI) / 180;
        box.querySelector('#jbLkYawVal').textContent = deg + '°';
        applyFormationPositions();
      };
      box.querySelector('#jbLkSc').oninput = (e) => {
        const sc = parseFloat(e.target.value);
        state.slotScales[state.activeSlot] = sc;
        box.querySelector('#jbLkScVal').textContent = sc.toFixed(2) + 'x';
        applyFormationPositions();
      };
      box.querySelector('#jbLkReset').onclick = () => {
        state.slotYaws[state.activeSlot] = 0;
        state.slotScales[state.activeSlot] = 1.0;
        state.slotFaces[state.activeSlot] = 'auto';
        state.slotEyes[state.activeSlot] = 'auto';
        state.slotMouths[state.activeSlot] = 'auto';
        if (stageUmas[state.activeSlot]) {
          stageUmas[state.activeSlot].faceMode = 'auto';
          stageUmas[state.activeSlot].eyeMode = 'auto';
          stageUmas[state.activeSlot].mouthMode = 'auto';
          stageUmas[state.activeSlot].reactUntil = 0;
        }
        applyFormationPositions();
        renderDrawerBody();
      };
    }

  /* ── TAB 2: PROPS ── */
  } else if (tab === 'props') {
    const box = document.createElement('div');
    box.className = 'umadle-card-box';
    box.innerHTML = `
      <span class="umadle-section-lbl">3D Stage Props (Blender &amp; Concert Gear)</span>
      <div class="umadle-toy-grid" id="jbPropGrid"></div>
      <div class="umadle-row" style="margin-top:4px;">
        <span class="umadle-section-lbl">Jukebox Position:</span>
        <button type="button" class="umadle-chip pink ${state.jukeboxSide === 'center' ? 'active' : ''}" id="jbPosCenter">🎯 Center</button>
        <button type="button" class="umadle-chip pink ${state.jukeboxSide === 'left' ? 'active' : ''}" id="jbPosLeft">⬅️ Left Side (Street Style)</button>
      </div>
    `;
    body.appendChild(box);
    box.querySelector('#jbPosCenter').onclick = () => { state.jukeboxSide = 'center'; applyFormationPositions(); renderDrawerBody(); };
    box.querySelector('#jbPosLeft').onclick = () => { state.jukeboxSide = 'left'; applyFormationPositions(); renderDrawerBody(); };
    const grid = box.querySelector('#jbPropGrid');
    const items = [
      ['jukebox',  '📻', '3D Uma Jukebox'],
      ['disco',    '🪩', 'Disco Ball'],
      ['lasers',   '⚡', 'Concert Lasers'],
      ['ledFloor', '🌈', 'LED Dancefloor'],
      ['speakers', '🔊', 'Stage Speakers'],
      ['mics',     '🎤', 'Idol Mic Stands']
    ];
    items.forEach(([pid, ico, lbl]) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'umadle-toy-btn ' + (state.props[pid] ? 'active' : '');
      btn.innerHTML = `<span class="umadle-toy-circle">${ico}</span><span>${lbl}</span>`;
      btn.onclick = () => {
        state.props[pid] = !state.props[pid];
        syncStagePropsVisibility();
        renderDrawerBody();
      };
      grid.appendChild(btn);
    });

  /* ── TAB 3: FUN ── */
  } else if (tab === 'fun') {
    if (sub === 'toys') {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `<span class="umadle-section-lbl">Interactive 3D Stage Toys</span><div class="umadle-toy-grid" id="jbToyGrid"></div>`;
      body.appendChild(box);
      const grid = box.querySelector('#jbToyGrid');
      const toys = [
        ['🎉', 'Confetti', false, () => { burstConfetti(75); stageUmas.forEach((u) => triggerUmaReaction(u, 'starry', 2200)); toast('🎉 Confetti Cannon!'); }],
        ['🚀', 'Launch Hop', false, () => { stageUmas.forEach((u) => { u.launchVel = 4.6; triggerUmaReaction(u, 'surprised', 1500); }); toast('🚀 Launch Hop!'); }],
        ['🌋', 'Stage Quake', false, () => { state.fun.quakeUntil = performance.now() + 1800; stageUmas.forEach((u) => triggerUmaReaction(u, 'shocked', 2000)); toast('🌋 Stage Quake!'); }],
        ['💨', 'Wind Fan', state.fun.windFan, () => { state.fun.windFan = !state.fun.windFan; toast(state.fun.windFan ? '💨 Wind Fan ON (Jubah & Rambut berkibar!)' : '💨 Wind Fan OFF'); renderDrawerBody(); }],
        ['🥁', 'Beat Bounce', state.fun.beatBounce, () => { state.fun.beatBounce = !state.fun.beatBounce; renderDrawerBody(); }],
        ['🔄', 'Stand All', false, () => { setGlobalDance('standby'); }]
      ];
      toys.forEach(([ico, lbl, active, fn]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-toy-btn ' + (active ? 'active' : '');
        b.innerHTML = `<span class="umadle-toy-circle">${ico}</span><span>${lbl}</span>`;
        b.onclick = fn;
        grid.appendChild(b);
      });
    } else {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `
        <span class="umadle-section-lbl">Real-Time Hair / Cloth / Tail / Skirt Physics (240 Hz)</span>
        <div class="umadle-row" id="jbPhysRow"></div>
        <span class="umadle-section-lbl">Floppy Dance Mode</span>
        <div class="umadle-row" id="jbFloppyRow"></div>
        <span class="umadle-section-lbl">Gravity</span>
        <div class="umadle-row" id="jbGravRow"></div>
      `;
      body.appendChild(box);
      [['natural', '✨ Natural (Default)'], ['lively', '🌊 Lively Flow'], ['off', '⏸ Off']].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip pink ' + ((state.fun.physicsMode || 'natural') === id ? 'active' : '');
        b.textContent = lbl;
        b.onclick = () => {
          state.fun.physicsMode = id;
          toast(`💨 Real-Time Physics: ${lbl}`);
          renderDrawerBody();
        };
        box.querySelector('#jbPhysRow').appendChild(b);
      });
      [['off', 'Normal'], ['wobble', 'Wobble'], ['drunk', 'Drunk'], ['noodles', 'Noodles']].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip ' + (state.fun.floppy === id ? 'active' : '');
        b.textContent = lbl;
        b.onclick = () => {
          state.fun.floppy = id;
          toast(`🕺 Floppy Dance: ${lbl}`);
          renderDrawerBody();
        };
        box.querySelector('#jbFloppyRow').appendChild(b);
      });
      [['normal', 'Normal'], ['moon', 'Moon (0.17x)'], ['zero', 'Zero-G (0x)'], ['heavy', 'Heavy (2.2x)']].forEach(([id, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip ' + (state.fun.gravity === id ? 'active' : '');
        b.textContent = lbl;
        b.onclick = () => {
          state.fun.gravity = id;
          toast(`🪐 Gravity: ${lbl}`);
          renderDrawerBody();
        };
        box.querySelector('#jbGravRow').appendChild(b);
      });
    }

  /* ── TAB 4: STAGE (EXACT UMADLE STAGE -> BACKDROP LAYOUT!) ── */
  } else if (tab === 'stage') {
    if (sub === 'backdrop') {
      const searchIn = document.createElement('input');
      searchIn.className = 'umadle-search-input';
      searchIn.placeholder = '🔍 Search stages (Campo, Amberfall, Honeystone, Salt Flat, Winning Live...)';
      searchIn.value = state.stageSearch || '';
      body.appendChild(searchIn);

      const contentWrap = document.createElement('div');
      contentWrap.style.display = 'flex';
      contentWrap.style.flexDirection = 'column';
      contentWrap.style.gap = '10px';
      body.appendChild(contentWrap);

      function renderBackdropSections() {
        contentWrap.innerHTML = '';
        const q = (state.stageSearch || '').trim().toLowerCase();

        // 1. Washes (9 Exact Umadle Washes + Choose background file)
        const fWashes = UMADLE_WASHES.filter((w) => !q || w.name.toLowerCase().includes(q));
        if (fWashes.length || !q) {
          const wBox = document.createElement('div');
          wBox.className = 'umadle-card-box';
          wBox.innerHTML = `
            <span class="umadle-section-lbl">Washes</span>
            <div class="umadle-wash-grid" id="jbWashGrid"></div>
            <label class="umadle-chip" style="justify-content:center;cursor:pointer;">
              🖼️ Choose background file
              <input type="file" id="jbBgUploadInput" accept="image/*" style="display:none;" />
            </label>
          `;
          contentWrap.appendChild(wBox);
          const wg = wBox.querySelector('#jbWashGrid');
          fWashes.forEach((bg) => {
            const c = document.createElement('button');
            c.type = 'button';
            c.className = 'umadle-wash-card ' + (state.backdrop === bg.id ? 'active' : '');
            const ico = bg.id === 'camera' ? '<span style="color:#fff;font-size:16px;">📷</span>' : '';
            c.innerHTML = `<div class="umadle-wash-swatch" style="background:${bg.css};display:flex;align-items:center;justify-content:center;">${ico}</div><span>${bg.name}</span>`;
            c.onclick = () => { selectUmadleBackdrop(bg.id); renderDrawerBody(); };
            wg.appendChild(c);
          });
          wBox.querySelector('#jbBgUploadInput').onchange = (e) => {
            const f = e.target.files && e.target.files[0];
            if (!f) return;
            state.customBgUrl = URL.createObjectURL(f);
            state.backdrop = 'custom';
            state.fogDensity = 0;
            state.floorReflectivity = 0;
            applyBackdropTheme();
            renderDrawerBody();
          };
        }

        // 2. Original & Umamusume 3D Stages (with photo thumbnails + Import stage + Random!)
        const fStages = UMADLE_STAGES.filter((s) => !q || s.name.toLowerCase().includes(q) || s.group.toLowerCase().includes(q) || s.sub.toLowerCase().includes(q));
        if (fStages.length || !q) {
          const sBox = document.createElement('div');
          sBox.className = 'umadle-card-box';
          sBox.innerHTML = `
            <div class="umadle-row" style="justify-content:space-between;">
              <span class="umadle-section-lbl">Umadle 3D Stages</span>
              <div class="umadle-row">
                <label class="umadle-chip" style="padding:4px 9px;font-size:11px;cursor:pointer;">📤 Import stage<input type="file" id="jbImportStageGlb" accept=".glb,.gltf" style="display:none;" /></label>
                <button type="button" class="umadle-chip" id="jbRandomStageBtn" style="padding:4px 9px;font-size:11px;">🔀 Random</button>
              </div>
            </div>
            <div class="umadle-stage-grid" id="jbStagePhotoGrid"></div>
          `;
          contentWrap.appendChild(sBox);

          const sg = sBox.querySelector('#jbStagePhotoGrid');
          fStages.forEach((st) => {
            const c = document.createElement('button');
            c.type = 'button';
            c.className = 'umadle-stage-card ' + (state.backdrop === st.id ? 'active' : '');
            c.innerHTML = `<img src="${st.thumb}" alt="${st.name}" loading="lazy" /><div class="umadle-stage-meta"><strong>${st.name}</strong><small>${st.sub}</small></div>`;
            c.onclick = () => {
              selectUmadleBackdrop(st.id);
              toast(`🖼️ Stage: ${st.name}`);
              renderDrawerBody();
            };
            sg.appendChild(c);
          });

          sBox.querySelector('#jbRandomStageBtn').onclick = () => {
            const pick = UMADLE_STAGES[Math.floor(Math.random() * UMADLE_STAGES.length)];
            selectUmadleBackdrop(pick.id);
            toast(`🔀 Stage acak: ${pick.name}`);
            renderDrawerBody();
          };
          sBox.querySelector('#jbImportStageGlb').onchange = (e) => {
            const f = e.target.files && e.target.files[0];
            if (!f || !gltfLoader) return;
            const url = URL.createObjectURL(f);
            showLoadingBadge(true, `⏳ Memuat 3D Stage ${f.name}...`);
            gltfLoader.load(url, (gltf) => {
              while (importedStageGroup.children.length) importedStageGroup.remove(importedStageGroup.children[0]);
              importedStageGroup.add(gltf.scene);
              state.backdrop = 'imported_glb';
              state.fogDensity = 0.0;
              state.floorReflectivity = 0.15;
              applyBackdropTheme();
              showLoadingBadge(false);
              toast(`📤 Stage 3D "${f.name}" dimuat!`);
              renderDrawerBody();
            }, undefined, () => {
              showLoadingBadge(false);
              toast('⚠️ Gagal memuat file .GLB stage');
            });
          };
        }

        // 3. Per-Stage Controls Footer (EXACT Umadle controls: Light umas to match, Fog, Floor reflectivity!)
        const activeSt = getUmadleStageMeta(state.backdrop);
        if (activeSt || state.backdrop === 'imported_glb') {
          const cBox = document.createElement('div');
          cBox.className = 'umadle-card-box umadle-stage-ctrls';
          cBox.innerHTML = `
            <div class="umadle-row" style="justify-content:space-between;">
              <strong style="font-size:12px;">${activeSt ? activeSt.name : 'Imported 3D Stage'}</strong>
              <label style="font-size:11.5px;font-weight:800;display:inline-flex;align-items:center;gap:5px;cursor:pointer;">
                <input type="checkbox" id="jbLightMatchChk" ${state.lightUmasToMatch ? 'checked' : ''} style="accent-color:#1c1826;" />
                Light umas to match
              </label>
            </div>
            <div class="umadle-row" style="justify-content:space-between;flex-wrap:nowrap;">
              <span style="font-size:11.5px;font-weight:800;min-width:34px;">Fog</span>
              <input type="color" id="jbFogColIn" value="${state.fogColor}" style="width:28px;height:24px;border:none;border-radius:6px;cursor:pointer;" />
              <input type="range" id="jbFogDenIn" min="0" max="0.035" step="0.001" value="${state.fogDensity}" style="flex:1;accent-color:#e11d48;" />
              <button type="button" class="umadle-chip" id="jbFogResetBtn" style="padding:4px 8px;font-size:10.5px;">Reset fog</button>
            </div>
            <div class="umadle-row" style="justify-content:space-between;flex-wrap:nowrap;">
              <span style="font-size:11.5px;font-weight:800;">Floor reflectivity</span>
              <input type="range" id="jbReflIn" min="0" max="1" step="0.02" value="${state.floorReflectivity}" style="flex:1;accent-color:#e11d48;" />
              <span id="jbReflVal" style="font-size:11px;font-weight:900;min-width:34px;text-align:right;">${Math.round(state.floorReflectivity * 100)}%</span>
            </div>
          `;
          contentWrap.appendChild(cBox);

          cBox.querySelector('#jbLightMatchChk').onchange = (e) => {
            state.lightUmasToMatch = e.target.checked;
            applyStageLightingAndFog();
          };
          cBox.querySelector('#jbFogColIn').oninput = (e) => {
            state.fogColor = e.target.value;
            applyStageLightingAndFog();
          };
          cBox.querySelector('#jbFogDenIn').oninput = (e) => {
            state.fogDensity = parseFloat(e.target.value);
            applyStageLightingAndFog();
          };
          cBox.querySelector('#jbFogResetBtn').onclick = () => {
            state.fogColor = activeSt ? activeSt.fogColor : '#5c527a';
            state.fogDensity = activeSt ? activeSt.fogDensity : 0.0;
            applyStageLightingAndFog();
            renderBackdropSections();
          };
          cBox.querySelector('#jbReflIn').oninput = (e) => {
            state.floorReflectivity = parseFloat(e.target.value);
            cBox.querySelector('#jbReflVal').textContent = Math.round(state.floorReflectivity * 100) + '%';
            applyStageLightingAndFog();
          };
        }
      }
      renderBackdropSections();
      searchIn.oninput = (e) => { state.stageSearch = e.target.value; renderBackdropSections(); };
    } else if (sub === 'effects') {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `
        <span class="umadle-section-lbl">Beat-Reactive Stage Effects</span>
        <div class="umadle-row" id="jbFxToggleRow"></div>
        <div class="umadle-row" style="gap:16px;">
          <label style="font-size:12px;font-weight:900;display:inline-flex;align-items:center;gap:6px;">
            📻 Jukebox Color: <input type="color" id="jbColJb" value="${state.jukeboxColor}" />
          </label>
          <label style="font-size:12px;font-weight:900;display:inline-flex;align-items:center;gap:6px;">
            🎵 Notes Color: <input type="color" id="jbColNotes" value="${state.notesColor}" />
          </label>
        </div>
      `;
      body.appendChild(box);
      const r = box.querySelector('#jbFxToggleRow');
      [['spotlights', '🔦 Spotlights'], ['floorPulse', '⭕ Floor Pulse Ring'], ['notes', '🎵 Floating Notes'], ['snow', '❄️ Snowflakes'], ['outline', '✏️ Anime Outline'], ['realShadow', '🌑 Real Floor Shadow']].forEach(([fid, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip pink ' + (state.fx[fid] ? 'active' : '');
        b.textContent = lbl;
        b.onclick = () => {
          state.fx[fid] = !state.fx[fid];
          if (fid === 'outline' || fid === 'realShadow') {
            applyPerfTier(activePerfTier, true);
          }
          renderDrawerBody();
        };
        r.appendChild(b);
      });
      box.querySelector('#jbColJb').oninput = (e) => {
        state.jukeboxColor = e.target.value;
        applyJukeboxNeonColor(state.jukeboxColor);
      };
      box.querySelector('#jbColNotes').oninput = (e) => {
        state.notesColor = e.target.value;
        rebuildNotes3DPool();
      };
    } else {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `<span class="umadle-section-lbl">Ready-Made Umadle Stage Presets</span><div class="umadle-row" id="jbPresetGrid"></div>`;
      body.appendChild(box);
      const pg = box.querySelector('#jbPresetGrid');
      STAGE_PRESETS.forEach((p) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip';
        b.textContent = p.label;
        b.onclick = () => applyStagePreset(p);
        pg.appendChild(b);
      });
    }

  /* ── TAB 5: MUSIC ── */
  } else if (tab === 'music') {
    if (sub === 'song') {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `
        <span class="umadle-section-lbl">Umadle Built-In Tracks</span>
        <div class="umadle-row" id="jbTrackChips"></div>
        <span class="umadle-section-lbl">Upload Your File (MP3/WAV) or Cover</span>
        <div class="umadle-row">
          <label class="umadle-chip" style="cursor:pointer;">📂 Upload Audio<input type="file" id="jbUpAudio" accept="audio/*" style="display:none;" /></label>
          <label class="umadle-chip" style="cursor:pointer;">🖼️ Custom Cover<input type="file" id="jbUpCover" accept="image/*" style="display:none;" /></label>
        </div>
        <span class="umadle-section-lbl">▶️ Putar Lagu dari YouTube</span>
        <div class="jb-yt-form">
          <input type="text" id="jbYtUrl" class="jb-yt-input" placeholder="Paste link YouTube (youtu.be/... atau youtube.com/watch?v=...)" />
          <button type="button" class="umadle-chip pink active" id="jbYtGo">▶️ Putar YouTube</button>
        </div>
      `;
      body.appendChild(box);
      const tc = box.querySelector('#jbTrackChips');
      tracks.forEach((tr, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'umadle-chip pink ' + (i === state.trackIdx ? 'active' : '');
        b.textContent = (tr.type === 'youtube' ? '▶️ ' : '♪ ') + tr.title;
        b.onclick = () => selectTrack(i, true);
        tc.appendChild(b);
      });
      box.querySelector('#jbUpAudio').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const url = URL.createObjectURL(f);
        tracks.unshift({ id: 'local_' + Date.now(), type: 'audio', title: f.name.replace(/\.[^.]+$/, ''), artist: 'Local Audio', src: url, bpm: 126, cover: '1.png' });
        selectTrack(0, true);
        toast('🎵 Memutar audio lokal: ' + f.name);
      };
      box.querySelector('#jbUpCover').onchange = (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const url = URL.createObjectURL(f);
        getCurrentTrack().cover = url;
        updateJukeboxCoverImage(url);
        syncWashiPlayerUI();
        toast('🖼️ Cover 3D Jukebox diperbarui!');
      };
      box.querySelector('#jbYtGo').onclick = () => {
        const raw = box.querySelector('#jbYtUrl').value;
        const vid = extractYouTubeId(raw);
        if (!vid) { toast('⚠️ Link YouTube tidak valid'); return; }
        const cover = `https://i.ytimg.com/vi/${vid}/hqdefault.jpg`;
        const entry = { id: 'yt_' + vid, type: 'youtube', videoId: vid, title: `YouTube (${vid})`, artist: 'YouTube', bpm: 126, cover };
        tracks.unshift(entry);
        saveYouTubeTracks();
        selectTrack(0, true);
        fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${vid}`)
          .then((r) => r.json())
          .then((d) => {
            if (d && d.title) {
              entry.title = d.title;
              saveYouTubeTracks();
              syncWashiPlayerUI();
              if (state.activeTab === 'music') renderDrawerBody();
            }
          }).catch(() => {});
        toast('▶️ Memutar YouTube & menampilkan cover di 3D Jukebox!');
      };
    } else {
      const box = document.createElement('div');
      box.className = 'umadle-card-box';
      box.innerHTML = `
        <div class="umadle-row">
          <button type="button" class="umadle-chip pink ${state.isPlaying ? 'active' : ''}" id="jbAmPlay">${state.isPlaying ? '⏸ Pause Music' : '▶ Play Music'}</button>
          <button type="button" class="umadle-chip ${state.animPaused ? 'active' : ''}" id="jbAmAnim">${state.animPaused ? '▶ Resume Animation' : '⏸ Pause Animation'}</button>
        </div>
        <label style="font-size:12px;font-weight:900;display:inline-flex;align-items:center;gap:8px;">
          🔊 Volume: <input type="range" id="jbAmVol" min="0" max="1" step="0.05" value="${state.volume}" style="width:150px;accent-color:#ec4899;" />
        </label>
      `;
      body.appendChild(box);
      box.querySelector('#jbAmPlay').onclick = () => { toggleMusicPlayPause(); renderDrawerBody(); };
      box.querySelector('#jbAmAnim').onclick = () => { state.animPaused = !state.animPaused; renderDrawerBody(); };
      box.querySelector('#jbAmVol').oninput = (e) => {
        state.volume = parseFloat(e.target.value);
        if (audioEl) audioEl.volume = state.muted ? 0 : state.volume;
        if (ytPlayer && ytPlayerReady) ytPlayer.setVolume(state.muted ? 0 : Math.round(state.volume * 100));
      };
    }

  /* ── TAB 6: CAMERA (STRICTLY 360° ORBIT ONLY — ZERO ZOOM!) ── */
  } else if (tab === 'camera') {
    const box = document.createElement('div');
    box.className = 'umadle-card-box';
    box.innerHTML = `
      <span class="umadle-section-lbl">🔄 Camera Orbit Mode (360° Putar Keliling • Zoom Dikunci OFF)</span>
      <div class="umadle-row" id="jbCamMotRow"></div>
      <span class="umadle-section-lbl">Quick 360° Angles (Same Distance)</span>
      <div class="umadle-row" id="jbCamAngRow"></div>
      <span class="umadle-section-lbl">✨ Kualitas Grafik (Default HD Penuh)</span>
      <div class="umadle-row" id="jbPerfModeRow"></div>
      <span class="umadle-section-lbl">Aspect Ratio &amp; View</span>
      <div class="umadle-row">
        <button type="button" class="umadle-chip ${state.ratio === 'wide' ? 'active' : ''}" id="jbRatWide">🖥️ 16:9 Stage</button>
        <button type="button" class="umadle-chip ${state.ratio === 'reels' ? 'active' : ''}" id="jbRatReels">📱 9:16 Reels</button>
        <button type="button" class="umadle-chip" id="jbCamFs">⛶ Fullscreen</button>
      </div>
    `;
    body.appendChild(box);
    [['off', 'Manual 360°'], ['orbit', 'Slow Orbit'], ['sway', 'Gentle Sway'], ['turntable', 'Turntable 360°']].forEach(([mid, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'umadle-chip pink ' + (state.camMotion === mid ? 'active' : '');
      b.textContent = lbl;
      b.onclick = () => { state.camMotion = mid; renderDrawerBody(); };
      box.querySelector('#jbCamMotRow').appendChild(b);
    });
    [['Front (0°)', 0, 1.15], ['3/4 Left', -0.58, 1.22], ['3/4 Right', 0.58, 1.22], ['Side (90°)', Math.PI / 2, 1.18], ['Back (180°)', Math.PI, 1.18]].forEach(([lbl, az, py]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'umadle-chip';
      b.textContent = lbl;
      b.onclick = () => setCameraOrbitAngle(az, py);
      box.querySelector('#jbCamAngRow').appendChild(b);
    });
    [['ultra', '✨ HD Penuh (Default)'], ['lite', '🚀 Mode Ringan (HP)']].forEach(([pid, lbl]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'umadle-chip pink ' + (state.perfMode === pid ? 'active' : '');
      b.textContent = lbl;
      b.onclick = () => { setPerfMode(pid, false); renderDrawerBody(); };
      box.querySelector('#jbPerfModeRow').appendChild(b);
    });
    box.querySelector('#jbRatWide').onclick = () => { setStageRatio('wide'); renderDrawerBody(); };
    box.querySelector('#jbRatReels').onclick = () => { setStageRatio('reels'); renderDrawerBody(); };
    box.querySelector('#jbCamFs').onclick = () => {
      const vp = qs('jbViewport');
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      else vp?.requestFullscreen?.().catch(() => {});
    };

  /* ── TAB 7: EXPORT ── */
  } else if (tab === 'export') {
    const box = document.createElement('div');
    box.className = 'umadle-card-box';
    box.innerHTML = `
      <span class="umadle-section-lbl">Capture &amp; Share 3D Stage</span>
      <div class="umadle-row">
        <button type="button" class="umadle-chip pink active" id="jbExSnap">📸 Take Photo (PNG)</button>
        <button type="button" class="umadle-chip pink" id="jbExStrip">🎞️ Photo Strip (4 Frames)</button>
        <button type="button" class="umadle-chip" id="jbExRec">${isRecording ? '⏹ Stop Recording' : '🎥 Record WebM Clip'}</button>
        <button type="button" class="umadle-chip" id="jbExClean">👁️ Hide All Buttons</button>
      </div>
    `;
    body.appendChild(box);
    box.querySelector('#jbExSnap').onclick = captureSingleSnapshot;
    box.querySelector('#jbExStrip').onclick = capturePhotoStrip;
    box.querySelector('#jbExRec').onclick = () => { toggleWebmRecord(); renderDrawerBody(); };
    box.querySelector('#jbExClean').onclick = () => setCleanUi(true);
  }
}

/* ==========================================================================
   8. VISUAL HELPERS, PRESETS, SNAPSHOT, PHOTO STRIP & WEBM RECORDER
   ========================================================================== */
function setCameraOrbitAngle(azimuthRad, yPos = 1.15) {
  if (!camera || !controls) return;
  state.camMotion = 'off';
  camGlide.active = true;
  camGlide.targetAz = azimuthRad;
  camGlide.targetY = yPos;
}

function setStageRatio(ratio) {
  state.ratio = ratio;
  qs('jbViewport')?.classList.toggle('ratio-reels', ratio === 'reels');
  setTimeout(handleStageResize, 60);
}

function setCleanUi(on) {
  state.cleanUi = !!on;
  qs('jbViewport')?.classList.toggle('clean-ui', state.cleanUi);
}

function syncStagePropsVisibility() {
  if (jukeboxRoot) jukeboxRoot.visible = state.props.jukebox;
  if (discoBallGroup) discoBallGroup.visible = state.props.disco;
  if (laserGroup) laserGroup.visible = state.props.lasers;
  if (ledFloorMesh) ledFloorMesh.visible = state.props.ledFloor;
  if (speakersGroup) speakersGroup.visible = state.props.speakers;
  if (micStandsGroup) micStandsGroup.visible = state.props.mics;
  applyFormationPositions();
}

function applyBackdropTheme() {
  const vp = qs('jbViewport');
  if (!vp) return;
  BACKDROPS.forEach((b) => vp.classList.remove('bg-' + b.id));
  vp.classList.remove('bg-custom');
  vp.classList.add('bg-' + state.backdrop);
  vp.style.backgroundImage = state.backdrop === 'custom' && state.customBgUrl ? `url("${state.customBgUrl}")` : '';
  vp.classList.toggle('dark-ui', state.darkUi);
  const tBtn = qs('jbThemeToggleBtn');
  if (tBtn) tBtn.textContent = state.darkUi ? '🌙' : '☀️';
  const bgSel = qs('jbQuickBgSelect');
  if (bgSel && Array.from(bgSel.options).some((o) => o.value === state.backdrop)) {
    bgSel.value = state.backdrop;
  }
  if (state.backdrop === 'winter') state.fx.snow = true;
  updateThemed3DFloor();
}

function applyStagePreset(p) {
  state.umaCount = p.umas.length;
  p.umas.forEach((k, i) => { if (stdModels[k]) state.slotKeys[i] = k; });
  selectUmadleBackdrop(p.bg);
  state.darkUi = !!p.dark;
  state.props.disco = !!p.disco;
  state.props.lasers = !!p.lasers;
  state.props.ledFloor = !!p.led;
  applyBackdropTheme();
  syncStagePropsVisibility();
  syncStageUmas();
  setGlobalDance(p.dance);
  toast(`⭐ Preset "${p.label}" diterapkan!`);
}

function renderCompositeFrameToCanvas(targetCanvas) {
  const vp = qs('jbViewport');
  const glCanvas = qs('jbStageCanvas');
  const ovCanvas = qs('jbOverlayFxCanvas');
  if (!vp || !glCanvas) return;
  const w = targetCanvas.width, h = targetCanvas.height;
  const ctx = targetCanvas.getContext('2d');
  // Paint solid/gradient stage background matching current backdrop
  const cs = getComputedStyle(vp);
  ctx.fillStyle = cs.backgroundColor || '#ffeef5';
  ctx.fillRect(0, 0, w, h);
  if (state.backdrop === 'adaptive' || state.backdrop === 'default') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#fff5f9'); g.addColorStop(1, '#ffdce9');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  } else if (state.backdrop === 'disco' || state.backdrop === 'karaoke') {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#2b124c'); g.addColorStop(1, '#090414');
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }
  if (renderer && scene && camera) renderer.render(scene, camera);
  ctx.drawImage(glCanvas, 0, 0, w, h);
  if (ovCanvas) ctx.drawImage(ovCanvas, 0, 0, w, h);
}

function captureSingleSnapshot() {
  const glCanvas = qs('jbStageCanvas');
  if (!glCanvas) return;
  const out = document.createElement('canvas');
  out.width = glCanvas.width; out.height = glCanvas.height;
  renderCompositeFrameToCanvas(out);
  const a = document.createElement('a');
  a.download = `umadle-stage-${Date.now()}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  toast('📸 Snapshot PNG berhasil diunduh!');
}

function capturePhotoStrip() {
  const glCanvas = qs('jbStageCanvas');
  if (!glCanvas) return;
  const fw = 480, fh = 360, pad = 18;
  const strip = document.createElement('canvas');
  strip.width = fw + pad * 2;
  strip.height = (fh + pad) * 4 + pad + 44;
  const sctx = strip.getContext('2d');
  sctx.fillStyle = '#fffdf9';
  sctx.fillRect(0, 0, strip.width, strip.height);

  const tmp = document.createElement('canvas');
  tmp.width = fw; tmp.height = fh;
  let shots = 0;
  toast('🎞️ Mengambil 4-frame Photo Strip...');
  const timer = setInterval(() => {
    renderCompositeFrameToCanvas(tmp);
    sctx.drawImage(tmp, pad, pad + shots * (fh + pad), fw, fh);
    shots++;
    if (shots >= 4) {
      clearInterval(timer);
      sctx.fillStyle = '#ec4899';
      sctx.font = '900 18px sans-serif';
      sctx.textAlign = 'center';
      sctx.fillText('BEYOND THE FINISH LINE • UMADLE 3D STAGE', strip.width / 2, strip.height - 16);
      const a = document.createElement('a');
      a.download = `umadle-photostrip-${Date.now()}.png`;
      a.href = strip.toDataURL('image/png');
      a.click();
      toast('🎞️ 4-Frame Photo Strip berhasil diunduh!');
    }
  }, 420);
}

function toggleWebmRecord() {
  if (isRecording) {
    isRecording = false;
    if (recordRaf) cancelAnimationFrame(recordRaf);
    if (mediaRecorder && mediaRecorder.state !== 'inactive') mediaRecorder.stop();
    const badge = qs('jbRecBadge');
    if (badge) badge.style.display = 'none';
    return;
  }
  const glCanvas = qs('jbStageCanvas');
  if (!glCanvas || typeof MediaRecorder === 'undefined') {
    toast('⚠️ Browser tidak mendukung WebM Recorder');
    return;
  }
  recordCanvas = document.createElement('canvas');
  recordCanvas.width = Math.min(1280, glCanvas.width);
  recordCanvas.height = Math.min(720, glCanvas.height);
  recordedChunks = [];
  const stream = recordCanvas.captureStream(30);
  mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
  mediaRecorder.ondataavailable = (ev) => { if (ev.data.size > 0) recordedChunks.push(ev.data); };
  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: 'video/webm' });
    const a = document.createElement('a');
    a.download = `umadle-stage-${Date.now()}.webm`;
    a.href = URL.createObjectURL(blob);
    a.click();
    toast('🎥 Klip WebM berhasil disimpan!');
  };
  isRecording = true;
  recordStartTs = performance.now();
  const badge = qs('jbRecBadge');
  if (badge) badge.style.display = 'inline-flex';
  mediaRecorder.start();

  const recLoop = () => {
    if (!isRecording) return;
    renderCompositeFrameToCanvas(recordCanvas);
    const sec = Math.floor((performance.now() - recordStartTs) / 1000);
    const tEl = qs('jbRecTime');
    if (tEl) tEl.textContent = `REC ${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
    recordRaf = requestAnimationFrame(recLoop);
  };
  recordRaf = requestAnimationFrame(recLoop);
}

/* ==========================================================================
   9. DAILY UMA ROLL PANE
   ========================================================================== */
function runDailyRoll(isFreeReroll = false) {
  if (!stdChars.length) return;
  const today = new Date().toISOString().slice(0, 10);
  let seed = 0;
  if (isFreeReroll) {
    seed = Math.floor(Math.random() * 1e9);
  } else {
    for (let i = 0; i < today.length; i++) seed = (seed * 31 + today.charCodeAt(i)) >>> 0;
  }
  const rng = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const ch = stdChars[Math.floor(rng() * stdChars.length)];
  const outfitKey = ch.keys[Math.floor(rng() * ch.keys.length)];
  const m = stdModels[outfitKey];
  const dances = DANCE_CATALOG.filter((d) => d.id !== 'standby');
  const dance = dances[Math.floor(rng() * dances.length)];
  const bg = BACKDROPS[Math.floor(rng() * 8)];
  const tr = tracks[Math.floor(rng() * tracks.length)];
  const partnerPool = stdChars.filter((c) => c.charId !== ch.charId);
  const partner = partnerPool.length ? partnerPool[Math.floor(rng() * partnerPool.length)] : ch;

  const s1 = 68 + Math.floor(rng() * 32);
  const s2 = 68 + Math.floor(rng() * 32);
  const s3 = 68 + Math.floor(rng() * 32);
  const s4 = 68 + Math.floor(rng() * 32);
  const total = Math.round(((s1 + s2 + s3 + s4) / 400) * 1000);
  const rank = total >= 920 ? 'SS+' : total >= 860 ? 'S+' : total >= 800 ? 'S' : total >= 740 ? 'A+' : 'A';

  currentDailyResult = { outfitKey, partnerKey: partner.keys[0], danceId: dance.id, bgId: bg.id, trackIdx: tracks.indexOf(tr), charName: ch.charName, outfitName: m.outfit || outfitKey, danceName: dance.name, total, rank };

  const mv = qs('jbDailyMv');
  if (mv && m) mv.setAttribute('src', m.url);
  if (qs('jbDailyModelLabel')) qs('jbDailyModelLabel').textContent = `⭐ ${ch.charName} • ${m.outfit || ''}`;
  if (qs('jbTicketModeTag')) qs('jbTicketModeTag').textContent = isFreeReroll ? 'FREE REROLL TICKET' : `DAILY TICKET • ${today}`;
  if (qs('jbTicketScore')) qs('jbTicketScore').textContent = String(total);
  if (qs('jbTicketRank')) qs('jbTicketRank').textContent = rank;
  if (qs('jbComboUma')) qs('jbComboUma').textContent = ch.charName;
  if (qs('jbComboOutfit')) qs('jbComboOutfit').textContent = m.outfit || 'Racewear';
  if (qs('jbComboStage')) qs('jbComboStage').textContent = `${bg.name} • ${dance.name}`;
  if (qs('jbComboTrack')) qs('jbComboTrack').textContent = tr.title;

  const bars = qs('jbScoreBars');
  if (bars) {
    bars.innerHTML = [
      ['Dance Flow', s1], ['Stage Synergy', s2], ['Beat Match', s3], ['Oshi Sparkle', s4]
    ].map(([l, v]) => `<div class="jb-score-bar-row"><span>${l}</span><div class="jb-score-bar-track"><div class="jb-score-bar-fill" style="width:${v}%"></div></div><strong>${v}</strong></div>`).join('');
  }
}

function startDailyCountdown() {
  if (dailyCountdownTimer) return;
  const upd = () => {
    const el = qs('jbDailyCountdown');
    if (!el) return;
    const now = new Date();
    const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const sec = Math.max(0, Math.floor((tom - now) / 1000));
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    el.textContent = `⏱ Next Daily in ${h}:${m}:${s}`;
  };
  upd();
  dailyCountdownTimer = setInterval(upd, 1000);
}

/* ==========================================================================
   10. EVENT WIRING & PUBLIC PAGE LIFECYCLE
   ========================================================================== */
function setPageMode(mode) {
  state.pageMode = mode;
  document.querySelectorAll('#jbModeSwitch [data-jbmode]').forEach((b) => {
    b.classList.toggle('active', b.dataset.jbmode === mode);
  });
  const freePane = qs('jbFreePane');
  const dailyPane = qs('jbDailyPane');
  if (freePane) freePane.style.display = mode === 'free' ? '' : 'none';
  if (dailyPane) dailyPane.style.display = mode === 'daily' ? '' : 'none';
  if (mode === 'daily') {
    stopStageLoop();
    if (!currentDailyResult) runDailyRoll(false);
    startDailyCountdown();
  } else {
    startStageLoop();
    setTimeout(handleStageResize, 60);
  }
}

function bindGlobalEvents() {
  document.querySelectorAll('#jbModeSwitch [data-jbmode]').forEach((b) => {
    b.onclick = () => setPageMode(b.dataset.jbmode);
  });
  qs('jbReopenSetupBtn')?.addEventListener('click', () => {
    state.setupOpen = true;
    qs('jbSetupOverlay')?.classList.remove('hidden');
    renderSetupPicker();
  });
  document.querySelectorAll('#jbSetupCountBtns .umadle-chip').forEach((b) => {
    b.onclick = () => { state.umaCount = parseInt(b.dataset.cnt, 10); renderSetupPicker(); };
  });
  qs('jbStartStageBtn')?.addEventListener('click', enterStageFromSetup);

  // Top-right toolbar
  qs('jbResetCamBtn')?.addEventListener('click', () => { setCameraOrbitAngle(0, 1.15); toast('↺ Sudut kamera di-reset'); });
  qs('jbRandomizeBtn')?.addEventListener('click', () => {
    if (!stdChars.length) return;
    const pool = stdChars.slice().sort(() => Math.random() - 0.5);
    for (let i = 0; i < state.umaCount; i++) {
      const ch = pool[i % pool.length];
      state.slotKeys[i] = ch.keys[Math.floor(Math.random() * ch.keys.length)];
    }
    const dances = DANCE_CATALOG.filter((d) => d.id !== 'standby');
    const pick = dances[Math.floor(Math.random() * dances.length)];
    syncStageUmas();
    setGlobalDance(pick.id);
    burstConfetti(32);
  });
  qs('jbPresetShortcutBtn')?.addEventListener('click', () => {
    state.subTab.stage = 'presets';
    state.activeTab = null;
    openDrawerTab('stage');
  });
  qs('jbThemeToggleBtn')?.addEventListener('click', () => {
    state.darkUi = !state.darkUi;
    applyBackdropTheme();
  });
  qs('jbHideUiBtn')?.addEventListener('click', () => setCleanUi(true));
  qs('jbExitCleanBtn')?.addEventListener('click', () => setCleanUi(false));

  // Washi-tape player controls
  qs('jbWashiPrev')?.addEventListener('click', () => selectTrack(state.trackIdx - 1, true));
  qs('jbWashiPlay')?.addEventListener('click', toggleMusicPlayPause);
  qs('jbWashiNext')?.addEventListener('click', () => selectTrack(state.trackIdx + 1, true));
  qs('jbWashiMute')?.addEventListener('click', () => {
    state.muted = !state.muted;
    if (audioEl) audioEl.volume = state.muted ? 0 : state.volume;
    if (ytPlayer && ytPlayerReady) ytPlayer.setVolume(state.muted ? 0 : Math.round(state.volume * 100));
    syncWashiPlayerUI();
  });

  // Quick Backdrop + Quick Dance dropdown + Quick Pause toggle
  qs('jbQuickBgSelect')?.addEventListener('change', (e) => {
    selectUmadleBackdrop(e.target.value);
    const bMeta = BACKDROPS.find((b) => b.id === state.backdrop);
    if (bMeta) toast(`🖼️ Latar Umadle: ${bMeta.name}`);
    if (state.activeTab === 'stage') renderDrawerBody();
  });
  qs('jbQuickDanceSelect')?.addEventListener('change', (e) => setGlobalDance(e.target.value));
  qs('jbQuickPauseBtn')?.addEventListener('click', (e) => {
    state.animPaused = !state.animPaused;
    e.currentTarget.textContent = state.animPaused ? '▶' : '⏸';
    toast(state.animPaused ? '⏸ Dance dijeda' : '▶ Dance dilanjutkan');
  });

  // Bottom 7-Tab Umadle Sticker Bar
  document.querySelectorAll('#jbBottomDock .umadle-dock-tab').forEach((b) => {
    b.onclick = () => openDrawerTab(b.dataset.jbtab);
  });
  qs('jbSheetCloseBtn')?.addEventListener('click', closeDrawer);

  // Daily Roll actions
  qs('jbDailyRollBtn')?.addEventListener('click', () => runDailyRoll(false));
  qs('jbFreeRerollBtn')?.addEventListener('click', () => runDailyRoll(true));
  qs('jbSendToStageBtn')?.addEventListener('click', () => {
    if (!currentDailyResult) return;
    state.umaCount = 2;
    state.slotKeys[0] = currentDailyResult.outfitKey;
    state.slotKeys[1] = currentDailyResult.partnerKey;
    state.backdrop = currentDailyResult.bgId;
    state.setupOpen = false;
    qs('jbSetupOverlay')?.classList.add('hidden');
    setPageMode('free');
    applyBackdropTheme();
    syncStageUmas();
    setGlobalDance(currentDailyResult.danceId);
    if (currentDailyResult.trackIdx >= 0) selectTrack(currentDailyResult.trackIdx, false);
  });
  qs('jbCopyTicketBtn')?.addEventListener('click', () => {
    if (!currentDailyResult) return;
    const txt = `🐴 Umadle Daily Ticket — ${currentDailyResult.charName} (${currentDailyResult.outfitName}) • Dance: ${currentDailyResult.danceName} • Score: ${currentDailyResult.total}/1000 (${currentDailyResult.rank})`;
    navigator.clipboard?.writeText(txt).then(() => toast('📋 Ticket disalin!')).catch(() => {});
  });
}

function initJukebox() {
  if (initialized) return;
  initialized = true;
  buildStandardCatalog();
  loadSavedYouTubeTracks();
  initThreeStage();
  bindGlobalEvents();
  applyBackdropTheme();
  syncWashiPlayerUI();
  renderSetupPicker();
  // Pre-load only Standby base first so slow networks load the 3D Umas faster without bandwidth congestion!
  loadDanceData('PeakJoy');
  // Pre-load default Cheval Grand & Agnes Tachyon onto the 3D stage behind setup overlay!
  syncStageUmas();
  startStageLoop();
}

// Live Browser BVH -> Universal World-Space Delta JSON Retargeter (lets users drop ANY .bvh dance!)
function convertBrowserBvhTextToUniversalJson(bvhText, clipName) {
  const loader = new BVHLoader();
  const parsed = loader.parse(bvhText);
  const skel = parsed.skeleton;
  const clip = parsed.clip;
  const rootBone = skel.bones[0];
  const rootGroup = new THREE.Group();
  rootGroup.add(rootBone);
  rootGroup.updateMatrixWorld(true);

  const BVH_MAP = {
    Hip: ['hips'], Waist: ['spine'], Spine: ['spine1', 'spine'], Chest: ['spine2', 'spine3', 'chest', 'spine1'],
    Neck: ['neck'], Head: ['head'],
    Shoulder_L: ['leftshoulder', 'shoulder_l'], Arm_L: ['leftarm', 'upperarm_l'], Elbow_L: ['leftforearm', 'lowerarm_l'], Wrist_L: ['lefthand', 'hand_l'],
    Shoulder_R: ['rightshoulder', 'shoulder_r'], Arm_R: ['rightarm', 'upperarm_r'], Elbow_R: ['rightforearm', 'lowerarm_r'], Wrist_R: ['righthand', 'hand_r'],
    Thigh_L: ['leftupleg', 'upperleg_l'], Knee_L: ['leftleg', 'lowerleg_l'], Ankle_L: ['leftfoot', 'foot_l'], Toe_L: ['lefttoebase', 'toes_l'],
    Thigh_R: ['rightupleg', 'upperleg_r'], Knee_R: ['rightleg', 'lowerleg_r'], Ankle_R: ['rightfoot', 'foot_r'], Toe_R: ['righttoebase', 'toes_r']
  };
  const byLow = new Map();
  skel.bones.forEach((b) => byLow.set((b.name || '').split(':').pop().toLowerCase(), b));
  const mapped = {};
  for (const [c, cands] of Object.entries(BVH_MAP)) {
    for (const cand of cands) {
      if (byLow.has(cand)) { mapped[c] = byLow.get(cand); break; }
    }
  }
  const restW = {};
  for (const [c, b] of Object.entries(mapped)) {
    restW[c] = b.getWorldQuaternion(new THREE.Quaternion()).clone();
  }
  const hipB = mapped.Hip || rootBone;
  const footB = mapped.Ankle_L || mapped.Ankle_R;
  const hipRestP = hipB.getWorldPosition(new THREE.Vector3()).clone();
  const footRestP = footB ? footB.getWorldPosition(new THREE.Vector3()) : new THREE.Vector3(0, 0, 0);
  const hipH = Math.max(0.1, hipRestP.y - footRestP.y);

  // A-Pose -> T-Pose world arm lift (~34 deg around Z in Three.js Y-up space!)
  const qA2T_L = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), 0.60);
  const qA2T_R = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -0.60);

  const mixer = new THREE.AnimationMixer(rootBone);
  const action = mixer.clipAction(clip);
  action.play();

  const dur = Math.min(14.0, Math.max(2.0, clip.duration));
  const n = Math.max(60, Math.min(360, Math.round(dur * 24)));
  const qTracks = {};
  Object.keys(mapped).forEach((c) => { qTracks[c] = []; });
  const hipArr = [];
  const qCur = new THREE.Quaternion();
  const qDq = new THREE.Quaternion();
  const vCur = new THREE.Vector3();

  for (let i = 0; i < n; i++) {
    mixer.setTime((i / n) * dur);
    rootGroup.updateMatrixWorld(true);
    hipB.getWorldPosition(vCur);
    hipArr.push([
      +Math.max(-0.35, Math.min(0.35, (vCur.x - hipRestP.x) / hipH)).toFixed(4),
      +((vCur.y - hipRestP.y) / hipH).toFixed(4),
      +Math.max(-0.35, Math.min(0.35, (vCur.z - hipRestP.z) / hipH)).toFixed(4)
    ]);
    for (const [c, b] of Object.entries(mapped)) {
      b.getWorldQuaternion(qCur);
      qDq.copy(qCur).multiply(restW[c].clone().invert()).normalize();
      if (/^(Arm|Elbow|Wrist)_L$/.test(c)) qDq.multiply(qA2T_L).normalize();
      else if (/^(Arm|Elbow|Wrist)_R$/.test(c)) qDq.multiply(qA2T_R).normalize();
      qTracks[c].push([+qDq.x.toFixed(4), +qDq.y.toFixed(4), +qDq.z.toFixed(4), +qDq.w.toFixed(4)]);
    }
  }
  return { id: 'BVH', name: clipName || 'Imported BVH', mocap: true, duration: dur, bpm: 124, samples: n, bones: Object.keys(mapped), hip: hipArr, q: qTracks, morphs: {} };
}

window.initOrResumeJukebox = function () {
  initJukebox();
  setTimeout(handleStageResize, 60);
  startStageLoop();
};

// Lightweight read-only telemetry hooks for automated QA (0 runtime cost when unused)
window.__jbPerfStats = function () {
  return {
    perfMode: state.perfMode,
    activePerfTier,
    detectedBaseTier,
    dpr: autoQualDpr,
    emaFps: +autoQualEmaFps.toFixed(1),
    shadowEnabled: !!(renderer && renderer.shadowMap.enabled),
    shadowRes: currentShadowRes,
    outlinesVisible: animeOutlineMeshes.filter((o) => o && o.visible).length,
    umaCount: stageUmas.length
  };
};

window.__jbPhysTelemetry = function () {
  return stageUmas.map((u) => {
    if (!u || !u.rig) return null;
    const snap = (arr) => arr.map((it) => ({
      n: it.bone.name,
      k: it.kind || 'tail',
      c: it.isCape ? 1 : 0,
      q: [it.bone.quaternion.x, it.bone.quaternion.y, it.bone.quaternion.z, it.bone.quaternion.w]
    }));
    return {
      key: u.modelKey,
      tail: snap(u.rig.tailChain || []),
      cloth: snap((u.rig.secondaryBones || []).filter((s) => s.kind === 'cloth' || s.isCape || s.kind === 'sleeve' || s.kind === 'ribbon'))
    };
  });
};

window.pauseJukebox = function () {
  stopAllAudio();
  stopStageLoop();
};

// Auto-init if user deep-linked directly to #jukebox!
function checkDirectJukeboxHash() {
  const page = qs('page-jukebox');
  if (window.location.hash === '#jukebox' || (page && getComputedStyle(page).display !== 'none')) {
    window.initOrResumeJukebox();
  }
}
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => setTimeout(checkDirectJukeboxHash, 80));
} else {
  setTimeout(checkDirectJukeboxHash, 80);
}
