/*
 * One Piece — Gear 5 Liberation · v7 "Sun God" (LastWave theme script, API v1)
 *
 * v7: Card layout + Up-next pill (inspired by the host Now Playing panel), Artwork Ambience backdrop, floating
 * dock + pill-nav styling, Periwinkle skin, My Looks, Automation (schedule, volume safety, stop-after), Insights,
 * rebindable shortcuts, Interface/Accessibility/Health tabs, lyric font control.
 *
 * v6: a new Liberation Deck "Console" UI and premium player styling, an embedded typography
 * system (4 pairings), Wave Scrubber seek bar, A–B loop, Hi-Res badge and more.
 *
 * A ground-up, performance-first rewrite.
 *  - ONE render loop for every canvas; it runs only while audio plays, at a capped
 *    frame rate, with cached gradients and single-path drawing. Adaptive quality
 *    lowers the frame rate by itself if the machine cannot keep up.
 *  - Three quality tiers (Lite / Balanced / Rich). Big surfaces are static paint;
 *    blur is limited to the Deck, menus and the mini-player, and only above Lite.
 *  - No page-wide style invalidation per frame: animated values live on the Deck
 *    element or on dedicated canvases, never on <html>.
 *  - Deck drags with transforms, wallpaper softness is a cross-fade of two stored
 *    images (no live blur), EQ/vinyl/marquee animate with compositor-only transforms.
 *  New: Island deck, History drawer, Sleep timer with fade-out, Edge Spectrum along
 *  the player bar, custom accent colours, corner styles, session stats, tabbed
 *  Straw Hat Studio, performance centre, extra hotkeys.
 *
 * Host executes this file as a function body; intentionally no imports/exports.
 */
const G5_VERSION = '7.0.0';
const G5_ROUTE = '/app/straw-hat-studio';
const G5_LEGACY_ROUTE = '/app/gear5-studio';
const G5_STATE_KEY = 'gear5_state_v5';
const G5_OLD_STATE_KEYS = ['gear5_state_v4', 'gear5_state_v3'];
const G5_BG_KEY = 'gear5_bg_v5';
const G5_BGS_KEY = 'gear5_bgs_v5';
const G5_OLD_BG_KEY = 'gear5_bg_v4';
const G5_BG_MAX_CHARS = 520000;

const G5_SKINS = [
  { id: 'liberation', label: 'Afterglow' }, { id: 'sun-god', label: 'Solar Gold' },
  { id: 'storm-cloud', label: 'Ocean Haze' }, { id: 'dawn', label: 'Dawn Rose' },
  { id: 'nightfall', label: 'Moonlit' }, { id: 'haki-bloom', label: 'Jade Haki' },
  { id: 'ember-drum', label: 'Ember Drum' }, { id: 'cloud-nika', label: 'Cloud Nika' },
  { id: 'periwinkle', label: 'Periwinkle' }, { id: 'custom', label: 'Custom' },
];
const G5_MINI_LOOKS = [
  { id: 'studio', label: 'Studio' }, { id: 'vinyl', label: 'Vinyl' }, { id: 'capsule', label: 'Capsule' },
  { id: 'compact', label: 'Compact' }, { id: 'ambient', label: 'Ambient' },
];
const G5_VISUALIZERS = [
  { id: 'wave', label: 'Flow Wave' }, { id: 'aurora', label: 'Aurora' }, { id: 'bars', label: 'Spectrum' },
  { id: 'mirror', label: 'Mirror' }, { id: 'radial', label: 'Orbit Ring' }, { id: 'dual', label: 'Dual Wave' },
];
const G5_BG_PRESETS = [
  { id: 'cloud-sea', label: 'Cloud Sea' }, { id: 'moonlit', label: 'Moonlit Sky' }, { id: 'sunrise', label: 'Sunrise Horizon' },
  { id: 'manga-ink', label: 'Manga Ink' }, { id: 'none', label: 'Minimal' },
];
const G5_DECK_MODES = [
  { id: 'island', label: 'Island' }, { id: 'compact', label: 'Compact' }, { id: 'standard', label: 'Standard' }, { id: 'card', label: 'Card' }, { id: 'cinema', label: 'Cinema' },
];
const G5_DECK_PRESETS = {
  island: { width: 460, height: 80 }, compact: { width: 460, height: 360 },
  standard: { width: 580, height: 430 }, card: { width: 400, height: 660 }, cinema: { width: 780, height: 520 },
};
const G5_TYPES = [
  { id: 'nika', label: 'Nika', note: 'Geometric display headlines with clean, neutral UI text.', fonts: ['outfit', 'inter'] },
  { id: 'editorial', label: 'Editorial', note: 'High-contrast serif headlines for a magazine feel.', fonts: ['playfair-display', 'inter'] },
  { id: 'tech', label: 'Tech', note: 'Sharp grotesque for a studio-console look.', fonts: ['space-grotesk', 'inter'] },
  { id: 'system', label: 'System', note: 'Your operating system UI font. The lightest option.', fonts: [] },
];
const G5_DECK_ART = [{ id: 'square', label: 'Framed' }, { id: 'vinyl', label: 'Vinyl' }];
const G5_RADII = [{ id: 'sharp', label: 'Sharp' }, { id: 'soft', label: 'Soft' }, { id: 'round', label: 'Round' }];
const G5_QUALITY = {
  lite: { id: 'lite', label: 'Lite', note: 'Flat surfaces, no blur, 20 fps wave. Smoothest on older machines.',
    s: { quality: 'lite', drift: false, artBloom: false, deckBackdrop: false, edgeSpectrum: false, beatGlow: false, glow: false, vizFps: 20 } },
  balanced: { id: 'balanced', label: 'Balanced', note: 'Static surfaces, blur only on the Deck, menus and mini-player, 30 fps wave.',
    s: { quality: 'balanced', drift: false, artBloom: true, deckBackdrop: true, edgeSpectrum: true, beatGlow: true, glow: true, vizFps: 30 } },
  rich: { id: 'rich', label: 'Rich', note: 'Everything on: slow drift, extra glass, up to 60 fps wave.',
    s: { quality: 'rich', drift: true, artBloom: true, deckBackdrop: true, edgeSpectrum: true, beatGlow: true, glow: true, vizFps: 60 } },
};
const G5_QUALITY_LIST = Object.values(G5_QUALITY);
const G5_FPS = [{ id: 15, label: '15' }, { id: 20, label: '20' }, { id: 30, label: '30' }, { id: 60, label: '60' }];
const G5_SLEEP_STEPS = [0, 15, 30, 60, 90];
const G5_TABS = [
  { id: 'overview', label: 'Overview', group: '' },
  { id: 'scenes', label: 'Scenes', group: 'APPEARANCE' }, { id: 'looks', label: 'My Looks' }, { id: 'colour', label: 'Colour' }, { id: 'typography', label: 'Typography' }, { id: 'interface', label: 'Interface' }, { id: 'backdrop', label: 'Backdrop' },
  { id: 'waves', label: 'Waves', group: 'PLAYER' }, { id: 'deck', label: 'Deck' }, { id: 'lyrics', label: 'Lyrics & Mini' },
  { id: 'automation', label: 'Automation', group: 'SMART' }, { id: 'insights', label: 'Insights' }, { id: 'shortcuts', label: 'Shortcuts' },
  { id: 'performance', label: 'Performance', group: 'SYSTEM' }, { id: 'access', label: 'Accessibility' }, { id: 'health', label: 'Health' }, { id: 'backup', label: 'Backup' },
];
const G5_RANGES = {
  glassBlur: { min: 0, max: 30, unit: 'px' }, atmosphere: { min: 0, max: 100, unit: '%' },
  backgroundOpacity: { min: 0, max: 100, unit: '%' }, backgroundBlur: { min: 0, max: 18, unit: '' },
  waveSensitivity: { min: 50, max: 180, unit: '%' }, lyricsScale: { min: 80, max: 140, unit: '%' },
  ambientStrength: { min: 0, max: 100, unit: '%' }, volumeCap: { min: 50, max: 100, unit: '%' }, quietCap: { min: 10, max: 100, unit: '%' },
};
const G5_SCENES = [
  { id: 'periwinkle-glass', label: 'Periwinkle Glass', note: 'Cool lavender · artwork ambience · big corners', s: { skin: 'periwinkle', backgroundSource: 'artwork', backgroundPreset: 'none', visualizer: 'aurora', atmosphere: 40, glow: true, waveSensitivity: 105, deckArt: 'square', radius: 'round', cardStyle: 'glass', dockStyle: 'floating' } },
  { id: 'sunrise-concert', label: 'Sunrise Concert', note: 'Gold horizon · aurora ribbons', s: { skin: 'sun-god', backgroundPreset: 'sunrise', visualizer: 'aurora', atmosphere: 70, glow: true, waveSensitivity: 110, deckArt: 'square', radius: 'soft' } },
  { id: 'midnight-studio', label: 'Midnight Studio', note: 'Moonlit blues · mirrored spectrum', s: { skin: 'nightfall', backgroundPreset: 'moonlit', visualizer: 'mirror', atmosphere: 60, glow: true, waveSensitivity: 105, deckArt: 'vinyl', radius: 'soft' } },
  { id: 'ocean-drift', label: 'Ocean Drift', note: 'Cool haze · flowing wave', s: { skin: 'storm-cloud', backgroundPreset: 'cloud-sea', visualizer: 'wave', atmosphere: 68, glow: true, waveSensitivity: 100, deckArt: 'square', radius: 'round' } },
  { id: 'drums-of-liberation', label: 'Drums of Liberation', note: 'Ember red · punchy spectrum', s: { skin: 'ember-drum', backgroundPreset: 'sunrise', visualizer: 'bars', atmosphere: 76, glow: true, waveSensitivity: 125, deckArt: 'vinyl', radius: 'soft' } },
  { id: 'cloud-nika', label: 'Cloud Nika', note: 'Silver clouds · dual wave', s: { skin: 'cloud-nika', backgroundPreset: 'cloud-sea', visualizer: 'dual', atmosphere: 64, glow: true, waveSensitivity: 100, deckArt: 'square', radius: 'round' } },
  { id: 'ink-cinema', label: 'Ink Cinema', note: 'Halftone ink · orbit ring', s: { skin: 'liberation', backgroundPreset: 'manga-ink', visualizer: 'radial', atmosphere: 82, glow: true, waveSensitivity: 100, deckArt: 'square', lyricsCinema: true, radius: 'sharp' } },
  { id: 'zen-focus', label: 'Zen Focus', note: 'Quiet jade · minimal motion', s: { skin: 'haki-bloom', backgroundPreset: 'none', visualizer: 'wave', atmosphere: 20, glow: false, waveSensitivity: 85, deckArt: 'square', radius: 'soft' } },
  { id: 'sun-cycle', label: 'Sun Cycle', note: 'Colours follow the time of day', s: { autoSkin: true, backgroundPreset: 'cloud-sea', visualizer: 'aurora', atmosphere: 66, glow: true, waveSensitivity: 100, deckArt: 'square', radius: 'soft' } },
];
const G5_DEFAULTS = {
  skin: 'liberation', autoSkin: false, customPrimary: '#9d91ec', customSecondary: '#e5c991', radius: 'soft', typeface: 'nika', scrubber: true,
  quality: 'balanced', adaptive: true, vizFps: 30,
  visualizer: 'wave', visualizerEnabled: true, waveSensitivity: 100, edgeSpectrum: true,
  dynamicAccent: true, artBloom: true, beatGlow: true, glow: true, drift: false,
  glassBlur: 22, atmosphere: 68,
  backgroundSource: 'preset', backgroundPreset: 'cloud-sea', backgroundOpacity: 42, backgroundBlur: 0,
  deckVisible: false, showQueue: false, deckMode: 'standard', deckArt: 'square', deckBackdrop: true, showRemaining: false,
  deck: { x: null, y: null, width: 580, height: 430 },
  miniLook: 'studio', miniLyrics: true, lyricsCinema: true, lyricsScale: 100, lastVolume: 0.7,
  density: 'comfortable', navStyle: 'glass', dockStyle: 'floating', cardStyle: 'solid', lyricsFont: 'native', lyricsAlign: 'left',
  contrast: 'standard', motion: 'system', solid: false, ambientStrength: 55,
  volumeCap: 100, quietHours: false, quietFrom: 22, quietTo: 7, quietCap: 40,
  schedule: false, schedMorning: '', schedAfternoon: '', schedEvening: '', schedNight: '', autoDeck: false, trackToast: false, keys: {},
};
const G5_CHOICES = { density: ['compact', 'comfortable', 'spacious'], navStyle: ['glass', 'solid', 'outline'], dockStyle: ['floating', 'flush'], cardStyle: ['glass', 'solid', 'outline'], lyricsFont: ['native', 'sans', 'display', 'serif'], lyricsAlign: ['left', 'center'], contrast: ['standard', 'high'], motion: ['system', 'reduced'] };
const G5_KEY_IDS = ['deck', 'mini', 'lyrics', 'studio', 'drawer', 'layout', 'wave', 'prev', 'next', 'volup', 'voldown', 'mute', 'sleep', 'ab', 'copy', 'stop'];
const g5Pick = (v, key, d) => (G5_CHOICES[key].includes(v) ? v : d);
const g5Int = (v, min, max, d) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d);
function g5SanitizeKeys(raw) {
  const out = {}; if (!raw || typeof raw !== 'object') return out; const seen = new Set();
  for (const id of G5_KEY_IDS) { const k = raw[id]; if (typeof k === 'string' && /^([a-z0-9]|arrow(left|right|up|down)|f([1-9]|1[0-2])|[,.;'\[\]\\/=-])$/.test(k) && !seen.has(k)) { out[id] = k; seen.add(k); } }
  return out;
}

const G5_ICONS = {
  play: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
  next: '<svg viewBox="0 0 24 24"><path d="M5 5v14l10-7zM19 5v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  prev: '<svg viewBox="0 0 24 24"><path d="M19 5v14L9 12zM5 5v14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  shuffle: '<svg viewBox="0 0 24 24"><path d="M16 3h5v5M4 7h3c5 0 5 10 10 10h4M16 16h5v5M4 17h3c2 0 3-2 4-4M14 9c1 2 2 3 4 3h2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  repeat: '<svg viewBox="0 0 24 24"><path d="M17 2l4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 0 1-3 3H3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M20.8 8.8c0 5.2-8.8 11-8.8 11S3.2 14 3.2 8.8A4.8 4.8 0 0 1 12 6.2a4.8 4.8 0 0 1 8.8 2.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  volume: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4zM16 9a5 5 0 0 1 0 6M18.5 6.5a8.5 8.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4zM17 9.5l4 5M21 9.5l-4 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  queue: '<svg viewBox="0 0 24 24"><path d="M4 6h12M4 11h12M4 16h8M18 15v6m-3-3h6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><path d="M 10.23 4.92 L 10.63 2.50 A 9.60 9.60 0 0 1 13.37 2.50 L 13.77 4.92 A 7.30 7.30 0 0 1 15.76 5.74 L 17.75 4.31 A 9.60 9.60 0 0 1 19.69 6.25 L 18.26 8.24 A 7.30 7.30 0 0 1 19.08 10.23 L 21.50 10.63 A 9.60 9.60 0 0 1 21.50 13.37 L 19.08 13.77 A 7.30 7.30 0 0 1 18.26 15.76 L 19.69 17.75 A 9.60 9.60 0 0 1 17.75 19.69 L 15.76 18.26 A 7.30 7.30 0 0 1 13.77 19.08 L 13.37 21.50 A 9.60 9.60 0 0 1 10.63 21.50 L 10.23 19.08 A 7.30 7.30 0 0 1 8.24 18.26 L 6.25 19.69 A 9.60 9.60 0 0 1 4.31 17.75 L 5.74 15.76 A 7.30 7.30 0 0 1 4.92 13.77 L 2.50 13.37 A 9.60 9.60 0 0 1 2.50 10.63 L 4.92 10.23 A 7.30 7.30 0 0 1 5.74 8.24 L 4.31 6.25 A 9.60 9.60 0 0 1 6.25 4.31 L 8.24 5.74 A 7.30 7.30 0 0 1 10.23 4.92 Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="12" r="3.1" fill="none" stroke="currentColor" stroke-width="1.8"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  minimize: '<svg viewBox="0 0 24 24"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  sparkles: '<svg viewBox="0 0 24 24"><path d="M12 2.8l1.6 6 6 1.6-6 1.6-1.6 6-1.6-6-6-1.6 6-1.6zM19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  deck: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 15l3-4 2.2 2.2L15 9l2 3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  miniPlayer: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M7 16h10" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  lyrics: '<svg viewBox="0 0 24 24"><path d="M5 5h14M5 10h14M5 15h9M5 20h7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  image: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="8.5" cy="9" r="1.5" fill="currentColor"/><path d="M4 17l5-5 3 3 3-4 5 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  palette: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.1-.4-1.2.3-2.3 1.6-2.3H17a4 4 0 0 0 4-4c0-5-4-9.6-9-9.6z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7.8" cy="11" r="1.1" fill="currentColor"/><circle cx="11" cy="7.2" r="1.1" fill="currentColor"/><circle cx="15.4" cy="8.2" r="1.1" fill="currentColor"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  moon: '<svg viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  expand: '<svg viewBox="0 0 24 24"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  gauge: '<svg viewBox="0 0 24 24"><path d="M4 16a8 8 0 1 1 16 0M12 16l4-5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
};

/* ───────────────────────── helpers & state ───────────────────────── */
const g5Clamp = (v, min, max, fallback) => typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback;
const g5Allowed = (v, list, fallback) => list.some((x) => x.id === v) ? v : fallback;
const g5Bool = (v, fallback) => typeof v === 'boolean' ? v : fallback;
const g5Hex = (v, fallback) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : fallback;
const g5Store = (() => { try { return LastWave?.storage?.(pluginId); } catch (_) { return null; } })();
const g5ValidImage = (v) => typeof v === 'string' && v.startsWith('data:image/jpeg;base64,') && v.length <= G5_BG_MAX_CHARS + 20000;

function g5Sanitize(raw) {
  const r = raw && typeof raw === 'object' ? raw : {};
  const D = G5_DEFAULTS; const d = r.deck && typeof r.deck === 'object' ? r.deck : {};
  const range = (key) => g5Clamp(r[key], G5_RANGES[key].min, G5_RANGES[key].max, D[key]);
  const mode = r.deckMode === 'bar' ? 'island' : r.deckMode;
  return {
    skin: g5Allowed(r.skin, G5_SKINS, D.skin), autoSkin: g5Bool(r.autoSkin, D.autoSkin),
    customPrimary: g5Hex(r.customPrimary, D.customPrimary), customSecondary: g5Hex(r.customSecondary, D.customSecondary),
    radius: g5Allowed(r.radius, G5_RADII, D.radius), typeface: g5Allowed(r.typeface, G5_TYPES, D.typeface), scrubber: g5Bool(r.scrubber, D.scrubber),
    quality: g5Allowed(r.quality, G5_QUALITY_LIST, D.quality), adaptive: g5Bool(r.adaptive, D.adaptive),
    vizFps: g5Allowed(r.vizFps, G5_FPS, D.vizFps) === r.vizFps ? r.vizFps : D.vizFps,
    visualizer: g5Allowed(r.visualizer, G5_VISUALIZERS, D.visualizer), visualizerEnabled: g5Bool(r.visualizerEnabled, D.visualizerEnabled),
    waveSensitivity: range('waveSensitivity'), edgeSpectrum: g5Bool(r.edgeSpectrum, D.edgeSpectrum),
    dynamicAccent: g5Bool(r.dynamicAccent, D.dynamicAccent), artBloom: g5Bool(r.artBloom, D.artBloom),
    beatGlow: g5Bool(r.beatGlow, D.beatGlow), glow: g5Bool(r.glow, D.glow), drift: g5Bool(r.drift, D.drift),
    glassBlur: range('glassBlur'), atmosphere: range('atmosphere'),
    backgroundSource: r.backgroundSource === 'custom' ? 'custom' : r.backgroundSource === 'artwork' ? 'artwork' : 'preset',
    backgroundPreset: g5Allowed(r.backgroundPreset, G5_BG_PRESETS, D.backgroundPreset),
    backgroundOpacity: range('backgroundOpacity'), backgroundBlur: range('backgroundBlur'),
    deckVisible: g5Bool(r.deckVisible, D.deckVisible), showQueue: g5Bool(r.showQueue, D.showQueue),
    deckMode: g5Allowed(mode, G5_DECK_MODES, D.deckMode), deckArt: g5Allowed(r.deckArt, G5_DECK_ART, D.deckArt),
    deckBackdrop: g5Bool(r.deckBackdrop, D.deckBackdrop), showRemaining: g5Bool(r.showRemaining, D.showRemaining),
    deck: { x: g5Clamp(d.x, 0, 20000, null), y: g5Clamp(d.y, 0, 20000, null), width: g5Clamp(d.width, 360, 820, D.deck.width), height: g5Clamp(d.height, 70, 700, D.deck.height) },
    miniLook: g5Allowed(r.miniLook, G5_MINI_LOOKS, D.miniLook), miniLyrics: g5Bool(r.miniLyrics, D.miniLyrics),
    lyricsCinema: g5Bool(r.lyricsCinema, D.lyricsCinema), lyricsScale: range('lyricsScale'),
    lastVolume: g5Clamp(r.lastVolume, 0.05, 1, D.lastVolume),
    density: g5Pick(r.density, 'density', D.density), navStyle: g5Pick(r.navStyle, 'navStyle', D.navStyle), dockStyle: g5Pick(r.dockStyle, 'dockStyle', D.dockStyle), cardStyle: g5Pick(r.cardStyle, 'cardStyle', D.cardStyle),
    lyricsFont: g5Pick(r.lyricsFont, 'lyricsFont', D.lyricsFont), lyricsAlign: g5Pick(r.lyricsAlign, 'lyricsAlign', D.lyricsAlign), contrast: g5Pick(r.contrast, 'contrast', D.contrast), motion: g5Pick(r.motion, 'motion', D.motion),
    solid: g5Bool(r.solid, D.solid), ambientStrength: range('ambientStrength'),
    volumeCap: range('volumeCap'), quietHours: g5Bool(r.quietHours, D.quietHours), quietFrom: g5Int(r.quietFrom, 0, 23, D.quietFrom), quietTo: g5Int(r.quietTo, 0, 23, D.quietTo), quietCap: range('quietCap'),
    schedule: g5Bool(r.schedule, D.schedule),
    schedMorning: G5_SCENES.some((x) => x.id === r.schedMorning) ? r.schedMorning : '', schedAfternoon: G5_SCENES.some((x) => x.id === r.schedAfternoon) ? r.schedAfternoon : '',
    schedEvening: G5_SCENES.some((x) => x.id === r.schedEvening) ? r.schedEvening : '', schedNight: G5_SCENES.some((x) => x.id === r.schedNight) ? r.schedNight : '',
    autoDeck: g5Bool(r.autoDeck, D.autoDeck), trackToast: g5Bool(r.trackToast, D.trackToast), keys: g5SanitizeKeys(r.keys),
  };
}

let g5Saved = null; let g5Legacy = null;
try { g5Saved = g5Store?.get?.(G5_STATE_KEY, null) || null; } catch (_) {}
if (!g5Saved) for (const key of G5_OLD_STATE_KEYS) { try { const v = g5Store?.get?.(key, null); if (v) { g5Legacy = v; break; } } catch (_) {} }
const g5State = g5Sanitize(g5Saved || g5Legacy);
if (g5Legacy) { g5State.drift = false; g5State.quality = 'balanced'; g5State.vizFps = 30; } /* old builds defaulted to heavy effects */
if ((g5Saved || g5Legacy) && !('typeface' in (g5Saved || g5Legacy))) { /* pre-v6 Deck sizes belong to the old layout: adopt the new preset */
  g5State.deck.width = G5_DECK_PRESETS[g5State.deckMode].width; g5State.deck.height = G5_DECK_PRESETS[g5State.deckMode].height;
}
let g5BgImage = ''; let g5BgSoft = '';
try { const v = g5Store?.get?.(G5_BG_KEY, '') || g5Store?.get?.(G5_OLD_BG_KEY, '') || (g5Legacy && g5Legacy.backgroundImage) || ''; if (g5ValidImage(v)) g5BgImage = v; } catch (_) {}
try { const v = g5Store?.get?.(G5_BGS_KEY, ''); if (typeof v === 'string' && v.startsWith('data:image/jpeg;base64,') && v.length < 60000) g5BgSoft = v; } catch (_) {}
if (g5BgImage && !g5Saved) { g5State.backgroundSource = 'custom'; try { g5Store?.set?.(G5_BG_KEY, g5BgImage); } catch (_) {} }
if (g5State.backgroundSource === 'custom' && !g5BgImage) g5State.backgroundSource = 'preset';
const g5InitialVariant = (() => { try { return LastWave?.theme?.getVariant?.(); } catch (_) { return null; } })();
if (!g5Saved && !g5Legacy && G5_SKINS.some((s) => s.id === g5InitialVariant)) g5State.skin = g5InitialVariant;

const g5Root = document.documentElement;
const g5Offs = [];
let g5Deck = null; let g5MiniHost = null; let g5Observer = null; let g5LifecycleObserver = null;
let g5MiniRepairRaf = 0; let g5MiniTimer = 0; let g5LastMiniRepair = 0;
const g5MiniMarkedRows = new Set();
let g5CurrentTrackId = null; let g5LastArtUrl = ''; let g5ArtToken = 0; let g5TinyArt = '';
let g5Seeking = false; let g5SeekTimer = 0; let g5Last = {};
let g5PersistTimer = 0; let g5AutoSkinTimer = 0;
const g5Mq = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)'); } catch (_) { return null; } })();
const g5Reduced = () => Boolean(g5Mq?.matches) || g5State.motion === 'reduced';
const g5Perf = () => g5Root.dataset.performance === 'true';
const g5Player = () => LastWave?.player;
const g5Quality = () => (g5Perf() ? 'lite' : g5State.quality);

/* Style writes are cached so identical values never invalidate styles. */
const g5VarCache = new Map();
function g5SetVar(name, value, el = g5Root) { if (el === g5Root) { if (g5VarCache.get(name) === value) return; g5VarCache.set(name, value); } el.style.setProperty(name, value); }
function g5DelVar(name) { g5VarCache.delete(name); g5Root.style.removeProperty(name); }
function g5SetAttr(key, value) { if (g5Root.dataset[key] !== value) g5Root.dataset[key] = value; }

/* ───────────────────────── persistence ───────────────────────── */
function g5WriteState() { try { if (!g5Store?.set) return false; g5Store.set(G5_STATE_KEY, g5State); return true; } catch (err) { console.warn('[Gear 5] settings save failed', err); return false; } }
function g5Persist(now = false) {
  if (g5PersistTimer) { clearTimeout(g5PersistTimer); g5PersistTimer = 0; }
  if (now) return g5WriteState();
  g5PersistTimer = setTimeout(() => { g5PersistTimer = 0; g5WriteState(); }, 240);
  return true;
}
function g5Toast(title, message, severity = 'info') { try { LastWave?.ui?.showToast?.(title, message, severity); } catch (_) {} }

/* ───────────────────────── wallpaper: sharp + soft copies, cross-faded ───────────────────────── */
function g5MakeSoft(image) {
  const c = document.createElement('canvas'); const w = 80; c.width = w; c.height = Math.max(1, Math.round((image.naturalHeight / image.naturalWidth) * w));
  const ctx = c.getContext('2d'); if (!ctx) return '';
  ctx.drawImage(image, 0, 0, c.width, c.height);
  try { return c.toDataURL('image/jpeg', 0.6); } catch (_) { return ''; }
}
function g5EnsureSoftFromFull() {
  if (!g5BgImage || g5BgSoft) return;
  const img = new Image();
  img.onload = () => { const soft = g5MakeSoft(img); if (soft) { g5BgSoft = soft; try { g5Store?.set?.(G5_BGS_KEY, soft); } catch (_) {} g5ApplyRoot(); } };
  img.src = g5BgImage;
}
async function g5ImportBackground(file) {
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { g5Toast('Background image', 'Choose a JPG, PNG or WebP image.', 'warning'); return; }
  if (file.size > 12 * 1024 * 1024) { g5Toast('Background image', 'The source image must be 12 MB or smaller.', 'warning'); return; }
  let objectUrl = '';
  try {
    objectUrl = URL.createObjectURL(file);
    const image = new Image();
    await new Promise((resolve, reject) => { image.onload = resolve; image.onerror = reject; image.src = objectUrl; });
    let scale = Math.min(1, 1600 / image.naturalWidth, 1100 / image.naturalHeight); let dataUrl = '';
    for (let attempt = 0; attempt < 8; attempt++) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale)); canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const ctx = canvas.getContext('2d'); if (!ctx) throw new Error('Image canvas is unavailable.');
      ctx.fillStyle = '#0b1020'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      dataUrl = canvas.toDataURL('image/jpeg', Math.max(0.46, 0.78 - attempt * 0.04));
      if (dataUrl.length <= G5_BG_MAX_CHARS) break; scale *= 0.82;
    }
    if (!dataUrl || dataUrl.length > G5_BG_MAX_CHARS) throw new Error('This image could not be compressed enough. Try a smaller image.');
    if (!g5Store?.set) throw new Error('LastWave local storage is unavailable.');
    const soft = g5MakeSoft(image);
    try { g5Store.set(G5_BG_KEY, dataUrl); g5Store.set(G5_BGS_KEY, soft); } catch (_) { throw new Error('LastWave could not save the image in its local settings store. Try a smaller image.'); }
    g5BgImage = dataUrl; g5BgSoft = soft; g5State.backgroundSource = 'custom';
    g5Persist(true); g5ApplyRoot(); g5StudioRefresh();
    g5Toast('Background updated', 'Compressed on this device and saved locally.', 'success');
  } catch (err) { g5Toast('Background image', err?.message || 'Could not load this image.', 'error'); }
  finally { if (objectUrl) URL.revokeObjectURL(objectUrl); }
}
function g5UseCustomBackground() { if (!g5BgImage) { g5Toast('Background image', 'Choose an image first.', 'warning'); return; } g5State.backgroundSource = 'custom'; g5Persist(); g5ApplyRoot(); g5StudioRefresh(); }
function g5ClearBackground() {
  g5BgImage = ''; g5BgSoft = '';
  try { g5Store?.set?.(G5_BG_KEY, ''); g5Store?.set?.(G5_BGS_KEY, ''); } catch (_) {}
  g5State.backgroundSource = 'preset'; g5State.backgroundPreset = 'cloud-sea';
  g5Persist(); g5ApplyRoot(); g5StudioRefresh(); g5Toast('Background reset', 'The original Gear 5 atmosphere is restored.', 'success');
}

/* ───────────────────────── root tokens ───────────────────────── */
function g5ApplyRoot() {
  const hasImage = g5State.backgroundSource === 'custom' && Boolean(g5BgImage);
  const q = g5Quality(); const ratio = g5State.backgroundOpacity / 100; const soft = g5State.backgroundBlur / 18;
  g5SetAttr('gear5Skin', g5State.skin); g5SetAttr('gear5Quality', q); g5SetAttr('gear5Radius', g5State.radius); g5SetAttr('gear5Type', g5State.typeface); g5EnsureFonts();
  g5SetAttr('gear5Glow', g5State.glow && q !== 'lite' ? 'on' : 'off');
  g5SetAttr('gear5Dynamic', g5State.dynamicAccent ? 'on' : 'off');
  g5SetAttr('gear5Bloom', g5State.artBloom && q !== 'lite' ? 'on' : 'off');
  g5SetAttr('gear5Drift', g5State.drift && q === 'rich' && !g5Reduced() ? 'on' : 'off');
  g5SetAttr('gear5MiniLook', g5State.miniLook); g5SetAttr('gear5MiniLyrics', g5State.miniLyrics ? 'on' : 'off');
  g5SetAttr('gear5Playing', g5Player()?.isPlaying?.() ? 'true' : 'false');
  g5SetAttr('gear5LyricsCinema', g5State.lyricsCinema ? 'on' : 'off');
  g5SetAttr('gear5LyricsSize', g5State.lyricsScale === 100 ? 'default' : 'custom');
  g5SetAttr('gear5BackgroundPreset', g5State.backgroundPreset); g5SetAttr('gear5BgImage', hasImage ? 'on' : g5State.backgroundSource === 'artwork' ? 'amb' : 'off');
  g5SetAttr('gear5Density', g5State.density); g5SetAttr('gear5Nav', g5State.navStyle); g5SetAttr('gear5Dock', g5State.dockStyle); g5SetAttr('gear5Card', g5State.cardStyle);
  g5SetAttr('gear5LyricsFont', g5State.lyricsFont); g5SetAttr('gear5LyricsAlign', g5State.lyricsAlign); g5SetAttr('gear5Contrast', g5State.contrast); g5SetAttr('gear5Solid', g5State.solid ? 'on' : 'off');
  g5SetVar('--g5-glass-blur', `${g5State.glassBlur}px`);
  g5SetVar('--g5-atmosphere-opacity', String((g5State.atmosphere / 100) * 0.20));
  g5SetVar('--g5-scrim-top', hasImage ? String((0.94 - ratio * 0.72).toFixed(3)) : '0');
  g5SetVar('--g5-scrim-bottom', hasImage ? String((0.96 - ratio * 0.62).toFixed(3)) : '0');
  g5SetVar('--g5-img-sharp-o', String((1 - soft).toFixed(3))); g5SetVar('--g5-img-soft-o', String(soft.toFixed(3)));
  g5SetVar('--g5-img-full', hasImage ? `url("${g5BgImage}")` : 'none');
  g5SetVar('--g5-img-soft', hasImage ? `url("${g5BgSoft || g5BgImage}")` : 'none');
  g5SetVar('--g5-lyrics-scale', String(g5State.lyricsScale / 100));
  g5SetVar('--g5-custom-primary', g5State.customPrimary); g5SetVar('--g5-custom-secondary', g5State.customSecondary);
  g5ApplyAmbient(); g5SyncEdge(); g5EnsureMini();
}
function g5SetSkin(id, fromUser = true) {
  if (!G5_SKINS.some((s) => s.id === id)) return;
  if (fromUser) g5State.autoSkin = false;
  g5State.skin = id; g5SetAttr('gear5Skin', id); g5InvalidateColors(); g5Persist(); g5StudioRefresh(); g5RequestLoop();
}
function g5SetMiniLook(id) { if (!G5_MINI_LOOKS.some((s) => s.id === id)) return; g5State.miniLook = id; g5SetAttr('gear5MiniLook', id); g5Persist(); g5StudioRefresh(); g5EnsureMini(); }
function g5SetDeckMode(mode) {
  if (!G5_DECK_PRESETS[mode]) return;
  g5State.deckMode = mode; g5State.deck.width = G5_DECK_PRESETS[mode].width; g5State.deck.height = G5_DECK_PRESETS[mode].height;
  if (g5Deck) { g5ApplyDeckGeometry(); g5Last.layout = null; g5DrawDeck(); g5RequestLoop(); }
  g5Persist(); g5StudioRefresh();
}
function g5CycleDeckMode() { const ids = G5_DECK_MODES.map((m) => m.id); g5SetDeckMode(ids[(ids.indexOf(g5State.deckMode) + 1) % ids.length]); }
function g5SetQuality(id, announce = true) {
  const preset = G5_QUALITY[id]; if (!preset) return;
  Object.assign(g5State, preset.s); g5AdaptCap = 60; g5AfterBulkChange();
  if (announce) g5Toast('Quality', `${preset.label} applied.`, 'success');
}

/* Sun Cycle: dawn → daylight → golden hour → evening → night. */
function g5SkinForHour(h) { return h >= 5 && h < 9 ? 'dawn' : h >= 9 && h < 17 ? 'storm-cloud' : h >= 17 && h < 20 ? 'sun-god' : h >= 20 && h < 23 ? 'liberation' : 'nightfall'; }
function g5RunAutoSkin() { if (!g5State.autoSkin) return; const id = g5SkinForHour(new Date().getHours()); if (id !== g5State.skin) g5SetSkin(id, false); }
function g5SyncAutoSkinTimer() {
  if (g5AutoSkinTimer) { clearInterval(g5AutoSkinTimer); g5AutoSkinTimer = 0; }
  if (g5State.autoSkin) { g5RunAutoSkin(); g5AutoSkinTimer = setInterval(g5RunAutoSkin, 5 * 60 * 1000); }
}
function g5ApplyScene(id, quiet = false) {
  const scene = G5_SCENES.find((x) => x.id === id); if (!scene) return;
  const next = g5Sanitize({ ...g5State, ...scene.s, autoSkin: Boolean(scene.s.autoSkin) });
  const keepCustom = g5State.backgroundSource === 'custom' && Boolean(g5BgImage);
  for (const key of Object.keys(scene.s)) g5State[key] = next[key];
  g5State.autoSkin = Boolean(scene.s.autoSkin); if (!keepCustom) g5State.backgroundSource = scene.s.backgroundSource === 'artwork' ? 'artwork' : 'preset';
  g5ApplyRoot(); g5SyncAutoSkinTimer(); g5Persist(); g5StudioRefresh();
  if (g5Deck) g5ApplyDeckGeometry(); g5InvalidateColors(); g5RequestLoop();
  if (!quiet) g5Toast(scene.label, keepCustom ? 'Scene applied. Your custom wallpaper was kept.' : 'Scene applied.', 'success');
}

/* ───────────────────────── artwork analysis (accent + tiny backdrop) ───────────────────────── */
const g5Hsl = (h, s, l) => `hsl(${Math.round(h)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%)`;
function g5RgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255; const max = Math.max(r, g, b), min = Math.min(r, g, b); const l = (max + min) / 2; const d = max - min; let h = 0, s = 0;
  if (d) { s = l > 0.5 ? d / (2 - max - min) : d / (max + min); if (max === r) h = (g - b) / d + (g < b ? 6 : 0); else if (max === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; }
  return [h, s, l];
}
function g5PaletteFromData(data) {
  const buckets = Array.from({ length: 12 }, () => ({ w: 0, r: 0, g: 0, b: 0 }));
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const [h, s, l] = g5RgbToHsl(data[i], data[i + 1], data[i + 2]); if (s < 0.2 || l < 0.12 || l > 0.9) continue;
    const w = s * (1 - Math.abs(l - 0.5) * 1.3); if (w <= 0) continue;
    const b = buckets[Math.min(11, Math.floor(h / 30))]; b.w += w; b.r += data[i] * w; b.g += data[i + 1] * w; b.b += data[i + 2] * w;
  }
  const ranked = buckets.map((b, i) => ({ ...b, i })).filter((b) => b.w > 0).sort((a, b) => b.w - a.w);
  if (!ranked.length || ranked[0].w < 3) return null;
  const toHsl = (b) => g5RgbToHsl(b.r / b.w, b.g / b.w, b.b / b.w);
  const [h1, s1] = toHsl(ranked[0]);
  const second = ranked.find((b) => { const dist = Math.abs(b.i - ranked[0].i); return Math.min(dist, 12 - dist) >= 2 && b.w > ranked[0].w * 0.18; });
  let h2 = (h1 + 38) % 360, s2 = s1; if (second) [h2, s2] = toHsl(second);
  return { primary: g5Hsl(h1, Math.max(0.5, Math.min(0.85, s1)), 0.68), secondary: g5Hsl(h2, Math.max(0.42, Math.min(0.8, s2)), 0.72) };
}
const g5ArtCache = new Map();
function g5AnalyzeArtwork(url, cb) {
  if (g5ArtCache.has(url)) { cb(g5ArtCache.get(url)); return; }
  const img = new Image(); img.crossOrigin = 'anonymous';
  img.onload = () => {
    const res = { palette: null, tiny: '' };
    try {
      const S = 32; const c = document.createElement('canvas'); c.width = S; c.height = S;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (ctx) { ctx.drawImage(img, 0, 0, S, S); res.palette = g5PaletteFromData(ctx.getImageData(0, 0, S, S).data); res.tiny = c.toDataURL('image/jpeg', 0.6); }
    } catch (_) { /* tainted artwork: accentColor fallback stays active */ }
    if (g5ArtCache.size > 24) g5ArtCache.delete(g5ArtCache.keys().next().value);
    g5ArtCache.set(url, res); cb(res);
  };
  img.onerror = () => cb({ palette: null, tiny: '' });
  img.src = url;
}
/* Artwork Ambience: two cross-faded layers show a tiny upscaled copy of the cover (smooth, no blur filter). */
let g5AmbFlip = 'a'; let g5AmbTiny = '';
function g5ApplyAmbient() {
  const o = g5State.backgroundSource === 'artwork' && g5AmbTiny && g5Quality() !== 'lite' ? g5State.ambientStrength / 100 : 0;
  g5SetVar('--g5-amb-oa', String(g5AmbFlip === 'a' ? o : 0)); g5SetVar('--g5-amb-ob', String(g5AmbFlip === 'b' ? o : 0));
}
function g5SetAmbient(tiny) {
  if (tiny === g5AmbTiny) { g5ApplyAmbient(); return; }
  g5AmbTiny = tiny; const next = g5AmbFlip === 'a' ? 'b' : 'a';
  g5SetVar(next === 'a' ? '--g5-amb-a' : '--g5-amb-b', tiny ? `url("${tiny}")` : 'none'); g5AmbFlip = next; g5ApplyAmbient();
}
function g5ClearDynamicAccent() { g5DelVar('--g5-dynamic-primary'); g5DelVar('--g5-dynamic-secondary'); g5InvalidateColors(); }
function g5ApplyDeckArt() { if (g5Deck) g5Deck.style.setProperty('--g5-deck-art', g5TinyArt ? `url("${g5TinyArt}")` : 'none'); }
function g5SampleArtwork(track) {
  const url = track?.artworkUrl || ''; const accent = track?.accentColor;
  if (!url) { g5LastArtUrl = ''; g5ArtToken++; g5TinyArt = ''; g5ApplyDeckArt(); g5SetAmbient(''); if (!g5State.dynamicAccent || !accent) g5ClearDynamicAccent(); }
  if (g5State.dynamicAccent && accent && window.CSS?.supports?.('color', accent)) { g5SetVar('--g5-dynamic-primary', accent); g5DelVar('--g5-dynamic-secondary'); g5InvalidateColors(); }
  if (!g5State.dynamicAccent) g5ClearDynamicAccent();
  if (!url || url === g5LastArtUrl) return;
  g5LastArtUrl = url; const token = ++g5ArtToken;
  g5AnalyzeArtwork(url, (res) => {
    if (token !== g5ArtToken) return;
    g5TinyArt = res.tiny; g5ApplyDeckArt(); g5SetAmbient(res.tiny);
    if (g5State.dynamicAccent) {
      if (res.palette) { g5SetVar('--g5-dynamic-primary', res.palette.primary); g5SetVar('--g5-dynamic-secondary', res.palette.secondary); g5InvalidateColors(); }
      else if (!accent) g5ClearDynamicAccent();
    }
  });
}

/* ───────────────────────── session, history, sleep timer ───────────────────────── */
const g5Session = { tracks: 0, seconds: 0, last: 0 };
const g5History = [];
let g5SleepEnd = 0; let g5SleepMin = 0; let g5SleepTimer = 0; let g5SleepVol = null;
function g5Fmt(sec) { const n = Math.max(0, Math.floor(Number(sec) || 0)); return `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`; }
function g5FmtLong(sec) { const n = Math.max(0, Math.floor(sec)); const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60); return h ? `${h}h ${String(m).padStart(2, '0')}m` : `${m}m ${String(n % 60).padStart(2, '0')}s`; }
function g5SleepLabel() { return g5SleepEnd ? g5Fmt(Math.max(0, Math.ceil((g5SleepEnd - Date.now()) / 1000))) : ''; }
function g5UpdateSleepUi() {
  const label = g5SleepLabel();
  const chip = g5Deck?.querySelector('.g5-sleep-chip'); if (chip) { chip.hidden = !label; g5Text(chip, label); }
  g5Deck?.querySelector('[data-action="sleep"]')?.setAttribute('aria-pressed', String(Boolean(g5SleepEnd)));
  g5StudioSleepRefresh();
}
function g5CancelSleepFade() { const p = g5Player(); if (g5SleepVol != null) { try { p?.setVolume?.(g5SleepVol); } catch (_) {} g5SleepVol = null; } }
function g5SetSleep(min) {
  if (g5SleepTimer) { clearInterval(g5SleepTimer); g5SleepTimer = 0; }
  g5CancelSleepFade(); g5SleepMin = min || 0;
  if (!min) { g5SleepEnd = 0; g5UpdateSleepUi(); g5Toast('Sleep timer', 'Turned off.', 'info'); return; }
  g5SleepEnd = Date.now() + min * 60000; g5SleepTimer = setInterval(g5SleepTick, 1000);
  g5UpdateSleepUi(); g5Toast('Sleep timer', `Playback will fade out in ${min} minutes.`, 'success');
}
function g5SleepTick() {
  const left = g5SleepEnd - Date.now(); const p = g5Player();
  if (left <= 0) {
    clearInterval(g5SleepTimer); g5SleepTimer = 0; g5SleepEnd = 0; g5SleepMin = 0;
    try { if (p?.isPlaying?.()) p.togglePlay(); } catch (_) {}
    setTimeout(g5CancelSleepFade, 700); g5UpdateSleepUi(); g5Toast('Sleep timer', 'Good night — playback paused.', 'info'); return;
  }
  if (left <= 15000) { try { if (g5SleepVol == null) g5SleepVol = Number(p?.getVolume?.() ?? 1); p?.setVolume?.(g5SleepVol * (left / 15000)); } catch (_) {} }
  g5UpdateSleepUi();
}
function g5CycleSleep() { const i = G5_SLEEP_STEPS.indexOf(g5SleepMin); g5SetSleep(G5_SLEEP_STEPS[(i + 1) % G5_SLEEP_STEPS.length]); }
/* Embedded fonts (SIL Open Font License 1.1): Outfit, Inter, Playfair Display, Space Grotesk.
   Latin subsets, internal names changed to G5 *. Loaded lazily with the FontFace API (binary data, so no
   network and no font-src CSP needed); only the selected typography pairing is decoded. */
const G5_FONTS = {
  'outfit': { family: 'G5 Outfit', weight: '100 900', b64: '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' },
  'inter': { family: 'G5 Inter', weight: '100 900', b64: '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' },
  'playfair-display': { family: 'G5 Playfair', weight: '400 900', b64: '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' },
  'space-grotesk': { family: 'G5 Grotesk', weight: '300 700', b64: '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' },
};

/* Lazy FontFace loader: only fonts needed by the chosen pairing are decoded. */
const g5FontState = new Map(); /* key → FontFace | 'pending' */
function g5FontBuf(b64) { const bin = atob(b64); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; }
async function g5LoadFont(key) {
  if (g5FontState.has(key)) return;
  const f = G5_FONTS[key]; if (!f || typeof FontFace === 'undefined' || !document.fonts) return;
  g5FontState.set(key, 'pending');
  try {
    const face = new FontFace(f.family, g5FontBuf(f.b64), { weight: f.weight, style: 'normal', display: 'swap' });
    await face.load(); document.fonts.add(face); g5FontState.set(key, face);
    if (g5Deck) requestAnimationFrame(g5FitMarquee); g5MarkCanvasesDirty();
  } catch (err) { g5FontState.delete(key); console.warn('[Gear 5] font could not be loaded', key, err); }
}
function g5EnsureFonts() { const t = G5_TYPES.find((x) => x.id === g5State.typeface); (t?.fonts || []).forEach(g5LoadFont); }
function g5LoadAllFonts() { Object.keys(G5_FONTS).forEach(g5LoadFont); }
function g5UnloadFonts() { for (const v of g5FontState.values()) { if (v && v !== 'pending') { try { document.fonts.delete(v); } catch (_) {} } } g5FontState.clear(); }

/* ───────────────────────── DOM helpers ───────────────────────── */
function g5Text(el, value, fallback = '') {
  if (!el) return; const next = value == null || value === '' ? fallback : String(value);
  if (el.textContent !== next) el.textContent = next;
}
function g5Icon(name) { return G5_ICONS[name] || G5_ICONS.sparkles; }
function g5Button(name, action, label, extra = '') { return `<button class="g5-icon-button ${extra}" type="button" data-action="${action}" aria-label="${label}" title="${label}">${g5Icon(name)}</button>`; }
function g5Make(tag, cls, text) { const el = document.createElement(tag); if (cls) el.className = cls; if (text != null) el.textContent = text; return el; }
function g5Diff(key, value) { if (g5Last[key] === value) return false; g5Last[key] = value; return true; }
function g5Snapshot() {
  const p = g5Player(); let track = null; try { track = p?.getCurrentTrack?.() || null; } catch (_) {}
  let repeat = 'off'; try { repeat = p?.getRepeat?.() || 'off'; } catch (_) {}
  return { track, repeat, playing: Boolean(p?.isPlaying?.()), buffering: Boolean(p?.isBuffering?.()), position: Number(p?.getPosition?.() || 0), duration: Number(p?.getDuration?.() || track?.durationSec || 0), volume: Number(p?.getVolume?.() ?? 1), shuffle: Boolean(p?.getShuffle?.()) };
}
function g5SetArt(img, track) {
  if (!img) return; const url = track?.artworkUrl || '';
  if (url && img.dataset.url !== url) { img.dataset.url = url; img.src = url; }
  if (!url) { img.removeAttribute('src'); delete img.dataset.url; }
}
function g5ToggleMute() {
  const p = g5Player(); if (!p?.setVolume) return; const v = Number(p.getVolume?.() ?? 1);
  if (v > 0.001) { g5State.lastVolume = Math.max(0.05, v); g5Persist(); p.setVolume(0); } else p.setVolume(g5State.lastVolume || 0.7);
  g5Last.vol = null;
}
function g5AdjustVolume(delta) {
  const p = g5Player(); if (!p?.setVolume) return; const v = Math.max(0, Math.min(1, Number(p.getVolume?.() ?? 1) + delta));
  p.setVolume(v); if (v > 0) g5State.lastVolume = Math.max(0.05, v); g5Last.vol = null; g5DrawDeck();
}
/* Launching the native mini-player always closes the Liberation Deck first, so the two never
   overlap (and the Deck is not restored inside the mini-player window). */
function g5OpenMini() {
  if (g5Deck || g5State.deckVisible) g5ShowDeck(false);
  g5Persist(true);
  try { LastWave?.window?.toggleMiniPlayer?.(); } catch (err) { g5Toast('Mini-player', 'LastWave could not open the mini-player.', 'error'); }
}
function g5CopyTrack() {
  let t = null; try { t = g5Player()?.getCurrentTrack?.(); } catch (_) {}
  if (!t) { g5Toast('Copy track', 'Nothing is playing yet.', 'info'); return; }
  const text = [t.title, t.artist].filter(Boolean).join(' — ');
  try { navigator.clipboard?.writeText?.(text)?.then(() => g5Toast('Copied', text, 'success'), () => g5Toast('Copy track', 'Clipboard access was blocked.', 'warning')); }
  catch (_) { g5Toast('Copy track', 'Clipboard access was blocked.', 'warning'); }
}

/* ───────────────────────── A–B loop ───────────────────────── */
let g5AB = { a: null, b: null }; let g5ABJump = 0;
function g5CycleAB() {
  const p = g5Player(); const pos = Number(p?.getPosition?.() || 0), dur = Number(p?.getDuration?.() || 0);
  if (dur <= 0) { g5Toast('A–B loop', 'Play a track first.', 'info'); return; }
  if (g5AB.a == null) { g5AB = { a: pos, b: null }; g5Toast('A–B loop', `Start set at ${g5Fmt(pos)}. Press again to set the end.`, 'info'); }
  else if (g5AB.b == null) {
    if (pos <= g5AB.a + 1) { g5Toast('A–B loop', 'The end must be at least 1 second after the start.', 'warning'); return; }
    g5AB.b = pos; g5Toast('A–B loop', `Looping ${g5Fmt(g5AB.a)} → ${g5Fmt(pos)}.`, 'success');
  } else { g5AB = { a: null, b: null }; g5Toast('A–B loop', 'Cleared.', 'info'); }
  g5Last.ab = null; g5Last.scrub = null; g5DrawDeck();
}

/* ───────────────────────── Wave Scrubber ─────────────────────────
   The seek bar is a waveform: bars are textured from the track id, and as the song plays the real
   spectrum energy at each moment is recorded and painted in. A transparent range input on top keeps
   native keyboard + pointer seeking. Redrawn only when something changes (≤ 4 Hz), not per frame. */
const G5_SCRUB_N = 96;
const g5Energy = new Map(); const g5BaseCache = new Map();
let g5ScrubDirty = true; let g5ScrubVer = 0;
function g5Seed(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function g5BaselineArr(id) {
  const key = String(id ?? 'none'); let arr = g5BaseCache.get(key);
  if (!arr) {
    arr = new Float32Array(G5_SCRUB_N); const ph = (g5Seed(key) % 628) / 100;
    for (let i = 0; i < G5_SCRUB_N; i++) { const r = (g5Seed(`${key}:${i}`) % 1000) / 1000; const env = 0.62 + 0.38 * Math.sin(i * 0.19 + ph) * Math.sin(i * 0.071 + ph * 0.5); arr[i] = 0.12 + 0.30 * r * Math.max(0.25, env); }
    if (g5BaseCache.size > 12) g5BaseCache.delete(g5BaseCache.keys().next().value); g5BaseCache.set(key, arr);
  }
  return arr;
}
function g5RecordEnergy(id, ratio) {
  if (id == null || !(ratio >= 0)) return; let e = g5Energy.get(id);
  if (!e) { e = { v: new Float32Array(G5_SCRUB_N) }; g5Energy.set(id, e); if (g5Energy.size > 8) g5Energy.delete(g5Energy.keys().next().value); }
  let sum = 0; for (let k = 0; k < 48; k++) sum += Number(g5Bins[k]) || 0;
  const m = Math.min(1, (sum / 48) * 2.4 * (g5State.waveSensitivity / 100)); const i = Math.min(G5_SCRUB_N - 1, Math.floor(ratio * G5_SCRUB_N));
  const next = m * 0.82 + 0.14; if (next > e.v[i]) { e.v[i] = next; g5ScrubVer++; }
}
function g5DrawScrubber(preview) {
  const c = g5Deck?.querySelector('#g5-scrubber'); if (!c || !g5State.scrubber) return;
  if (g5ScrubDirty || !c._ctx) { const r = c.getBoundingClientRect(); const dpr = Math.min(1.5, window.devicePixelRatio || 1); c.width = Math.floor(r.width * dpr); c.height = Math.floor(r.height * dpr); c._dpr = dpr; c._ctx = c.getContext('2d'); c._gk = ''; g5ScrubDirty = false; }
  const ctx = c._ctx; const w = c.width, h = c.height; if (!ctx || w < 8 || h < 8) return;
  const p = g5Player(); const dur = Number(p?.getDuration?.() || 0); const pos = Number(p?.getPosition?.() || 0);
  const ratio = preview != null ? preview : (dur > 0 ? Math.max(0, Math.min(1, pos / dur)) : 0);
  const col = g5ReadColors(performance.now()); const key = `${w}|${col.primary}|${col.secondary}`;
  if (c._gk !== key) { const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, col.primary); g.addColorStop(1, col.secondary); c._g = g; c._gk = key; }
  ctx.clearRect(0, 0, w, h);
  const N = G5_SCRUB_N, dpr = c._dpr || 1, slot = w / N, bw = Math.max(1.5 * dpr, slot * 0.58), mid = h / 2, id = g5CurrentTrackId;
  const base = g5BaselineArr(id); const rec = g5Energy.get(id)?.v; const played = ratio * N; const rr = typeof ctx.roundRect === 'function';
  if (dur > 0 && g5AB.a != null) {
    const xa = (g5AB.a / dur) * w; ctx.fillStyle = col.secondary;
    if (g5AB.b != null) { const xb = (g5AB.b / dur) * w; ctx.globalAlpha = 0.14; ctx.fillRect(xa, 0, xb - xa, h); ctx.globalAlpha = 0.9; ctx.fillRect(xb - dpr * 0.5, 0, dpr, h); }
    ctx.globalAlpha = 0.9; ctx.fillRect(xa - dpr * 0.5, 0, dpr, h); ctx.globalAlpha = 1;
  }
  const bars = (from, to) => {
    ctx.beginPath();
    for (let i = from; i < to; i++) { const v = Math.max(rec ? rec[i] : 0, base[i]); const bh = Math.max(2 * dpr, v * h * 0.92); const x = i * slot + (slot - bw) / 2; if (rr) ctx.roundRect(x, mid - bh / 2, bw, bh, bw / 2); else ctx.rect(x, mid - bh / 2, bw, bh); }
    ctx.fill();
  };
  ctx.fillStyle = 'rgba(205,214,235,0.30)'; bars(Math.floor(played), N);
  ctx.fillStyle = c._g; bars(0, Math.min(N, Math.floor(played)));
  if (played > 0 && played < N) { ctx.fillStyle = '#ffffff'; ctx.globalAlpha = 0.95; ctx.fillRect(ratio * w - dpr, 0, 2 * dpr, h); ctx.globalAlpha = 1; }
}

/* ───────────────────────── Liberation Deck ───────────────────────── */
function g5EnsureDeck() {
  if (g5Deck && document.body.contains(g5Deck)) return;
  g5Deck?.remove(); g5Last = {};
  const el = document.createElement('aside');
  el.id = 'g5-orbit-deck'; el.setAttribute('aria-label', 'Gear 5 floating music player');
  el.innerHTML = `
    <div class="g5-deck-backdrop" aria-hidden="true"></div>
    <div class="g5-island" id="g5-island">
      <div class="g5-island-art"><img id="g5-i-art" alt=""><span class="g5-i-ph">${g5Icon('sparkles')}</span></div>
      <div class="g5-island-copy"><strong id="g5-i-title">Ready for the next track</strong><span id="g5-i-artist">Choose something to play</span></div>
      <div class="g5-island-ctl">
        ${g5Button('prev', 'previous', 'Previous track', 'g5-i-btn')}
        <button type="button" class="g5-play-primary g5-i-play" data-action="play" id="g5-i-play" aria-label="Play"><span>${g5Icon('play')}</span></button>
        ${g5Button('next', 'next', 'Next track', 'g5-i-btn')}
        ${g5Button('expand', 'deck-mode', 'Cycle layout', 'g5-i-btn')}
        ${g5Button('minimize', 'hide', 'Hide floating player', 'g5-i-btn')}
      </div>
      <div class="g5-island-bar" id="g5-i-bar" role="slider" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="g5-i-fill"></i></div>
    </div>
    <header class="g5-deck-header" id="g5-deck-drag">
      <div class="g5-deck-brand"><span class="g5-brand-glyph">${g5Icon('sparkles')}</span><span><strong>LIBERATION DECK</strong><small>STRAW HAT AUDIO CONSOLE</small></span></div>
      <div class="g5-deck-header-actions">
        <div class="g5-head-group">
          ${g5Button('queue', 'queue', 'Toggle queue and history', 'g5-deck-head-btn g5-head-queue')}
          ${g5Button('lyrics', 'open-lyrics', 'Open synchronized lyrics', 'g5-deck-head-btn')}
          ${g5Button('miniPlayer', 'mini', 'Open mini-player (closes this Deck)', 'g5-deck-head-btn')}
        </div>
        <span class="g5-head-sep" aria-hidden="true"></span>
        <div class="g5-head-group">
          ${g5Button('moon', 'sleep', 'Sleep timer: click to cycle Off · 15 · 30 · 60 · 90 min', 'g5-deck-head-btn')}<span class="g5-sleep-chip" hidden></span>
          ${g5Button('expand', 'deck-mode', 'Cycle layout: Island · Compact · Standard · Cinema', 'g5-deck-head-btn')}
        </div>
        <span class="g5-head-sep" aria-hidden="true"></span>
        <div class="g5-head-group">
          ${g5Button('settings', 'studio', 'Open Straw Hat Studio', 'g5-deck-head-btn')}
          ${g5Button('minimize', 'hide', 'Hide floating player', 'g5-deck-head-btn')}
        </div>
      </div>
    </header>
    <div class="g5-deck-main">
      <div class="g5-deck-artwork-wrap">
        <div class="g5-art-stage"><span class="g5-art-glow" aria-hidden="true"></span><div class="g5-deck-art-frame"><img id="g5-art" alt="Current track artwork"><div class="g5-art-placeholder" id="g5-art-empty">${g5Icon('sparkles')}</div></div></div>
      </div>
      <section class="g5-deck-track-info">
        <div class="g5-chip-row">
          <span class="g5-chip g5-chip-live"><i class="g5-live-dot"></i>NOW PLAYING<span class="g5-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></span>
          <span class="g5-chip" id="g5-codec">LOSSLESS READY</span>
          <span class="g5-chip g5-chip-hires" id="g5-hires" hidden>HI-RES</span>
        </div>
        <h2 class="g5-track-title" id="g5-title-box"><span class="g5-marquee" id="g5-title">Ready for the next track</span></h2>
        <p class="g5-track-meta"><span id="g5-artist">Choose something to play</span><i aria-hidden="true">•</i><span id="g5-album">LastWave · Gear 5 Edition</span></p>
        <div class="g5-scrub">
          <span class="g5-time" id="g5-position">0:00</span>
          <div class="g5-seek-wrap"><canvas class="g5-scrubber" id="g5-scrubber" aria-hidden="true"></canvas><input class="g5-seek" id="g5-seek" type="range" min="0" max="1000" value="0" aria-label="Seek through track"><span class="g5-seek-tip" id="g5-seek-tip" hidden>0:00</span></div>
          <button class="g5-time g5-time-toggle" id="g5-duration" type="button" data-action="toggle-remaining" title="Switch between total and remaining time">0:00</button>
        </div>
      </section>
    </div>
    <div class="g5-wave-strip">
      <div class="g5-wave-heading"><span>LIVE WAVEFORM</span><span id="g5-wave-status">WAITING FOR AUDIO</span></div>
      <canvas class="g5-wave-canvas" id="g5-spectrum" aria-label="Live audio spectrum"></canvas>
    </div>
    <footer class="g5-deck-footer">
      <div class="g5-transport">
        ${g5Button('shuffle', 'shuffle', 'Toggle shuffle', 'g5-transport-btn')}
        ${g5Button('prev', 'previous', 'Previous track', 'g5-transport-btn')}
        <button type="button" class="g5-play-primary" data-action="play" id="g5-play" aria-label="Play"><span>${g5Icon('play')}</span></button>
        ${g5Button('next', 'next', 'Next track', 'g5-transport-btn')}
        ${g5Button('repeat', 'repeat', 'Cycle repeat mode', 'g5-transport-btn g5-repeat-button')}
      </div>
      <div class="g5-extras">
        ${g5Button('heart', 'like', 'Like current track', 'g5-transport-btn g5-like-button')}
        <button type="button" class="g5-ab-button" data-action="ab-loop" id="g5-ab" aria-pressed="false" title="A–B loop: set the start here">A–B</button>
        ${g5Button('copy', 'copy-track', 'Copy "Title — Artist"', 'g5-transport-btn')}
      </div>
      <div class="g5-volume-row"><button class="g5-icon-button g5-mute" type="button" data-action="mute" id="g5-mute" aria-label="Mute" title="Mute / unmute">${g5Icon('volume')}</button><input class="g5-volume" id="g5-volume" type="range" min="0" max="100" value="70" aria-label="Volume"></div>
    </footer>
    <button type="button" class="g5-upnext" id="g5-upnext" data-action="play-next" title="Play the next track in the queue"><b>Up next</b><span id="g5-upnext-text">Queue is clear</span></button>
    <aside class="g5-queue-drawer" id="g5-queue-drawer" aria-label="Queue and history">
      <div class="g5-drawer-tabs"><button type="button" data-action="tab-queue" aria-pressed="true">UP NEXT</button><button type="button" data-action="tab-history" aria-pressed="false">HISTORY</button><span id="g5-queue-count">0</span></div>
      <div class="g5-queue-list" id="g5-queue-list"></div>
      <div class="g5-queue-list" id="g5-history-list" hidden></div>
    </aside>
    <button class="g5-resize-grip" id="g5-resize" type="button" aria-label="Resize floating player" title="Drag to resize"></button>`;
  document.body.appendChild(el); g5Deck = el; el.dataset.g5Drawer = 'queue'; g5ScrubDirty = true;
  g5ApplyDeckGeometry(); g5WireDeck(el); g5DrawDeck(); g5ApplyDeckArt();
  g5RegisterCanvas(el.querySelector('#g5-spectrum'), 'deck');
  try { g5UpdateQueue(g5Player()?.getQueue?.() || []); } catch (_) { g5UpdateQueue([]); }
  g5RenderHistory(); g5UpdateSleepUi();
}
function g5DeckBounds(mode) {
  if (mode === 'island') return { minW: 360, maxW: 620, minH: 70, maxH: 96 };
  if (mode === 'card') return { minW: 360, maxW: 560, minH: 560, maxH: 780 };
  return { minW: 440, maxW: 820, minH: 340, maxH: 700 };
}
function g5ApplyDeckGeometry() {
  if (!g5Deck) return;
  const d = g5State.deck; const mode = g5State.deckMode; const b = g5DeckBounds(mode); const pre = G5_DECK_PRESETS[mode];
  const w = Math.min(g5Clamp(d.width, b.minW, b.maxW, pre.width), Math.max(b.minW, innerWidth - 16));
  const h = Math.min(g5Clamp(d.height, b.minH, b.maxH, pre.height), Math.max(b.minH, innerHeight - 72));
  g5Deck.style.width = `${w}px`; g5Deck.style.height = `${h}px`;
  if (Number.isFinite(d.x) && Number.isFinite(d.y)) {
    g5Deck.style.left = `${Math.min(Math.max(8, d.x), Math.max(8, innerWidth - w - 8))}px`;
    g5Deck.style.top = `${Math.min(Math.max(8, d.y), Math.max(8, innerHeight - h - 8))}px`;
    g5Deck.style.right = 'auto'; g5Deck.style.bottom = 'auto';
  } else { g5Deck.style.left = 'auto'; g5Deck.style.top = 'auto'; g5Deck.style.right = '22px'; g5Deck.style.bottom = '96px'; }
  g5Deck.classList.toggle('g5-show-queue', g5State.showQueue);
  g5Deck.dataset.g5Mode = mode; g5Deck.dataset.g5Art = g5State.deckArt;
  g5Deck.dataset.g5Backdrop = g5State.deckBackdrop && g5Quality() !== 'lite' ? 'on' : 'off';
  g5Deck.dataset.g5Viz = g5State.visualizerEnabled ? 'on' : 'off'; g5Deck.dataset.g5Scrub = g5State.scrubber ? 'on' : 'off';
  g5ScrubDirty = true; g5Last.scrub = null; g5MarkCanvasesDirty(); requestAnimationFrame(() => { g5FitMarquee(); g5DrawScrubber(); });
}
function g5FitMarquee() {
  const box = g5Deck?.querySelector('#g5-title-box'); const inner = box?.firstElementChild; if (!box || !inner) return;
  const over = inner.scrollWidth - box.clientWidth;
  if (over > 4) {
    box.dataset.overflow = 'true';
    if (!g5Reduced() && g5Quality() !== 'lite') { box.dataset.marquee = 'true'; box.style.setProperty('--g5-marquee-shift', `${-(over + 24)}px`); box.style.setProperty('--g5-marquee-time', `${Math.max(9, Math.round(over / 12) + 8)}s`); }
    else delete box.dataset.marquee;
  } else { delete box.dataset.overflow; delete box.dataset.marquee; }
}
function g5RenderHistory() {
  const root = g5Deck?.querySelector('#g5-history-list'); if (!root) return; root.replaceChildren();
  const now = Date.now();
  g5History.forEach((h, i) => {
    const row = g5Make('div', 'g5-queue-item g5-history-item');
    const n = g5Make('span', 'g5-queue-number', String(i + 1).padStart(2, '0'));
    const info = g5Make('span', 'g5-queue-copy'); info.append(g5Make('strong', '', h.title || 'Unknown track'), g5Make('small', '', h.artist || 'Unknown artist'));
    const mins = Math.max(0, Math.round((now - h.at) / 60000));
    row.append(n, info, g5Make('span', 'g5-queue-time', mins < 1 ? 'now' : `${mins}m`)); root.append(row);
  });
  if (!g5History.length) root.append(g5Make('div', 'g5-queue-empty', 'Tracks you play appear here'));
}
function g5SetDrawer(tab) {
  if (!g5Deck) return; g5Deck.dataset.g5Drawer = tab;
  g5Deck.querySelector('#g5-queue-list').hidden = tab !== 'queue'; g5Deck.querySelector('#g5-history-list').hidden = tab !== 'history';
  g5Deck.querySelector('[data-action="tab-queue"]').setAttribute('aria-pressed', String(tab === 'queue'));
  g5Deck.querySelector('[data-action="tab-history"]').setAttribute('aria-pressed', String(tab === 'history'));
  if (tab === 'history') g5RenderHistory();
}
function g5WireDeck(el) {
  el.addEventListener('click', (ev) => {
    const button = ev.target.closest('[data-action]'); if (!button) return; const p = g5Player();
    switch (button.dataset.action) {
      case 'play': p?.togglePlay?.(); break;
      case 'previous': p?.previous?.(); break;
      case 'next': p?.next?.(); break;
      case 'like': { let id; try { id = p?.getCurrentTrack?.()?.id; } catch (_) {} LastWave?.library?.toggleLike?.(id); break; }
      case 'shuffle': p?.toggleShuffle?.(); break;
      case 'repeat': p?.cycleRepeat?.(); break;
      case 'mute': g5ToggleMute(); break;
      case 'sleep': g5CycleSleep(); break;
      case 'ab-loop': g5CycleAB(); return;
      case 'copy-track': g5CopyTrack(); break;
      case 'toggle-remaining': g5State.showRemaining = !g5State.showRemaining; g5Last.time = null; g5Persist(); g5StudioRefresh(); break;
      case 'queue': g5State.showQueue = !g5State.showQueue; el.classList.toggle('g5-show-queue', g5State.showQueue); g5Last.queueBtn = null; g5Persist(); g5StudioRefresh(); break;
      case 'play-next': p?.playAt?.(0); break;
      case 'tab-queue': g5SetDrawer('queue'); break;
      case 'tab-history': g5SetDrawer('history'); break;
      case 'studio': LastWave?.nav?.navigate?.(G5_ROUTE); break;
      case 'open-lyrics': g5State.lyricsCinema = true; g5ApplyRoot(); g5Persist(); LastWave?.nav?.navigate?.('/now-playing'); break;
      case 'deck-mode': g5CycleDeckMode(); break;
      case 'hide': g5ShowDeck(false); return;
      case 'mini': g5OpenMini(); return;
    }
    g5DrawDeck();
  });
  el.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !ev.altKey && !ev.ctrlKey) { ev.stopPropagation(); g5ShowDeck(false); } });

  /* Seek: label + scrubber preview while dragging, hover tooltip, commit on release. */
  const seek = el.querySelector('#g5-seek'); const tip = el.querySelector('#g5-seek-tip'); const posEl = el.querySelector('#g5-position');
  const releaseSeek = (delay = 450) => { clearTimeout(g5SeekTimer); g5SeekTimer = setTimeout(() => { g5Seeking = false; g5Last.time = null; g5Last.seek = null; g5Last.scrub = null; }, delay); };
  seek?.addEventListener('pointerdown', () => { g5Seeking = true; clearTimeout(g5SeekTimer); });
  seek?.addEventListener('pointerup', () => releaseSeek()); seek?.addEventListener('pointercancel', () => releaseSeek()); seek?.addEventListener('blur', () => releaseSeek(150));
  seek?.addEventListener('input', () => { g5Seeking = true; clearTimeout(g5SeekTimer); const dur = Number(g5Player()?.getDuration?.() || 0); const ratio = Number(seek.value) / 1000; seek.style.setProperty('--g5-progress', `${ratio * 100}%`); g5Text(posEl, g5Fmt(ratio * dur)); g5DrawScrubber(ratio); });
  seek?.addEventListener('change', () => { const duration = Number(g5Player()?.getDuration?.() || 0); if (duration > 0) g5Player()?.seek?.((Number(seek.value) / 1000) * duration); releaseSeek(); });
  const hoverTip = (ev) => {
    if (!tip || !seek) return; const r = seek.getBoundingClientRect(); if (!r.width) return;
    const ratio = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)); const dur = Number(g5Player()?.getDuration?.() || 0);
    tip.hidden = dur <= 0; tip.textContent = g5Fmt(ratio * dur); tip.style.left = `${ratio * 100}%`;
  };
  seek?.addEventListener('pointermove', hoverTip); seek?.addEventListener('pointerenter', hoverTip); seek?.addEventListener('pointerleave', () => { if (tip) tip.hidden = true; });
  /* Island progress line: click or drag to seek. */
  const bar = el.querySelector('#g5-i-bar'); let barDrag = false;
  const barSeek = (ev) => { const r = bar.getBoundingClientRect(); const dur = Number(g5Player()?.getDuration?.() || 0); if (r.width && dur > 0) g5Player()?.seek?.(Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * dur); };
  bar?.addEventListener('pointerdown', (ev) => { barDrag = true; bar.setPointerCapture?.(ev.pointerId); barSeek(ev); });
  bar?.addEventListener('pointermove', (ev) => { if (barDrag) barSeek(ev); });
  bar?.addEventListener('pointerup', () => { barDrag = false; }); bar?.addEventListener('pointercancel', () => { barDrag = false; });

  /* Volume: slider + wheel over the volume row. */
  const volume = el.querySelector('#g5-volume');
  const setVol = (value) => { const v = Math.max(0, Math.min(100, Number(value) || 0)); volume.value = String(v); volume.style.setProperty('--g5-volume', `${v}%`); if (v > 0) g5State.lastVolume = Math.max(0.05, v / 100); g5Player()?.setVolume?.(v / 100); g5Last.vol = null; };
  volume?.addEventListener('input', () => setVol(volume.value)); volume?.addEventListener('change', () => g5Persist());
  el.querySelector('.g5-volume-row')?.addEventListener('wheel', (ev) => { ev.preventDefault(); setVol(Number(volume.value) + (ev.deltaY < 0 ? 5 : -5)); g5Persist(); }, { passive: false });

  /* Drag uses transforms (no layout per move) and soft-snaps to the screen edges. */
  let drag = null; const snap = (v, min, max) => (Math.abs(v - min) < 18 ? min : Math.abs(v - max) < 18 ? max : v);
  const startDrag = (ev) => {
    if (ev.target.closest('button, input, [data-no-drag], .g5-island-bar')) return;
    const r = el.getBoundingClientRect(); drag = { x: ev.clientX, y: ev.clientY, left: r.left, top: r.top, nl: r.left, nt: r.top };
    ev.currentTarget.setPointerCapture?.(ev.pointerId); el.classList.add('g5-dragging');
  };
  const moveDrag = (ev) => {
    if (!drag) return; const maxL = Math.max(8, innerWidth - el.offsetWidth - 8); const maxT = Math.max(8, innerHeight - el.offsetHeight - 8);
    drag.nl = snap(Math.min(Math.max(8, drag.left + ev.clientX - drag.x), maxL), 8, maxL); drag.nt = snap(Math.min(Math.max(8, drag.top + ev.clientY - drag.y), maxT), 8, maxT);
    el.style.transform = `translate3d(${drag.nl - drag.left}px, ${drag.nt - drag.top}px, 0)`;
  };
  const stopDrag = () => {
    if (!drag) return; const d = drag; drag = null; el.classList.remove('g5-dragging'); el.style.transform = '';
    el.style.left = `${Math.round(d.nl)}px`; el.style.top = `${Math.round(d.nt)}px`; el.style.right = 'auto'; el.style.bottom = 'auto';
    g5State.deck.x = Math.round(d.nl); g5State.deck.y = Math.round(d.nt); g5Persist();
  };
  for (const handle of [el.querySelector('#g5-deck-drag'), el.querySelector('#g5-island')]) {
    handle?.addEventListener('pointerdown', startDrag); handle?.addEventListener('pointermove', moveDrag);
    handle?.addEventListener('pointerup', stopDrag); handle?.addEventListener('pointercancel', stopDrag);
  }

  /* Resize with per-layout limits. */
  const grip = el.querySelector('#g5-resize'); let resize = null;
  grip?.addEventListener('pointerdown', (ev) => { ev.preventDefault(); resize = { x: ev.clientX, y: ev.clientY, w: el.offsetWidth, h: el.offsetHeight }; grip.setPointerCapture?.(ev.pointerId); });
  grip?.addEventListener('pointermove', (ev) => {
    if (!resize) return; const b = g5DeckBounds(g5State.deckMode); const pre = G5_DECK_PRESETS[g5State.deckMode];
    const w = g5Clamp(resize.w + ev.clientX - resize.x, b.minW, Math.min(b.maxW, innerWidth - 16), pre.width);
    const h = g5Clamp(resize.h + ev.clientY - resize.y, b.minH, Math.min(b.maxH, innerHeight - 16), pre.height);
    el.style.width = `${w}px`; el.style.height = `${h}px`; g5State.deck.width = w; g5State.deck.height = h;
  });
  const stopResize = () => {
    if (!resize) return; resize = null; const r = el.getBoundingClientRect();
    g5State.deck.x = Math.round(r.left); g5State.deck.y = Math.round(r.top); g5State.deck.width = el.offsetWidth; g5State.deck.height = el.offsetHeight;
    g5Persist(); g5ScrubDirty = true; g5MarkCanvasesDirty(); g5RequestLoop(); requestAnimationFrame(() => { g5FitMarquee(); g5DrawScrubber(); });
  };
  grip?.addEventListener('pointerup', stopResize); grip?.addEventListener('pointercancel', stopResize);
  el.querySelector('#g5-queue-list')?.addEventListener('click', (ev) => { const item = ev.target.closest('[data-queue-index]'); if (item) g5Player()?.playAt?.(Number(item.dataset.queueIndex)); });
}
function g5ShowDeck(show) {
  g5State.deckVisible = Boolean(show);
  if (g5State.deckVisible) { g5EnsureDeck(); if (g5Deck) g5Deck.hidden = false; g5DrawDeck(); }
  else { if (g5Deck) g5UnregisterCanvas(g5Deck.querySelector('#g5-spectrum')); g5Deck?.remove(); g5Deck = null; g5Last = {}; }
  g5Persist(); g5StudioRefresh(); g5RequestLoop();
}
function g5UpdateQueue(queue) {
  const root = g5Deck?.querySelector('#g5-queue-list'); if (!root) return; root.replaceChildren();
  const list = (Array.isArray(queue) ? queue : []).slice(0, 12); g5Text(g5Deck.querySelector('#g5-queue-count'), String(list.length)); g5NextTrack = list[0] || null; g5Last.upnext = null;
  list.forEach((track, i) => {
    const b = g5Make('button', 'g5-queue-item'); b.type = 'button'; b.dataset.queueIndex = String(i);
    const n = g5Make('span', 'g5-queue-number', String(i + 1).padStart(2, '0'));
    const info = g5Make('span', 'g5-queue-copy'); info.append(g5Make('strong', '', track?.title || 'Unknown track'), g5Make('small', '', track?.artist || 'Unknown artist'));
    b.append(n, info, g5Make('span', 'g5-queue-time', g5Fmt(track?.durationSec || 0))); root.append(b);
  });
  if (!list.length) root.append(g5Make('div', 'g5-queue-empty', 'Your queue is clear'));
  g5DrawUpNext();
}
let g5NextTrack = null;
function g5DrawUpNext() {
  if (!g5Deck) return; const t = g5NextTrack;
  if (!g5Diff('upnext', t ? `${t.title}|${t.artist}` : '')) return;
  g5Text(g5Deck.querySelector('#g5-upnext-text'), t ? `${t.title || 'Unknown track'} — ${t.artist || 'Unknown artist'}` : 'Queue is clear');
  g5Deck.querySelector('#g5-upnext')?.toggleAttribute('disabled', !t);
}
/* Every DOM write is diffed against the last value, so calling this often is cheap. */
function g5DrawDeck() {
  if (!g5Deck) return; const s = g5Snapshot(), t = s.track;
  const codecParts = [];
  if (t?.codec) codecParts.push(String(t.codec).toUpperCase()); if (t?.bitDepth) codecParts.push(`${t.bitDepth}-BIT`);
  if (t?.sampleRateHz) codecParts.push(`${(Number(t.sampleRateHz) / 1000).toFixed(Number(t.sampleRateHz) % 1000 ? 1 : 0)} kHz`);
  const codec = codecParts.length ? codecParts.join(' · ') : 'LOSSLESS READY';
  const hires = Number(t?.bitDepth) > 16 || Number(t?.sampleRateHz) > 48000;
  if (g5Diff('track', [t?.id, t?.title, t?.artist, t?.album, t?.artworkUrl, codec].join('\u241f'))) {
    g5SetArt(g5Deck.querySelector('#g5-art'), t); g5SetArt(g5Deck.querySelector('#g5-i-art'), t);
    const empty = g5Deck.querySelector('#g5-art-empty'); if (empty) empty.hidden = Boolean(t?.artworkUrl);
    g5Deck.querySelector('.g5-island-art')?.classList.toggle('has-art', Boolean(t?.artworkUrl));
    g5Text(g5Deck.querySelector('#g5-title'), t?.title, 'Ready for the next track'); g5Text(g5Deck.querySelector('#g5-artist'), t?.artist, 'Choose something to play');
    g5Text(g5Deck.querySelector('#g5-album'), t?.album, 'LastWave · Gear 5 Edition'); g5Text(g5Deck.querySelector('#g5-codec'), codec);
    const hi = g5Deck.querySelector('#g5-hires'); if (hi) hi.hidden = !hires;
    g5Text(g5Deck.querySelector('#g5-i-title'), t?.title, 'Ready for the next track'); g5Text(g5Deck.querySelector('#g5-i-artist'), t?.artist, 'Choose something to play');
    g5Last.scrub = null; requestAnimationFrame(g5FitMarquee);
  }
  if (t?.id !== g5CurrentTrackId) { g5CurrentTrackId = t?.id || null; g5AB = { a: null, b: null }; g5Last.ab = null; g5SampleArtwork(t); }
  if (g5Diff('layout', `${g5State.deckMode}|${g5State.deckArt}|${g5State.deckBackdrop}|${g5State.visualizerEnabled}|${g5State.scrubber}|${g5Quality()}`)) {
    g5Deck.dataset.g5Mode = g5State.deckMode; g5Deck.dataset.g5Art = g5State.deckArt; g5Deck.dataset.g5Viz = g5State.visualizerEnabled ? 'on' : 'off'; g5Deck.dataset.g5Scrub = g5State.scrubber ? 'on' : 'off';
    g5Deck.dataset.g5Backdrop = g5State.deckBackdrop && g5Quality() !== 'lite' ? 'on' : 'off';
    const label = G5_DECK_MODES.find((m) => m.id === g5State.deckMode)?.label || 'Standard';
    g5Deck.querySelectorAll('[data-action="deck-mode"]').forEach((b) => { b.title = `Layout: ${label} (click to cycle)`; });
    g5ScrubDirty = true; g5Last.scrub = null;
  }
  if (g5Diff('play', `${s.playing}|${s.buffering}`)) {
    for (const id of ['#g5-play', '#g5-i-play']) { const play = g5Deck.querySelector(id); if (play) { play.innerHTML = `<span>${g5Icon(s.playing ? 'pause' : 'play')}</span>`; play.setAttribute('aria-label', s.playing ? 'Pause' : 'Play'); play.classList.toggle('is-playing', s.playing); } }
    g5Deck.dataset.g5Playing = s.playing ? 'true' : 'false'; g5Deck.dataset.g5Buffering = s.buffering ? 'true' : 'false';
    g5Text(g5Deck.querySelector('#g5-wave-status'), s.buffering ? 'BUFFERING' : s.playing ? 'PLAYING LIVE' : 'READY');
  }
  let liked = false; try { liked = t?.id ? Boolean(LastWave?.library?.isLiked?.(t.id)) : false; } catch (_) {}
  if (g5Diff('like', liked)) g5Deck.querySelector('[data-action="like"]')?.setAttribute('aria-pressed', String(liked));
  if (g5Diff('shuffle', s.shuffle)) g5Deck.querySelector('[data-action="shuffle"]')?.setAttribute('aria-pressed', String(s.shuffle));
  if (g5Diff('repeat', s.repeat)) { const r = g5Deck.querySelector('[data-action="repeat"]'); if (r) { r.setAttribute('aria-pressed', String(s.repeat !== 'off')); r.dataset.repeat = String(s.repeat); r.title = `Repeat: ${s.repeat}`; } }
  if (g5Diff('queueBtn', g5State.showQueue)) g5Deck.querySelector('.g5-head-queue')?.setAttribute('aria-pressed', String(g5State.showQueue));
  g5DrawUpNext();
  if (g5Diff('ab', `${g5AB.a}|${g5AB.b}`)) {
    const ab = g5Deck.querySelector('#g5-ab'); const st = g5AB.a == null ? 'off' : g5AB.b == null ? 'a' : 'ab';
    if (ab) { ab.dataset.ab = st; ab.setAttribute('aria-pressed', String(st !== 'off')); ab.textContent = st === 'a' ? 'A…' : 'A–B'; ab.title = st === 'off' ? 'A–B loop: set the start here' : st === 'a' ? 'A–B loop: set the end here' : `Looping ${g5Fmt(g5AB.a)} → ${g5Fmt(g5AB.b)} (click to clear)`; }
  }
  /* Loop playback between A and B. */
  if (g5AB.a != null && g5AB.b != null && s.playing && s.position >= g5AB.b && performance.now() - g5ABJump > 600) { g5ABJump = performance.now(); g5Player()?.seek?.(g5AB.a); }
  const pos = Math.floor(s.position), dur = Math.floor(s.duration);
  if (!g5Seeking && g5Diff('time', `${pos}|${dur}|${g5State.showRemaining}`)) {
    g5Text(g5Deck.querySelector('#g5-position'), g5Fmt(pos)); g5Text(g5Deck.querySelector('#g5-duration'), g5State.showRemaining ? `-${g5Fmt(Math.max(0, dur - pos))}` : g5Fmt(dur));
  }
  const ratio = s.duration > 0 ? Math.max(0, Math.min(1, s.position / s.duration)) : 0; const v = Math.round(ratio * 1000);
  const seek = g5Deck.querySelector('#g5-seek');
  if (seek && !g5Seeking && g5Diff('seek', v)) { seek.value = String(v); seek.style.setProperty('--g5-progress', `${ratio * 100}%`); seek.setAttribute('aria-valuetext', `${g5Fmt(pos)} of ${g5Fmt(dur)}`); }
  if (g5Diff('ibar', v)) { const fill = g5Deck.querySelector('#g5-i-fill'); if (fill) fill.style.transform = `scaleX(${ratio})`; g5Deck.querySelector('#g5-i-bar')?.setAttribute('aria-valuenow', String(Math.round(ratio * 100))); }
  if (g5State.scrubber && g5Deck.dataset.g5Mode !== 'island') {
    if (s.playing) g5RecordEnergy(t?.id, ratio);
    if (!g5Seeking && g5Diff('scrub', `${Math.round(ratio * 500)}|${g5ScrubVer}|${g5AB.a}|${g5AB.b}`)) g5DrawScrubber(null);
  }
  const vol = g5Deck.querySelector('#g5-volume');
  if (vol && document.activeElement !== vol) {
    const value = Math.round(Math.max(0, Math.min(1, s.volume)) * 100);
    if (g5Diff('vol', value)) { vol.value = String(value); vol.style.setProperty('--g5-volume', `${value}%`); const mute = g5Deck.querySelector('#g5-mute'); if (mute) { mute.innerHTML = g5Icon(value === 0 ? 'mute' : 'volume'); mute.setAttribute('aria-pressed', String(value === 0)); } }
  }
}

/* ───────────────────────── Native mini-player repair ─────────────────────────
   Native controls and window chrome are never replaced. If the host exposes two identical
   time-labelled seek rows, only the standalone top row is hidden. */
function g5VisibleTimeLabels(root) {
  const re = /^\d{1,2}:\d{2}$/;
  return Array.from(root.querySelectorAll('span,div,p,small,strong,label,time'))
    .filter((el) => el.children.length === 0 && re.test((el.textContent || '').trim()))
    .map((el) => ({ el, text: (el.textContent || '').trim(), rect: el.getBoundingClientRect() }))
    .filter((x) => x.rect.width > 0 && x.rect.height > 0);
}
function g5MiniSeekRows(host) {
  const hostRect = host.getBoundingClientRect(); const candidates = [];
  for (const range of Array.from(host.querySelectorAll('input[type="range"], [role="slider"]'))) {
    let node = range.parentElement; let best = null;
    while (node && node !== host) {
      const controls = node.querySelectorAll('input[type="range"], [role="slider"]'); const times = g5VisibleTimeLabels(node); const rect = node.getBoundingClientRect();
      if (controls.length === 1 && times.length >= 2 && rect.width >= hostRect.width * 0.48 && rect.height <= Math.max(84, hostRect.height * 0.62)) {
        const ordered = times.sort((a, b) => a.rect.left - b.rect.left);
        best = { node, pair: `${ordered[0].text}|${ordered[ordered.length - 1].text}`, rect, hasButtons: node.querySelectorAll('button').length > 0, hasImages: node.querySelectorAll('img').length > 0 };
      }
      node = node.parentElement;
    }
    if (best && !candidates.some((x) => x.node === best.node)) candidates.push(best);
  }
  return candidates;
}
function g5RepairMini(host) {
  for (const row of g5MiniMarkedRows) row.removeAttribute('data-gear5-duplicate-seek-row');
  g5MiniMarkedRows.clear();
  for (const row of Array.from(host.querySelectorAll('[data-gear5-empty-mini-lyric="true"]'))) row.removeAttribute('data-gear5-empty-mini-lyric');
  const groups = new Map();
  for (const row of g5MiniSeekRows(host)) { if (!groups.has(row.pair)) groups.set(row.pair, []); groups.get(row.pair).push(row); }
  for (const group of groups.values()) {
    if (group.length < 2) continue;
    const top = group.filter((r) => !r.hasButtons && !r.hasImages).sort((a, b) => a.rect.top - b.rect.top)[0];
    const secondRowBelow = top && group.some((r) => r.node !== top.node && r.rect.top > top.rect.top + 8);
    if (top && secondRowBelow && top.rect.height <= Math.max(72, host.getBoundingClientRect().height * 0.46)) { top.node.setAttribute('data-gear5-duplicate-seek-row', 'true'); g5MiniMarkedRows.add(top.node); }
  }
  /* An empty lyrics strip rendered as a lone ♪ glyph: hide only a narrow, non-interactive row. */
  const lyricRoots = Array.from(host.querySelectorAll('[data-lw="mini-player-lyrics"], [class*="lyric" i], [aria-label*="lyric" i]'));
  for (const lyrics of lyricRoots) lyrics.dataset.gear5Empty = (lyrics.textContent || '').replace(/[♪♫♬\s]/g, '').trim() ? 'false' : 'true';
  if (!lyricRoots.length) {
    const hostWidth = host.getBoundingClientRect().width;
    for (const leaf of Array.from(host.querySelectorAll('span,p,small,strong,div'))) {
      if (leaf.children.length || !/^[♪♫♬\s]+$/.test(leaf.textContent || '')) continue;
      let row = leaf.parentElement;
      while (row && row !== host) {
        const r = row.getBoundingClientRect();
        if (r.width >= hostWidth * 0.42 && r.height <= 58 && !row.querySelector('button,input,select,textarea,img,[role="slider"]')) { row.setAttribute('data-gear5-empty-mini-lyric', 'true'); break; }
        row = row.parentElement;
      }
    }
  }
}
function g5EnsureMini() {
  const host = document.querySelector('[data-lw="mini-player"]');
  if (g5MiniHost && g5MiniHost !== host) {
    delete g5MiniHost.dataset.gear5Look; delete g5MiniHost.dataset.gear5Lyrics;
    g5MiniHost.querySelectorAll('[data-lw="mini-player-lyrics"]').forEach((n) => delete n.dataset.gear5Empty);
    for (const row of g5MiniMarkedRows) row.removeAttribute('data-gear5-duplicate-seek-row'); g5MiniMarkedRows.clear();
  }
  g5MiniHost = host || null; if (!host) return;
  if (g5Deck || g5State.deckVisible) g5ShowDeck(false); /* never show the Deck inside / beside the mini-player */
  if (host.dataset.gear5Look !== g5State.miniLook) host.dataset.gear5Look = g5State.miniLook;
  const flag = g5State.miniLyrics ? 'on' : 'off'; if (host.dataset.gear5Lyrics !== flag) host.dataset.gear5Lyrics = flag;
  g5RepairMini(host);
}
function g5DrawMini() { g5SetAttr('gear5Playing', g5Player()?.isPlaying?.() ? 'true' : 'false'); g5EnsureMini(); }
function g5ScheduleMini() {
  if (g5MiniRepairRaf || g5MiniTimer) return;
  const run = () => { g5MiniRepairRaf = requestAnimationFrame(() => { g5MiniRepairRaf = 0; g5LastMiniRepair = performance.now(); g5DrawMini(); }); };
  const wait = 250 - (performance.now() - g5LastMiniRepair);
  if (wait <= 16) run(); else g5MiniTimer = setTimeout(() => { g5MiniTimer = 0; run(); }, wait);
}
function g5UnmountMini() {
  if (g5MiniRepairRaf) { cancelAnimationFrame(g5MiniRepairRaf); g5MiniRepairRaf = 0; }
  if (g5MiniTimer) { clearTimeout(g5MiniTimer); g5MiniTimer = 0; }
  if (g5MiniHost) { delete g5MiniHost.dataset.gear5Look; delete g5MiniHost.dataset.gear5Lyrics; g5MiniHost.querySelectorAll('[data-lw="mini-player-lyrics"]').forEach((n) => delete n.dataset.gear5Empty); }
  for (const row of g5MiniMarkedRows) row.removeAttribute('data-gear5-duplicate-seek-row'); g5MiniMarkedRows.clear();
  g5MiniHost?.querySelectorAll('[data-gear5-empty-mini-lyric="true"]').forEach((row) => row.removeAttribute('data-gear5-empty-mini-lyric'));
  g5MiniHost = null;
}

/* ───────────────────────── one render loop for every canvas ───────────────────────── */
const g5Targets = new Map(); /* canvas → { kind, dirty, ctx, sm, pk, v, dpr } */
let g5Ro = null;
try { if (typeof ResizeObserver !== 'undefined') g5Ro = new ResizeObserver((entries) => { for (const e of entries) { const t = g5Targets.get(e.target); if (t) t.dirty = true; } g5RequestLoop(); }); } catch (_) {}
let g5Raf = 0; let g5LastPaint = 0; let g5LastDeckDraw = 0; let g5SettleUntil = 0;
let g5AdaptCap = 60; let g5FrameMs = 0; let g5Gap = 0; let g5SlowFrames = 0; let g5Fps = 0; let g5FpsCount = 0; let g5FpsStamp = 0;
let g5Bins = new Array(48).fill(0); let g5Beat = 0; let g5BeatSet = -1; let g5Colors = { at: -1e9 }; let g5EdgeEl = null;
const g5IsPlaying = () => { try { return Boolean(g5Player()?.isPlaying?.()); } catch (_) { return false; } };
const g5Interval = () => 1000 / Math.max(10, Math.min(g5State.vizFps, g5AdaptCap));
function g5InvalidateColors() { g5Colors.at = -1e9; }
function g5RegisterCanvas(canvas, kind) { if (!canvas || g5Targets.has(canvas)) return; g5Targets.set(canvas, { kind, dirty: true }); g5Ro?.observe(canvas); g5RequestLoop(); }
function g5UnregisterCanvas(canvas) { if (!canvas) return; g5Ro?.unobserve(canvas); g5Targets.delete(canvas); }
function g5MarkCanvasesDirty() { for (const t of g5Targets.values()) t.dirty = true; g5ScrubDirty = true; }
function g5LoopWanted() {
  if (document.hidden || g5Reduced() || g5Perf() || !g5Targets.size) return false;
  return g5IsPlaying() || performance.now() < g5SettleUntil;
}
/* Starts the loop only while audio plays; otherwise paints one calm static frame. */
function g5RequestLoop() {
  if (g5LoopWanted()) { if (!g5Raf) g5Raf = requestAnimationFrame(g5Tick); }
  else { if (g5Raf) { cancelAnimationFrame(g5Raf); g5Raf = 0; } g5DrawAll(performance.now()); }
}
function g5StopLoop() { if (g5Raf) { cancelAnimationFrame(g5Raf); g5Raf = 0; } }
function g5Tick(now) {
  g5Raf = 0;
  if (!g5LoopWanted()) { g5DrawAll(now); return; }
  const interval = g5Interval();
  if (now - g5LastPaint >= interval - 2) {
    const t0 = performance.now(); g5DrawAll(now); const cost = performance.now() - t0;
    g5FrameMs = g5FrameMs ? g5FrameMs * 0.9 + cost * 0.1 : cost;
    const gap = now - g5LastPaint; g5Gap = g5Gap ? g5Gap * 0.9 + gap * 0.1 : gap; g5LastPaint = now;
    g5FpsCount++; if (now - g5FpsStamp >= 1000) { g5Fps = Math.round((g5FpsCount * 1000) / (now - g5FpsStamp)); g5FpsCount = 0; g5FpsStamp = now; }
    g5AdaptCheck(interval);
  }
  if (now - g5LastDeckDraw >= 250) { g5LastDeckDraw = now; g5DrawDeck(); }
  g5Raf = requestAnimationFrame(g5Tick);
}
/* Adaptive quality only ever steps DOWN (60 → 30 → 20 → 15) when frames keep arriving late. */
function g5AdaptCheck(interval) {
  if (!g5State.adaptive) return;
  if (g5Gap > interval * 1.55 || g5FrameMs > interval * 0.5) g5SlowFrames++; else g5SlowFrames = Math.max(0, g5SlowFrames - 2);
  if (g5SlowFrames > 45) {
    g5SlowFrames = 0; g5Gap = 0; g5FrameMs = 0;
    const cur = Math.min(g5State.vizFps, g5AdaptCap); const next = cur > 30 ? 30 : cur > 20 ? 20 : cur > 15 ? 15 : 0;
    if (next) { g5AdaptCap = next; g5Toast('Adaptive quality', `Visualizer lowered to ${next} fps to keep everything smooth.`, 'info'); g5StudioPerfRefresh(); }
  }
}
function g5DrawAll(now) {
  const playing = g5IsPlaying();
  if (g5Deck && g5State.beatGlow && g5Quality() !== 'lite') {
    let sum = 0; for (let i = 0; i < 5; i++) sum += Number(g5Bins[i]) || 0;
    const bass = playing ? Math.min(1, (sum / 5) * 1.25 * (g5State.waveSensitivity / 100)) : 0;
    g5Beat = Math.max(bass, g5Beat * 0.82);
    if (Math.abs(g5Beat - g5BeatSet) > 0.02) { g5BeatSet = g5Beat; g5Deck.style.setProperty('--g5-beat', g5Beat.toFixed(2)); }
  }
  for (const [canvas, t] of g5Targets) {
    if (!canvas.isConnected) { g5Targets.delete(canvas); g5Ro?.unobserve(canvas); continue; }
    if (t.kind === 'edge') g5RenderEdge(canvas, t, now, playing); else g5RenderWave(canvas, t, g5State.visualizer, now, playing);
  }
}
function g5OnSpectrum(frame) { if (Array.isArray(frame?.bins)) g5Bins = frame.bins; }

/* ───────────────────────── Edge Spectrum (a thin live line above the player bar) ───────────────────────── */
const g5EdgeWanted = () => g5State.edgeSpectrum && g5Quality() !== 'lite' && !g5Perf() && !g5Reduced() && Boolean(document.querySelector('[data-lw="player-bar"]'));
function g5SyncEdge() {
  const want = g5EdgeWanted();
  if (want && !g5EdgeEl) { const c = document.createElement('canvas'); c.id = 'g5-edge'; c.setAttribute('aria-hidden', 'true'); document.body.appendChild(c); g5EdgeEl = c; g5RegisterCanvas(c, 'edge'); }
  else if (!want && g5EdgeEl) { g5UnregisterCanvas(g5EdgeEl); g5EdgeEl.remove(); g5EdgeEl = null; }
  g5PlaceEdge();
}
/* The dock may float with margins: hug its real top edge instead of assuming a full-width bar. */
function g5PlaceEdge() {
  if (!g5EdgeEl) return; const bar = document.querySelector('[data-lw="player-bar"]'); if (!bar) return;
  const r = bar.getBoundingClientRect(); if (r.width < 50 || r.height < 10) return;
  const w = `${Math.round(r.width - 28)}px`, l = `${Math.round(r.left + 14)}px`, b = `${Math.round(window.innerHeight - r.top - 1)}px`;
  if (g5EdgeEl.style.width !== w || g5EdgeEl.style.left !== l || g5EdgeEl.style.bottom !== b) { g5EdgeEl.style.width = w; g5EdgeEl.style.left = l; g5EdgeEl.style.bottom = b; const t = g5Targets.get(g5EdgeEl); if (t) t.dirty = true; }
}

/* ───────────────────────── drawing ───────────────────────── */
function g5ReadColors(now) {
  if (now - g5Colors.at < 500 && g5Colors.primary) return g5Colors;
  const st = getComputedStyle(g5Root);
  g5Colors = { at: now, primary: st.getPropertyValue('--g5-primary').trim() || '#9d91ec', secondary: st.getPropertyValue('--g5-secondary').trim() || '#e5c991', tertiary: st.getPropertyValue('--g5-tertiary').trim() || '#70cdd2' };
  return g5Colors;
}
function g5SizeTarget(canvas, t) {
  const rect = canvas.getBoundingClientRect(); const dpr = Math.min(t.kind === 'edge' ? 1 : 1.5, window.devicePixelRatio || 1);
  const w = Math.floor(rect.width * dpr), h = Math.floor(rect.height * dpr);
  if (canvas.width !== w) canvas.width = w; if (canvas.height !== h) canvas.height = h;
  t.dpr = dpr; t.dirty = false; t.gradKey = '';
}
function g5Values(t, playing) {
  const sm = t.sm || (t.sm = new Array(48).fill(0.03)); const pk = t.pk || (t.pk = new Array(48).fill(0)); const v = t.v || (t.v = new Array(48)); const sens = g5State.waveSensitivity / 100;
  for (let i = 0; i < 48; i++) {
    const target = playing ? Math.max(0, Math.min(1, (Number(g5Bins[i]) || 0) * sens)) : 0.03;
    sm[i] = Math.max(target, sm[i] * (playing ? 0.78 : 0.86)); v[i] = Math.min(1, sm[i]); pk[i] = Math.max(v[i], pk[i] - 0.012);
  }
  return v;
}
function g5Grad(t, ctx, w, col, alpha) {
  const key = `${w}|${col.primary}|${col.secondary}|${col.tertiary}`;
  if (t.gradKey !== key) { const g = ctx.createLinearGradient(0, 0, w, 0); g.addColorStop(0, col.primary); g.addColorStop(0.5, col.tertiary); g.addColorStop(1, col.secondary); t.grad = g; t.gradKey = key; }
  return t.grad;
}
function g5Curve(ctx, pts) {
  ctx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2; ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my); }
  const last = pts[pts.length - 1]; ctx.lineTo(last.x, last.y);
}
function g5Prep(canvas, t) {
  if (t.dirty || !t.ctx) { g5SizeTarget(canvas, t); if (!t.ctx) t.ctx = canvas.getContext('2d', { desynchronized: true }); }
  if (!t.ctx || canvas.width < 8 || canvas.height < 8) return null;
  t.ctx.clearRect(0, 0, canvas.width, canvas.height); return t.ctx;
}
function g5RenderEdge(canvas, t, now, playing) {
  const ctx = g5Prep(canvas, t); if (!ctx) return;
  const v = g5Values(t, playing); let max = 0; for (let i = 0; i < 48; i++) if (v[i] > max) max = v[i];
  if (!playing && max < 0.05) return;
  const w = canvas.width, h = canvas.height; const col = g5ReadColors(now); const grad = g5Grad(t, ctx, w, col);
  const pts = []; for (let i = 0; i < 48; i++) pts.push({ x: (i / 47) * w, y: h - 1.5 - v[i] * (h - 4) });
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.fillStyle = grad;
  ctx.beginPath(); g5Curve(ctx, pts); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.globalAlpha = 0.16; ctx.fill();
  ctx.beginPath(); g5Curve(ctx, pts); ctx.globalAlpha = 0.95; ctx.lineWidth = 1.6; ctx.strokeStyle = grad; ctx.stroke(); ctx.globalAlpha = 1;
}
function g5RenderWave(canvas, t, mode, now, playing) {
  const ctx = g5Prep(canvas, t); if (!ctx) return;
  const w = canvas.width, h = canvas.height, dpr = t.dpr || 1; const col = g5ReadColors(now); const grad = g5Grad(t, ctx, w, col);
  const v = g5Values(t, playing); const pk = t.pk; const rr = typeof ctx.roundRect === 'function';
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (mode === 'radial') {
    const cx = w / 2, cy = h / 2, rx = w * 0.27, ry = h * 0.29, bx = w * 0.12, by = h * 0.22;
    ctx.strokeStyle = grad; ctx.lineWidth = Math.max(1.2, dpr * 1.5); ctx.globalAlpha = 0.85; ctx.beginPath();
    for (let i = 0; i < 48; i++) { const a = (i / 48) * Math.PI * 2 - Math.PI / 2; const c = Math.cos(a), s = Math.sin(a); ctx.moveTo(cx + c * rx, cy + s * ry); ctx.lineTo(cx + c * (rx + v[i] * bx), cy + s * (ry + v[i] * by)); }
    ctx.stroke(); ctx.globalAlpha = 0.26; ctx.lineWidth = dpr; ctx.strokeStyle = col.secondary; ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.8, ry * 0.8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1; return;
  }
  if (mode === 'bars') {
    const gap = Math.max(2, dpr * 2), bw = (w - gap * 49) / 48; const rad = Math.min(bw / 2, 3 * dpr);
    ctx.fillStyle = grad; ctx.globalAlpha = 0.92; ctx.beginPath();
    for (let i = 0; i < 48; i++) { const bh = Math.max(2 * dpr, v[i] * h * 0.8), x = gap + i * (bw + gap), y = h - bh - dpr; if (rr) ctx.roundRect(x, y, bw, bh, rad); else ctx.rect(x, y, bw, bh); }
    ctx.fill(); ctx.fillStyle = col.secondary; ctx.globalAlpha = 0.8; ctx.beginPath();
    for (let i = 0; i < 48; i++) ctx.rect(gap + i * (bw + gap), h - Math.max(2 * dpr, pk[i] * h * 0.8) - dpr - 3.5 * dpr, bw, 2 * dpr);
    ctx.fill(); ctx.globalAlpha = 1; return;
  }
  if (mode === 'mirror') {
    const gap = Math.max(2, dpr * 1.6), bw = (w - gap * 49) / 48, mid = h / 2, rad = Math.min(bw / 2, 3 * dpr);
    ctx.fillStyle = grad; ctx.globalAlpha = 0.9; ctx.beginPath();
    for (let i = 0; i < 48; i++) { const hh = Math.max(1.5 * dpr, v[i] * h * 0.46), x = gap + i * (bw + gap); if (rr) ctx.roundRect(x, mid - hh, bw, hh * 2, rad); else ctx.rect(x, mid - hh, bw, hh * 2); }
    ctx.fill(); ctx.globalAlpha = 1; return;
  }
  if (mode === 'aurora') {
    const base = h * 0.94; const layers = [{ shift: 0, amp: 1, alpha: 0.34, lw: 1.8 }, { shift: 5, amp: 0.74, alpha: 0.24, lw: 1.3 }, { shift: -7, amp: 0.52, alpha: 0.18, lw: 1 }];
    ctx.fillStyle = grad; ctx.strokeStyle = grad;
    layers.forEach((L, li) => {
      const pts = []; for (let i = 0; i < 48; i++) { const j = (i + L.shift + 48) % 48; const avg = (v[(j + 47) % 48] + 2 * v[j] + v[(j + 1) % 48]) / 4; pts.push({ x: (i / 47) * w, y: base - (0.07 + avg * 0.88 * L.amp) * h * 0.9 }); }
      ctx.beginPath(); g5Curve(ctx, pts); ctx.lineTo(w, h); ctx.lineTo(0, h); ctx.closePath(); ctx.globalAlpha = L.alpha; ctx.fill();
      ctx.beginPath(); g5Curve(ctx, pts); ctx.globalAlpha = 0.95 - li * 0.2; ctx.lineWidth = Math.max(1, L.lw * dpr); ctx.stroke();
    });
    ctx.globalAlpha = 1; return;
  }
  if (mode === 'dual') {
    const mid = h / 2; ctx.strokeStyle = grad; ctx.lineWidth = Math.max(1.5, 1.8 * dpr);
    for (const dir of [-1, 1]) { ctx.beginPath(); for (let i = 0; i < 48; i++) { const x = (i / 47) * w, y = mid + dir * (0.08 + v[i] * 0.34) * h; if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.globalAlpha = dir < 0 ? 0.9 : 0.56; ctx.stroke(); }
    ctx.globalAlpha = 0.2; ctx.fillStyle = grad; ctx.fillRect(0, mid - 0.5 * dpr, w, dpr); ctx.globalAlpha = 1; return;
  }
  /* Flow Wave */
  const center = h * 0.53; const pts = v.map((val, i) => ({ x: (i / 47) * w, y: center - (0.11 + val * 0.72) * h * 0.42 }));
  const mir = pts.map((p) => ({ x: p.x, y: center + (center - p.y) * 0.66 })); ctx.fillStyle = grad; ctx.strokeStyle = grad;
  ctx.beginPath(); g5Curve(ctx, mir); ctx.lineTo(w, center + 1); ctx.lineTo(0, center + 1); ctx.closePath(); ctx.globalAlpha = 0.1; ctx.fill();
  ctx.beginPath(); g5Curve(ctx, pts); ctx.lineTo(w, center); ctx.lineTo(0, center); ctx.closePath(); ctx.globalAlpha = 0.2; ctx.fill();
  ctx.beginPath(); g5Curve(ctx, pts); ctx.globalAlpha = 0.95; ctx.lineWidth = Math.max(1.5, 1.7 * dpr); ctx.stroke(); ctx.globalAlpha = 1;
}

/* ═════════════════════════ v7 modules: Insights · Looks · Automation · Keys · Health ═════════════════════════ */
const g5Esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const G5_NUMERIC = new Set(['quietFrom', 'quietTo']);

/* ───────────── Listening Insights (local, per-day totals + top artists/tracks) ───────────── */
const G5_INS_KEY = 'gear5_insights_v1';
let g5Ins = { days: {}, artists: {}, tracks: {} }; let g5InsDirty = false; let g5InsTimer = 0; let g5InsPending = null; let g5InsTick = 0;
try {
  const v = g5Store?.get?.(G5_INS_KEY, null);
  if (v && typeof v === 'object') { for (const k of ['days', 'artists', 'tracks']) if (v[k] && typeof v[k] === 'object') g5Ins[k] = v[k]; }
} catch (_) {}
const g5DayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function g5InsDay() { const k = g5DayKey(); return g5Ins.days[k] || (g5Ins.days[k] = { sec: 0, tracks: 0 }); }
function g5InsAddSeconds(sec) { if (!(sec > 0) || sec > 10) return; g5InsDay().sec += sec; g5InsDirty = true; }
function g5InsAddTrack(t) {
  if (!t?.id) return; g5InsDay().tracks++;
  const artist = String(t.artist || 'Unknown artist').slice(0, 80); g5Ins.artists[artist] = (g5Ins.artists[artist] || 0) + 1;
  const key = String(t.id).slice(0, 80); const e = g5Ins.tracks[key] || (g5Ins.tracks[key] = { t: String(t.title || 'Unknown track').slice(0, 100), a: artist, n: 0 }); e.n++;
  const days = Object.keys(g5Ins.days).sort(); while (days.length > 90) delete g5Ins.days[days.shift()];
  const trim = (obj, limit, score) => { const ks = Object.keys(obj); if (ks.length <= limit) return; ks.sort((x, y) => score(obj[y]) - score(obj[x])).slice(limit).forEach((k) => delete obj[k]); };
  trim(g5Ins.artists, 60, (v) => v); trim(g5Ins.tracks, 80, (v) => v.n); g5InsDirty = true;
}
function g5InsConfirm() { if (g5InsPending && g5IsPlaying()) { g5InsAddTrack(g5InsPending); g5InsPending = null; } }
function g5InsFlush() { if (!g5InsDirty) return; g5InsDirty = false; try { g5Store?.set?.(G5_INS_KEY, g5Ins); } catch (_) {} }
function g5InsClear() { g5Ins = { days: {}, artists: {}, tracks: {} }; g5InsDirty = true; g5InsFlush(); }
function g5InsStart() { if (!g5InsTimer) g5InsTimer = setInterval(g5InsFlush, 30000); }
function g5InsStats() {
  const week = []; for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = g5DayKey(d); week.push({ label: d.toLocaleDateString(undefined, { weekday: 'short' }), sec: g5Ins.days[k]?.sec || 0 }); }
  const all = Object.values(g5Ins.days); const today = g5Ins.days[g5DayKey()] || { sec: 0, tracks: 0 };
  return { today, week, weekSec: week.reduce((a, d) => a + d.sec, 0), allSec: all.reduce((a, d) => a + d.sec, 0), allTracks: all.reduce((a, d) => a + d.tracks, 0),
    artists: Object.entries(g5Ins.artists).sort((a, b) => b[1] - a[1]).slice(0, 5), tracks: Object.values(g5Ins.tracks).sort((a, b) => b.n - a.n).slice(0, 5) };
}
function g5RenderInsights(body, force = false) {
  if (!body) return; const s = g5InsStats(); const sig = JSON.stringify([s.today, s.week, s.allSec, s.allTracks, s.artists, s.tracks]);
  if (!force && body._sig === sig) return; body._sig = sig;
  const max = Math.max(60, ...s.week.map((d) => d.sec)); const maxA = Math.max(1, ...s.artists.map((a) => a[1])); const maxT = Math.max(1, ...s.tracks.map((t) => t.n));
  const empty = '<p class="g5s-note">Nothing yet — play some music and your insights will appear here.</p>';
  body.innerHTML = `
    <div class="g5s-stats"><div class="g5s-stat"><small>TODAY</small><strong>${g5FmtLong(s.today.sec)}</strong></div><div class="g5s-stat"><small>LAST 7 DAYS</small><strong>${g5FmtLong(s.weekSec)}</strong></div><div class="g5s-stat"><small>ALL TIME</small><strong>${g5FmtLong(s.allSec)}</strong></div><div class="g5s-stat"><small>TRACKS PLAYED</small><strong>${s.allTracks}</strong></div></div>
    <div class="g5s-grid2">
      <div class="g5s-card"><h3>Last 7 days</h3><div class="g5-week">${s.week.map((d) => `<div class="g5-week-col" title="${g5Esc(d.label)} · ${Math.round(d.sec / 60)} min"><i data-h="${Math.round((d.sec / max) * 100)}"></i><span>${g5Esc(d.label)}</span></div>`).join('')}</div></div>
      <div class="g5s-card"><h3>Top artists</h3>${s.artists.length ? s.artists.map(([n, c]) => `<div class="g5-rank"><span>${g5Esc(n)}</span><b>${c}</b><i data-w="${Math.round((c / maxA) * 100)}"></i></div>`).join('') : empty}</div>
    </div>
    <div class="g5s-card"><h3>Most played</h3>${s.tracks.length ? s.tracks.map((t) => `<div class="g5-rank"><span>${g5Esc(t.t)} <em>${g5Esc(t.a)}</em></span><b>${t.n}×</b><i data-w="${Math.round((t.n / maxT) * 100)}"></i></div>`).join('') : empty}</div>`;
  body.querySelectorAll('[data-h]').forEach((el) => el.style.setProperty('--h', `${el.dataset.h}%`));
  body.querySelectorAll('[data-w]').forEach((el) => el.style.setProperty('--w', `${el.dataset.w}%`));
}

/* ───────────── My Looks (named, saved settings bundles) ───────────── */
const G5_LOOKS_KEY = 'gear5_looks_v1'; let g5Looks = [];
try {
  const v = g5Store?.get?.(G5_LOOKS_KEY, []);
  if (Array.isArray(v)) g5Looks = v.filter((x) => x && typeof x.name === 'string' && x.settings && typeof x.settings === 'object').slice(0, 12).map((x) => ({ id: String(x.id || `look-${Math.random().toString(36).slice(2, 8)}`).slice(0, 24), name: x.name.slice(0, 32), settings: x.settings }));
} catch (_) {}
function g5PersistLooks() { try { g5Store?.set?.(G5_LOOKS_KEY, g5Looks); } catch (_) {} }
function g5SaveLook(name) {
  name = String(name || '').trim().slice(0, 32);
  if (!name) { g5Toast('My Looks', 'Give your look a name first.', 'warning'); return false; }
  if (g5Looks.length >= 12) { g5Toast('My Looks', 'You can keep up to 12 looks. Delete one first.', 'warning'); return false; }
  const s = JSON.parse(JSON.stringify(g5State)); delete s.deckVisible; delete s.deck;
  g5Looks.push({ id: `look-${Date.now().toString(36)}`, name, settings: s }); g5PersistLooks(); return true;
}
function g5ApplyLook(id) {
  const look = g5Looks.find((x) => x.id === id); if (!look) return;
  const keepDeck = g5State.deckVisible; const deckGeo = g5State.deck;
  Object.assign(g5State, g5Sanitize({ ...look.settings, deck: deckGeo })); g5State.deckVisible = keepDeck;
  if (g5State.backgroundSource === 'custom' && !g5BgImage) g5State.backgroundSource = 'preset';
  g5AfterBulkChange(); g5SyncSchedule(false); g5Toast(look.name, 'Look applied.', 'success');
}
function g5DeleteLook(id) { g5Looks = g5Looks.filter((x) => x.id !== id); g5PersistLooks(); g5RenderLooks(); }
function g5RenderLooks() {
  const list = document.querySelector('#g5-looks-list'); if (!list) return;
  if (!g5Looks.length) { list.innerHTML = '<p class="g5s-note">No saved looks yet. Set things up the way you like, name it above and save.</p>'; return; }
  list.innerHTML = g5Looks.map((l) => {
    const skin = G5_SKINS.find((s) => s.id === l.settings.skin)?.label || 'Custom'; const viz = G5_VISUALIZERS.find((v) => v.id === l.settings.visualizer)?.label || '';
    return `<div class="g5-look"><span class="g5-skin-swatch swatch-${g5Esc(l.settings.skin || 'liberation')}"></span><div><strong>${g5Esc(l.name)}</strong><small>${g5Esc(skin)} · ${g5Esc(l.settings.typeface || 'nika')} · ${g5Esc(viz)}</small></div><button class="g5-action primary" data-look-apply="${g5Esc(l.id)}">Apply</button><button class="g5-icon-button" data-look-delete="${g5Esc(l.id)}" aria-label="Delete ${g5Esc(l.name)}" title="Delete">${g5Icon('close')}</button></div>`;
  }).join('');
}

/* ───────────── Automation: scene schedule, volume safety, quiet hours, stop-after, auto-Deck ───────────── */
const G5_PERIODS = [
  { id: 'morning', key: 'schedMorning', label: 'Morning', range: '05:00 – 12:00' }, { id: 'afternoon', key: 'schedAfternoon', label: 'Afternoon', range: '12:00 – 17:00' },
  { id: 'evening', key: 'schedEvening', label: 'Evening', range: '17:00 – 22:00' }, { id: 'night', key: 'schedNight', label: 'Night', range: '22:00 – 05:00' },
];
const g5PeriodFor = (h) => (h >= 5 && h < 12 ? 'morning' : h >= 12 && h < 17 ? 'afternoon' : h >= 17 && h < 22 ? 'evening' : 'night');
let g5SchedTimer = 0; let g5LastPeriod = ''; let g5StopAfter = false; let g5LastCapToast = 0; let g5WasPlaying = false; let g5PrevTrackId = null;
function g5RunSchedule() {
  if (!g5State.schedule) return; const p = g5PeriodFor(new Date().getHours()); if (p === g5LastPeriod) return; g5LastPeriod = p;
  const id = g5State[G5_PERIODS.find((x) => x.id === p).key]; if (id && G5_SCENES.some((s) => s.id === id)) g5ApplyScene(id, true);
}
function g5SyncSchedule(applyNow) {
  if (g5SchedTimer) { clearInterval(g5SchedTimer); g5SchedTimer = 0; }
  if (!g5State.schedule) return;
  g5LastPeriod = applyNow ? '' : g5PeriodFor(new Date().getHours()); g5RunSchedule(); g5SchedTimer = setInterval(g5RunSchedule, 60000);
}
function g5EffectiveCap() {
  let cap = g5State.volumeCap;
  if (g5State.quietHours) { const h = new Date().getHours(), f = g5State.quietFrom, t = g5State.quietTo; const inRange = f === t ? false : f < t ? h >= f && h < t : h >= f || h < t; if (inRange) cap = Math.min(cap, g5State.quietCap); }
  return cap;
}
function g5EnforceVolume() {
  const cap = g5EffectiveCap(); if (cap >= 100) return; const p = g5Player(); const v = Number(p?.getVolume?.() ?? 0);
  if (v > cap / 100 + 0.005) { p?.setVolume?.(cap / 100); g5Last.vol = null; const now = Date.now(); if (now - g5LastCapToast > 60000) { g5LastCapToast = now; g5Toast('Volume limit', `Limited to ${cap}% (Studio → Automation).`, 'info'); } }
}
function g5ToggleStopAfter() { g5StopAfter = !g5StopAfter; if (g5StopAfter) { try { g5PrevTrackId = g5Player()?.getCurrentTrack?.()?.id ?? null; } catch (_) {} } g5Toast('Stop after this track', g5StopAfter ? 'Playback will pause when the next track starts.' : 'Cancelled.', 'info'); g5StudioStopRefresh(); }
function g5StudioStopRefresh() { const b = document.querySelector('#g5-stop-after'); if (b) { b.setAttribute('aria-pressed', String(g5StopAfter)); b.textContent = g5StopAfter ? 'Will stop after this track (click to cancel)' : 'Stop after this track'; } }
function g5AfterTrack(track) {
  g5InsPending = track?.id ? track : null; g5InsConfirm();
  if (g5State.trackToast && track?.title) g5Toast('Now playing', [track.title, track.artist].filter(Boolean).join(' — '), 'info');
  if (g5StopAfter && track?.id !== g5PrevTrackId) { g5StopAfter = false; if (g5IsPlaying()) g5Player()?.togglePlay?.(); g5Toast('Stop after this track', 'Playback paused.', 'info'); g5StudioStopRefresh(); }
  g5PrevTrackId = track?.id ?? null;
}
function g5AfterPlayState() {
  const playing = g5IsPlaying();
  if (playing && !g5WasPlaying && g5State.autoDeck && !g5State.deckVisible && !document.querySelector('[data-lw="mini-player"]')) g5ShowDeck(true);
  g5WasPlaying = playing; g5InsConfirm();
}
function g5CleanupExtras() {
  g5InsFlush(); if (g5InsTimer) { clearInterval(g5InsTimer); g5InsTimer = 0; }
  if (g5SchedTimer) { clearInterval(g5SchedTimer); g5SchedTimer = 0; }
}

/* ───────────── Rebindable shortcuts ───────────── */
const G5_KEY_ACTIONS = [
  { id: 'deck', label: 'Open / close the Liberation Deck', def: 'g' }, { id: 'mini', label: 'Open the mini-player (closes the Deck)', def: 'n' },
  { id: 'lyrics', label: 'Open synchronized lyrics', def: 'l' }, { id: 'studio', label: 'Open Straw Hat Studio', def: 's' },
  { id: 'drawer', label: 'Toggle the Deck drawer', def: 'q', needsDeck: true }, { id: 'layout', label: 'Cycle the Deck layout', def: 'b', needsDeck: true },
  { id: 'wave', label: 'Cycle the wave mode', def: 'v' }, { id: 'prev', label: 'Previous track', def: 'arrowleft' }, { id: 'next', label: 'Next track', def: 'arrowright' },
  { id: 'volup', label: 'Volume up', def: 'arrowup' }, { id: 'voldown', label: 'Volume down', def: 'arrowdown' }, { id: 'mute', label: 'Mute / unmute', def: 'm' },
  { id: 'sleep', label: 'Cycle the sleep timer', def: 'z' }, { id: 'ab', label: 'A–B loop: set start / set end / clear', def: 'a', needsDeck: true },
  { id: 'copy', label: 'Copy “Title — Artist”', def: 'c' }, { id: 'stop', label: 'Stop after this track', def: 'x' },
];
const g5KeyFor = (id) => g5State.keys?.[id] || G5_KEY_ACTIONS.find((a) => a.id === id)?.def;
const g5KeyLabel = (k) => ({ arrowleft: '←', arrowright: '→', arrowup: '↑', arrowdown: '↓' }[k] || String(k).toUpperCase());
let g5KeyCapture = null;
function g5RunKeyAction(id) {
  const p = g5Player();
  switch (id) {
    case 'deck': g5ShowDeck(!g5State.deckVisible); break;
    case 'mini': g5OpenMini(); break;
    case 'lyrics': g5State.lyricsCinema = true; g5ApplyRoot(); g5Persist(); LastWave?.nav?.navigate?.('/now-playing'); break;
    case 'studio': LastWave?.nav?.navigate?.(G5_ROUTE); break;
    case 'drawer': g5State.showQueue = !g5State.showQueue; g5Deck?.classList.toggle('g5-show-queue', g5State.showQueue); g5Last.queueBtn = null; g5Persist(); g5StudioRefresh(); g5DrawDeck(); break;
    case 'layout': g5CycleDeckMode(); break;
    case 'wave': g5CycleVisualizer(); break;
    case 'prev': p?.previous?.(); break;
    case 'next': p?.next?.(); break;
    case 'volup': g5AdjustVolume(0.05); break;
    case 'voldown': g5AdjustVolume(-0.05); break;
    case 'mute': g5ToggleMute(); g5DrawDeck(); break;
    case 'sleep': g5CycleSleep(); break;
    case 'ab': g5CycleAB(); break;
    case 'copy': g5CopyTrack(); break;
    case 'stop': g5ToggleStopAfter(); break;
  }
}
const G5_KEY_OK = /^([a-z0-9]|arrow(left|right|up|down)|f([1-9]|1[0-2])|[,.;'\[\]\\/=-])$/;
function g5HandleKey(ev) {
  if (g5KeyCapture) {
    ev.preventDefault(); const id = g5KeyCapture; const k = ev.key.toLowerCase();
    if (['alt', 'shift', 'control', 'meta'].includes(k)) return;
    g5KeyCapture = null;
    if (ev.key === 'Escape') { g5StudioKeysRefresh(); return; }
    if (!G5_KEY_OK.test(k)) { g5Toast('Shortcut', 'That key cannot be used.', 'warning'); g5StudioKeysRefresh(); return; }
    const clash = G5_KEY_ACTIONS.find((a) => a.id !== id && g5KeyFor(a.id) === k);
    if (clash) { g5Toast('Shortcut', `Already used by “${clash.label}”.`, 'warning'); g5StudioKeysRefresh(); return; }
    g5State.keys = { ...g5State.keys, [id]: k }; g5Persist(); g5StudioKeysRefresh(); return;
  }
  if (!ev.altKey || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  const a = document.activeElement;
  if (a && ((a.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button', 'color'].includes(a.type)) || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT' || a.isContentEditable)) return;
  const k = ev.key.toLowerCase(); const act = G5_KEY_ACTIONS.find((x) => g5KeyFor(x.id) === k); if (!act) return;
  if (act.needsDeck && !g5Deck) return;
  ev.preventDefault(); g5RunKeyAction(act.id);
}
function g5StudioKeysRefresh() {
  const list = document.querySelector('#g5-keys-list'); if (!list) return;
  list.innerHTML = G5_KEY_ACTIONS.map((a) => `<div class="g5-shortcut-row"><span>${g5Esc(a.label)}</span><button type="button" class="g5-key-btn" data-key-action="${a.id}" aria-pressed="${g5KeyCapture === a.id}"><kbd>Alt</kbd><b>+</b><kbd>${g5KeyCapture === a.id ? 'press a key…' : g5Esc(g5KeyLabel(g5KeyFor(a.id)))}</kbd></button></div>`).join('');
}

/* ───────────── Health / diagnostics ───────────── */
function g5Diagnostics() {
  const hooks = ['app-shell', 'title-bar', 'sidebar', 'main-stage', 'player-bar', 'now-playing', 'lyrics-view', 'mini-player', 'context-menu', 'queue-panel'].map((n) => ({ name: n, found: Boolean(document.querySelector(`[data-lw="${n}"]`)) }));
  const P = LastWave?.player; const api = [
    ['player.getCurrentTrack', typeof P?.getCurrentTrack], ['player.onSpectrum', typeof P?.onSpectrum], ['player.seek', typeof P?.seek], ['player.setVolume', typeof P?.setVolume], ['player.getQueue', typeof P?.getQueue],
    ['events.on', typeof LastWave?.events?.on], ['library.toggleLike', typeof LastWave?.library?.toggleLike], ['nav.navigate', typeof LastWave?.nav?.navigate], ['window.toggleMiniPlayer', typeof LastWave?.window?.toggleMiniPlayer],
    ['ui.registerCustomApp', typeof LastWave?.ui?.registerCustomApp], ['ui.registerPlayerBarControl', typeof LastWave?.ui?.registerPlayerBarControl], ['storage', typeof LastWave?.storage],
  ].map(([name, t]) => ({ name, ok: t === 'function' }));
  const fonts = [...g5FontState.entries()].filter(([, v]) => v && v !== 'pending').map(([k]) => k);
  const info = [['Version', G5_VERSION], ['Quality (effective)', g5Quality()], ['Typography', g5State.typeface], ['Fonts loaded', fonts.join(', ') || 'none'], ['Wallpaper stored', `${Math.round((g5BgImage.length || 0) / 1024)} KB`], ['Insights stored', `${Math.round(JSON.stringify(g5Ins).length / 1024)} KB`], ['Saved looks', String(g5Looks.length)],
    ['Visualizer cap', `${Math.min(g5State.vizFps, g5AdaptCap)} fps`], ['Reduced motion', g5Reduced() ? 'yes' : 'no'], ['FontFace API', typeof FontFace === 'undefined' ? 'unavailable' : 'available'], ['Screen', `${window.innerWidth}×${window.innerHeight} @${window.devicePixelRatio || 1}x`], ['User agent', (navigator.userAgent || '').slice(0, 120)]];
  return { hooks, api, info };
}
function g5DiagText() {
  const d = g5Diagnostics();
  return ['Gear 5 Liberation — diagnostics', ...d.info.map(([k, v]) => `${k}: ${v}`), '', 'Host elements on this page:', ...d.hooks.map((h) => `  ${h.found ? '✓' : '–'} ${h.name}`), '', 'API:', ...d.api.map((a) => `  ${a.ok ? '✓' : '✗'} ${a.name}`)].join('\n');
}
function g5CopyDiagnostics() { const text = g5DiagText(); try { navigator.clipboard?.writeText?.(text)?.then(() => g5Toast('Diagnostics', 'Report copied to the clipboard.', 'success'), () => g5Toast('Diagnostics', 'Clipboard access was blocked.', 'warning')); } catch (_) { g5Toast('Diagnostics', 'Clipboard access was blocked.', 'warning'); } }
function g5RenderHealth(body) {
  if (!body) return; const d = g5Diagnostics();
  body.innerHTML = `<div class="g5s-grid2"><div class="g5s-card"><h3>LastWave API</h3>${d.api.map((a) => `<div class="g5-health-row"><span>${g5Esc(a.name)}</span><b class="${a.ok ? 'is-ok' : 'is-bad'}">${a.ok ? 'available' : 'missing'}</b></div>`).join('')}</div>
    <div class="g5s-card"><h3>Host elements on this page</h3>${d.hooks.map((h) => `<div class="g5-health-row"><span>${g5Esc(h.name)}</span><b class="${h.found ? 'is-ok' : ''}">${h.found ? 'found' : 'not on this page'}</b></div>`).join('')}<p class="g5s-note">“Not on this page” is normal for elements that only exist on other screens (for example the mini-player or lyrics).</p></div></div>
    <div class="g5s-card"><h3>Environment</h3>${d.info.map(([k, v]) => `<div class="g5-health-row"><span>${g5Esc(k)}</span><b>${g5Esc(v)}</b></div>`).join('')}</div>`;
}

/* ───────────── Studio glue: new panels, generic setters, refresh ───────────── */
function g5SetGeneric(key, value) {
  if (!(key in G5_DEFAULTS)) return;
  const next = g5Sanitize({ ...g5State, [key]: G5_NUMERIC.has(key) ? Number(value) : value }); g5State[key] = next[key];
  g5Persist(); g5ApplyRoot(); g5StudioRefresh(); g5RequestLoop();
  if (key === 'motion') g5OnMotionOrPerf(); if (key.startsWith('sched')) g5SyncSchedule(true);
}
const g5SetButtons = (key, pairs) => pairs.map(([v, l]) => `<button type="button" class="g5-option" data-set="${key}:${v}" aria-pressed="false">${l}</button>`).join('');
const g5Field = (label, inner) => `<div class="g5s-field"><span>${label}</span><div class="g5-option-row">${inner}</div></div>`;
const g5SceneOptions = (sel) => `<option value="">— none —</option>${G5_SCENES.map((s) => `<option value="${s.id}">${s.label}</option>`).join('')}`;
const g5HourOptions = () => Array.from({ length: 24 }, (_, h) => `<option value="${h}">${String(h).padStart(2, '0')}:00</option>`).join('');
function g5NavHtml() {
  let out = '<nav class="g5s-tabs" role="tablist" aria-label="Studio sections">';
  for (const t of G5_TABS) { if (t.group) out += `<span class="g5s-group">${t.group}</span>`; out += `<button type="button" role="tab" class="g5s-tab" data-tab="${t.id}" aria-selected="${t.id === g5StudioTab}">${t.label}</button>`; }
  return `${out}</nav>`;
}
function g5StudioNewPanels(panel) {
  return [
    panel('looks', `<div class="g5s-card"><h3>My Looks</h3><p>Save your current colours, typography, backdrop preset, Deck and wave settings as a named Look, then switch between Looks in one tap. Up to 12 are kept on this device. Wallpaper images are not part of a Look.</p>
      <div class="g5s-row"><input class="g5-text-input" id="g5-look-name" type="text" maxlength="32" placeholder="Name this look, e.g. Late-night focus" aria-label="Look name"><button class="g5-action primary" data-action="save-look">Save current look</button></div><div id="g5-looks-list" class="g5-looks"></div></div>`),
    panel('interface', `<div class="g5s-card"><h3>Interface</h3><p>Shape how LastWave itself looks and feels.</p>
      ${g5Field('Density', g5SetButtons('density', [['compact', 'Compact'], ['comfortable', 'Comfortable'], ['spacious', 'Spacious']]))}
      ${g5Field('Navigation style', g5SetButtons('navStyle', [['glass', 'Glass'], ['solid', 'Solid'], ['outline', 'Outline']]))}
      ${g5Field('Player dock', g5SetButtons('dockStyle', [['floating', 'Floating'], ['flush', 'Flush']]))}
      ${g5Field('Card style', g5SetButtons('cardStyle', [['solid', 'Solid'], ['glass', 'Glass'], ['outline', 'Outline']]))}
      ${g5Field('Corner style', g5OptionsHtml('radius', G5_RADII))}</div>`),
    panel('automation', `<div class="g5s-card"><h3>Scene schedule</h3><p>Switch Scenes automatically through the day. Pick a Scene for each part of the day; leave it empty to keep what you have.</p>
      ${g5ToggleHtml('schedule', 'Enable scene schedule', 'Applies the matching Scene when a period begins (and once when you turn this on).')}
      <div class="g5s-sched">${G5_PERIODS.map((p) => `<label><span>${p.label}<small>${p.range}</small></span><select class="g5-select" data-select="${p.key}">${g5SceneOptions()}</select></label>`).join('')}</div></div>
      <div class="g5s-grid2"><div class="g5s-card"><h3>Hearing safety</h3><p>A hard ceiling for the player volume, checked about once a second.</p>${g5RangeHtml('volumeCap', 'Maximum volume')}
        ${g5ToggleHtml('quietHours', 'Quiet hours', 'A lower ceiling during the hours below.')}<div class="g5s-sched"><label><span>From</span><select class="g5-select" data-select="quietFrom">${g5HourOptions()}</select></label><label><span>Until</span><select class="g5-select" data-select="quietTo">${g5HourOptions()}</select></label></div>${g5RangeHtml('quietCap', 'Quiet-hours maximum')}</div>
      <div class="g5s-card"><h3>Behaviour</h3>${g5ToggleHtml('autoDeck', 'Open the Deck when playback starts', 'Not used while a mini-player is open.')}${g5ToggleHtml('trackToast', 'Show a “Now playing” toast on every track', 'A small notification with title and artist.')}
        <div class="g5-studio-actions"><button class="g5-action" data-action="stop-after" id="g5-stop-after" aria-pressed="false">Stop after this track</button></div></div></div>`),
    panel('insights', `<div id="g5-ins-body"></div><div class="g5-studio-actions"><button class="g5-action g5-danger" data-action="clear-insights" data-label="Clear insights">Clear insights</button></div><p class="g5s-note">Insights are stored only on this device (per-day totals, artist and track counts — never lyrics, files or listening history timestamps).</p>`),
    panel('shortcuts', `<div class="g5s-card"><h3>Shortcuts</h3><p>Click a key, then press the new one. Shortcuts always use <kbd>Alt</kbd> and are ignored while you type. Esc cancels.</p><div id="g5-keys-list"></div><div class="g5-studio-actions"><button class="g5-action" data-action="reset-keys">Reset to defaults</button></div></div>`),
    panel('access', `<div class="g5s-card"><h3>Accessibility</h3><p>Make the interface easier on the eyes and the system.</p>
      ${g5Field('Contrast', g5SetButtons('contrast', [['standard', 'Standard'], ['high', 'High contrast']]))}
      ${g5Field('Motion', g5SetButtons('motion', [['system', 'Follow system'], ['reduced', 'Always reduced']]))}
      ${g5ToggleHtml('solid', 'Reduce transparency', 'Turns off every blur and uses solid surfaces. Also the cheapest option for older GPUs.')}</div>`),
    panel('health', `<div id="g5-health-body"></div><div class="g5-studio-actions"><button class="g5-action primary" data-action="copy-diagnostics">${g5Icon('copy')} Copy diagnostics report</button></div>`),
  ].join('');
}
function g5StudioExtraClick(t, root) {
  let el;
  if ((el = t.closest('[data-set]'))) { const i = el.dataset.set.indexOf(':'); g5SetGeneric(el.dataset.set.slice(0, i), el.dataset.set.slice(i + 1)); return true; }
  if ((el = t.closest('[data-bg-preset]')) && el.dataset.bgPreset === '__artwork__') { g5State.backgroundSource = 'artwork'; g5Persist(); g5ApplyRoot(); g5StudioRefresh(); return true; }
  if ((el = t.closest('[data-look-apply]'))) { g5ApplyLook(el.dataset.lookApply); return true; }
  if ((el = t.closest('[data-look-delete]'))) { g5DeleteLook(el.dataset.lookDelete); return true; }
  if ((el = t.closest('[data-key-action]'))) { g5KeyCapture = g5KeyCapture === el.dataset.keyAction ? null : el.dataset.keyAction; g5StudioKeysRefresh(); return true; }
  const action = t.closest('[data-action]'); if (!action) return false;
  switch (action.dataset.action) {
    case 'save-look': { const input = root.querySelector('#g5-look-name'); if (g5SaveLook(input?.value)) { if (input) input.value = ''; g5Toast('My Looks', 'Look saved.', 'success'); g5RenderLooks(); } return true; }
    case 'reset-keys': g5State.keys = {}; g5KeyCapture = null; g5Persist(); g5StudioKeysRefresh(); g5Toast('Shortcuts', 'Reset to defaults.', 'success'); return true;
    case 'stop-after': g5ToggleStopAfter(); return true;
    case 'copy-diagnostics': g5CopyDiagnostics(); return true;
    case 'clear-insights':
      if (action.dataset.confirm !== 'true') { action.dataset.confirm = 'true'; action.textContent = 'Click again to confirm'; setTimeout(() => { if (action.isConnected) { delete action.dataset.confirm; action.textContent = action.dataset.label; } }, 3500); return true; }
      delete action.dataset.confirm; action.textContent = action.dataset.label; g5InsClear(); g5RenderInsights(root.querySelector('#g5-ins-body'), true); g5Toast('Insights', 'Cleared.', 'success'); return true;
  }
  return false;
}
function g5StudioExtraChange(ev) { const sel = ev.target.closest?.('[data-select]'); if (!sel) return false; g5SetGeneric(sel.dataset.select, sel.value); return true; }
function g5StudioExtraRefresh(root) {
  root.querySelectorAll('[data-set]').forEach((b) => { const i = b.dataset.set.indexOf(':'); b.setAttribute('aria-pressed', String(String(g5State[b.dataset.set.slice(0, i)]) === b.dataset.set.slice(i + 1))); });
  root.querySelectorAll('[data-select]').forEach((sel) => { if (document.activeElement !== sel) sel.value = String(g5State[sel.dataset.select]); });
  g5StudioStopRefresh();
}
function g5StudioTabEnter(id) {
  const root = document.querySelector('.g5-studio'); if (!root) return;
  if (id === 'insights') g5RenderInsights(root.querySelector('#g5-ins-body'), true);
  if (id === 'health') g5RenderHealth(root.querySelector('#g5-health-body'));
  if (id === 'looks') g5RenderLooks(); if (id === 'shortcuts') g5StudioKeysRefresh();
}
function g5StudioTick(root) { if (g5StudioTab === 'insights' && ++g5InsTick % 5 === 0) g5RenderInsights(root.querySelector('#g5-ins-body')); }

/* ───────────────────────── Straw Hat Studio (tabbed) ───────────────────────── */
let g5StudioTab = 'overview';
const g5ToggleHtml = (key, title, desc) => `<div class="g5-setting-line"><span><strong>${title}</strong><small>${desc}</small></span><input class="g5-switch" type="checkbox" data-setting="${key}" aria-label="${title}"></div>`;
const g5RangeHtml = (key, title) => { const r = G5_RANGES[key]; return `<label class="g5-range-setting"><span><strong>${title}</strong><output data-value="${key}"></output></span><input class="g5-range" type="range" min="${r.min}" max="${r.max}" step="1" data-setting-range="${key}" value="${g5State[key]}"></label>`; };
const g5OptionsHtml = (attr, list) => list.map((x) => `<button type="button" class="g5-option" data-${attr}="${x.id}" aria-pressed="false">${x.label}</button>`).join('');

function g5StudioNow() {
  const root = document.querySelector('#g5-hero-now'); if (!root) return;
  let t = null; try { t = g5Player()?.getCurrentTrack?.() || null; } catch (_) {}
  const img = root.querySelector('img');
  if (img) { if (t?.artworkUrl) { if (img.dataset.url !== t.artworkUrl) { img.dataset.url = t.artworkUrl; img.src = t.artworkUrl; } img.hidden = false; } else { img.hidden = true; img.removeAttribute('src'); delete img.dataset.url; } }
  g5Text(root.querySelector('strong'), t?.title, 'Nothing playing'); g5Text(root.querySelector('span'), t?.artist, 'Pick a track to begin');
}
function g5StudioSleepRefresh() {
  const root = document.querySelector('.g5-studio'); if (!root) return;
  g5Text(root.querySelector('#g5-sleep-label'), g5SleepLabel(), 'Off');
  root.querySelectorAll('[data-sleep]').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.sleep) === g5SleepMin)));
}
function g5StudioPerfRefresh() {
  const root = document.querySelector('.g5-studio'); if (!root) return;
  const eff = Math.min(g5State.vizFps, g5AdaptCap);
  g5Text(root.querySelector('#g5-perf-fps'), g5IsPlaying() && g5Fps ? `${g5Fps} fps` : 'idle');
  g5Text(root.querySelector('#g5-perf-ms'), g5FrameMs ? `${g5FrameMs.toFixed(1)} ms` : '—');
  g5Text(root.querySelector('#g5-perf-cap'), eff < g5State.vizFps ? `${eff} fps (adaptive)` : `${eff} fps`);
  g5Text(root.querySelector('#g5-st-quality'), (G5_QUALITY[g5Quality()]?.label) || 'Balanced');
}
function g5StudioStats() {
  const root = document.querySelector('.g5-studio'); if (!root || document.hidden) return;
  g5Text(root.querySelector('#g5-st-time'), g5FmtLong(g5Session.seconds)); g5Text(root.querySelector('#g5-st-tracks'), String(g5Session.tracks));
  g5StudioPerfRefresh(); g5StudioSleepRefresh(); g5StudioTick(root);
}
function g5StudioRefresh() {
  const root = document.querySelector('.g5-studio'); if (!root) return;
  const press = (sel, key, value) => root.querySelectorAll(sel).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset[key] === String(value))));
  press('[data-skin]', 'skin', g5State.skin); press('[data-mini-look]', 'miniLook', g5State.miniLook); press('[data-visualizer]', 'visualizer', g5State.visualizer);
  press('[data-deck-mode]', 'deckMode', g5State.deckMode); press('[data-deck-art]', 'deckArt', g5State.deckArt); press('[data-radius]', 'radius', g5State.radius);
  press('[data-type]', 'type', g5State.typeface); press('[data-fps]', 'fps', g5State.vizFps); press('[data-quality]', 'quality', g5State.quality);
  const customActive = g5State.backgroundSource === 'custom' && Boolean(g5BgImage);
  press('[data-bg-preset]', 'bgPreset', customActive ? '__custom__' : g5State.backgroundSource === 'artwork' ? '__artwork__' : g5State.backgroundPreset);
  root.querySelectorAll('[data-setting]').forEach((i) => { i.checked = Boolean(g5State[i.dataset.setting]); });
  root.querySelectorAll('[data-setting-range]').forEach((input) => {
    const key = input.dataset.settingRange; const spec = G5_RANGES[key];
    if (document.activeElement !== input) input.value = String(g5State[key]);
    input.style.setProperty('--fill', `${((g5State[key] - spec.min) / (spec.max - spec.min)) * 100}%`);
    const out = root.querySelector(`[data-value="${key}"]`); if (out) out.textContent = `${g5State[key]}${spec.unit || ''}`;
  });
  root.querySelectorAll('[data-color]').forEach((i) => { if (document.activeElement !== i) i.value = g5State[i.dataset.color]; });
  const custom = root.querySelector('#g5-custom-colours'); if (custom) custom.hidden = g5State.skin !== 'custom';
  const preview = root.querySelector('#g5-background-preview');
  if (preview) { preview.style.setProperty('--g5-preview-image', customActive ? `url("${g5BgImage}")` : 'none'); preview.dataset.hasImage = customActive ? 'true' : 'false'; preview.dataset.preset = g5State.backgroundPreset; }
  const useBtn = root.querySelector('[data-action="use-custom"]'); if (useBtn) useBtn.hidden = !(g5BgImage && !customActive);
  const name = root.querySelector('#g5-background-name'); if (name) name.textContent = customActive ? 'Your custom image' : g5State.backgroundSource === 'artwork' ? 'Artwork ambience · follows the current cover' : `Built-in atmosphere · ${G5_BG_PRESETS.find((p) => p.id === g5State.backgroundPreset)?.label || 'Cloud Sea'}`;
  root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === g5StudioTab)));
  g5StudioExtraRefresh(root); g5StudioNow(); g5StudioStats();
}
function g5StudioSetTab(id) {
  const root = document.querySelector('.g5-studio'); if (!root || !G5_TABS.some((t) => t.id === id)) return;
  g5StudioTab = id; root.dataset.activeTab = id;
  root.querySelectorAll('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== id; });
  root.querySelectorAll('[data-tab]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.tab === id)));
  if (id === 'typography') g5LoadAllFonts();
  g5StudioTabEnter(id);
  g5MarkCanvasesDirty(); g5RequestLoop(); g5StudioStats();
}
function g5ExportSettings() { return JSON.stringify({ app: 'gear5-liberation', version: G5_VERSION, settings: g5State }, null, 2); }
function g5ImportSettings(text) {
  let parsed; try { parsed = JSON.parse(text); } catch (_) { throw new Error('That is not valid JSON. Paste an exported settings block.'); }
  const raw = parsed && typeof parsed === 'object' ? (parsed.settings && typeof parsed.settings === 'object' ? parsed.settings : parsed) : null;
  if (!raw) throw new Error('No settings were found in that text.');
  const keepDeck = g5State.deckVisible; Object.assign(g5State, g5Sanitize(raw)); g5State.deckVisible = keepDeck;
  if (g5State.backgroundSource === 'custom' && !g5BgImage) g5State.backgroundSource = 'preset';
  g5AfterBulkChange();
}
function g5AfterBulkChange() {
  g5ApplyRoot(); g5SyncAutoSkinTimer(); g5InvalidateColors();
  if (g5State.dynamicAccent) { g5LastArtUrl = ''; try { g5SampleArtwork(g5Player()?.getCurrentTrack?.()); } catch (_) {} } else g5ClearDynamicAccent();
  if (!g5State.beatGlow && g5Deck) { g5Deck.style.removeProperty('--g5-beat'); g5BeatSet = -1; }
  if (g5Deck) { g5ApplyDeckGeometry(); g5Last.layout = null; g5DrawDeck(); }
  g5Persist(true); g5StudioRefresh(); g5RequestLoop();
}
function g5CycleVisualizer() {
  const ids = G5_VISUALIZERS.map((x) => x.id); g5State.visualizer = ids[(ids.indexOf(g5State.visualizer) + 1) % ids.length];
  g5Persist(); g5StudioRefresh(); g5RequestLoop(); g5Toast('Live Wave', G5_VISUALIZERS.find((x) => x.id === g5State.visualizer)?.label || '', 'info');
}
function g5MountStudio(container) {
  const root = document.createElement('main'); root.className = 'g5-studio straw-hat-studio'; root.dataset.activeTab = g5StudioTab;
  const panel = (id, inner) => `<section class="g5s-panel" data-panel="${id}" role="tabpanel" ${id === g5StudioTab ? '' : 'hidden'}>${inner}</section>`;
  root.innerHTML = `
    <header class="g5s-head">
      <div class="g5s-brand"><span class="g5s-mark">${g5Icon('sparkles')}</span><div><h1>Straw Hat Studio</h1><p>LastWave personal sound experience · v${G5_VERSION}</p></div></div>
      <div class="g5-hero-now" id="g5-hero-now"><img alt="" hidden><div><small>NOW PLAYING</small><strong>Nothing playing</strong><span>Pick a track to begin</span></div></div>
    </header>
    <div class="g5s-layout">
      ${g5NavHtml()}
      <div class="g5s-body">
      ${panel('overview', `
        <div class="g5s-hero"><div><span class="g5s-kicker">SUN GOD EDITION · RICH & FAST</span><h2>Your sound, your atmosphere.</h2><p>Pick a Scene, tune colour and backdrop, watch the music move, and keep everything smooth with three quality tiers.</p>
          <div class="g5-studio-actions"><button class="g5-action primary" data-action="show-deck">${g5Icon('deck')} Launch Liberation Deck</button><button class="g5-action" data-action="mini-player">${g5Icon('miniPlayer')} Mini-player</button><button class="g5-action" data-action="open-lyrics">${g5Icon('lyrics')} Lyrics Cinema</button></div></div>
          <div class="g5-hero-orbit" aria-hidden="true"><div class="g5-hero-orbit-core"></div><span></span><i></i></div></div>
        <div class="g5s-stats">
          <div class="g5s-stat"><small>LISTENING THIS SESSION</small><strong id="g5-st-time">0m 00s</strong></div>
          <div class="g5s-stat"><small>TRACKS PLAYED</small><strong id="g5-st-tracks">0</strong></div>
          <div class="g5s-stat"><small>QUALITY</small><strong id="g5-st-quality">Balanced</strong></div>
          <div class="g5s-stat"><small>SLEEP TIMER</small><strong id="g5-sleep-label">Off</strong></div>
        </div>
        <div class="g5s-grid2">
          <div class="g5s-card"><h3>Sleep timer</h3><p>Fade out and pause after a set time, or stop after the current track.</p><div class="g5-option-row">${G5_SLEEP_STEPS.map((m) => `<button type="button" class="g5-option" data-sleep="${m}" aria-pressed="false">${m ? `${m} min` : 'Off'}</button>`).join('')}</div><div class="g5-studio-actions"><button class="g5-action" data-action="stop-after" id="g5-stop-after" aria-pressed="false">Stop after this track</button></div></div>
          <div class="g5s-card"><h3>Quick switches</h3>${g5ToggleHtml('edgeSpectrum', 'Edge Spectrum', 'A thin live spectrum above the player bar.')}${g5ToggleHtml('artBloom', 'Artwork bloom', 'Soft accent glow from the current cover.')}${g5ToggleHtml('dynamicAccent', 'Artwork accent', 'Take the accent colour from the album art.')}</div>
        </div>`)}
      ${panel('scenes', `<div class="g5s-card"><h3>Scenes</h3><p>A Scene sets skin, backdrop, wave mode and corner style together. Your own wallpaper is never replaced.</p><div class="g5-scene-grid">${G5_SCENES.map((s) => `<button type="button" class="g5-scene scene-${s.id}" data-scene="${s.id}"><span class="g5-scene-art"></span><strong>${s.label}</strong><small>${s.note}</small></button>`).join('')}</div></div>`)}
      ${panel('colour', `
        <div class="g5s-card"><h3>Skins</h3><p>Nine palettes. Layout and readability never change.</p>
          <div class="g5-skin-grid">${G5_SKINS.map((s) => `<button type="button" class="g5-skin-option" data-skin="${s.id}" aria-pressed="false"><span class="g5-skin-swatch swatch-${s.id}"></span><span>${s.label}</span></button>`).join('')}</div>
          <div id="g5-custom-colours" class="g5s-colours" hidden><label>Primary <input type="color" data-color="customPrimary"></label><label>Secondary <input type="color" data-color="customSecondary"></label></div>
          ${g5ToggleHtml('autoSkin', 'Sun Cycle', 'Dawn Rose, Ocean Haze, Solar Gold, Afterglow, then Moonlit through the day.')}
          ${g5ToggleHtml('glow', 'Ambient edge lighting', 'A soft light on the Deck and cards.')}</div>
`)}
      ${panel('typography', `
        <div class="g5s-card"><h3>Typography</h3><p>Choose the type system for the Deck, Studio and headings. Fonts are embedded in the theme (nothing is downloaded) and decoded only when selected. Glyphs a font lacks, such as Tamil or CJK, fall back to your system font.</p>
          <div class="g5-type-grid">${G5_TYPES.map((t) => `<button type="button" class="g5-type-card" data-type="${t.id}" aria-pressed="false"><span class="g5-type-spec spec-${t.id}"><b>Liberation Deck</b><i>Now playing · Artist — Album</i><em>0:42 · 3:20 · 24-bit / 96 kHz</em></span><strong>${t.label}</strong><small>${t.note}</small></button>`).join('')}</div></div>
        <div class="g5s-card"><h3>Font credits</h3><p>Outfit, Inter, Playfair Display and Space Grotesk are open fonts licensed under the SIL Open Font License 1.1. They are embedded as Latin subsets with renamed internal family names, as the licence requires for modified versions. The full notices ship in <code>FONTS-OFL.txt</code>.</p></div>`)}
      ${g5StudioNewPanels(panel)}
      ${panel('backdrop', `
        <div class="g5s-card"><h3>Backdrop</h3><p>Choose a built-in atmosphere or add your own wallpaper (drop an image on the preview). Images are resized on this device and saved locally; softness cross-fades a pre-blurred copy, so it costs nothing at runtime.</p>
          <div id="g5-background-preview" class="g5-background-preview" data-preset="cloud-sea" data-has-image="false"><div class="g5-background-preview-content"><span class="g5-background-preview-eyebrow">STRAW HAT BACKDROP</span><strong>Set the scene</strong><small id="g5-background-name">Built-in atmosphere · Cloud Sea</small></div></div>
          <div class="g5-option-row">${g5OptionsHtml('bg-preset', G5_BG_PRESETS)}<button type="button" class="g5-option" data-bg-preset="__artwork__" aria-pressed="false">Artwork ambience</button></div>
          <div class="g5-background-actions"><label class="g5-action primary g5-upload-button">${g5Icon('image')} Choose image<input id="g5-background-file" type="file" accept="image/jpeg,image/png,image/webp" hidden></label><button class="g5-action" data-action="use-custom" hidden>Use my image</button><button class="g5-action" data-action="clear-background">Reset background</button></div>
          <div class="g5-bg-ranges">${g5RangeHtml('backgroundOpacity', 'Image visibility')}${g5RangeHtml('backgroundBlur', 'Background softness')}${g5RangeHtml('ambientStrength', 'Artwork ambience strength')}</div></div>
        <div class="g5s-card">${g5ToggleHtml('drift', 'Slow atmosphere drift', 'A barely-there drift of light. Rich quality only; paused for reduced motion.')}${g5ToggleHtml('artBloom', 'Artwork bloom', 'Soft accent glow from the current cover.')}${g5RangeHtml('atmosphere', 'Ambient texture')}</div>`)}
      ${panel('waves', `
        <div class="g5s-card"><h3>Live Wave Studio</h3><p>Every mode reads LastWave's real 48-band spectrum. The loop only runs while music plays.</p>
          <div class="g5-studio-wave-preview"><canvas id="g5-studio-wave" aria-label="Live audio visualizer preview"></canvas></div>
          <div class="g5-option-row">${g5OptionsHtml('visualizer', G5_VISUALIZERS)}</div>${g5RangeHtml('waveSensitivity', 'Wave sensitivity')}</div>
        <div class="g5s-card">${g5ToggleHtml('visualizerEnabled', 'Visualizer in the Deck', 'Show the active wave inside the Liberation Deck.')}${g5ToggleHtml('edgeSpectrum', 'Edge Spectrum', 'A thin live spectrum above the player bar.')}${g5ToggleHtml('beatGlow', 'Beat glow', 'Bass lights the Deck artwork.')}</div>`)}
      ${panel('deck', `
        <div class="g5s-card"><h3>Liberation Deck</h3><p>Island is a slim pill; Compact, Standard and Cinema add artwork, waves, queue and history. Drag by the header (it snaps to edges) and resize from the corner.</p>
          <div class="g5-option-row">${g5OptionsHtml('deck-mode', G5_DECK_MODES)}</div><div class="g5-option-row g5s-gap">${g5OptionsHtml('deck-art', G5_DECK_ART)}</div>
          <div class="g5-studio-actions"><button class="g5-action primary" data-action="show-deck">${g5Icon('deck')} Launch / focus Deck</button><button class="g5-action" data-action="reset-layout">Reset Deck layout</button></div></div>
        <div class="g5s-card">${g5ToggleHtml('scrubber', 'Wave Scrubber seek bar', 'A waveform seek bar that paints in the real energy of the song as it plays. Off = classic line.')}${g5ToggleHtml('deckBackdrop', 'Artwork backdrop', 'A soft, pre-scaled copy of the cover behind the Deck.')}${g5ToggleHtml('showQueue', 'Show queue & history drawer', 'Keep the upcoming tracks beside the Deck.')}${g5ToggleHtml('showRemaining', 'Show remaining time', 'Display time left instead of total length.')}</div>`)}
      ${panel('lyrics', `
        <div class="g5s-card"><h3>Lyrics Cinema</h3><p>Cinematic styling for LastWave's native synchronized lyrics. Timing and lyric data stay owned by LastWave.</p>
          <div class="g5-lyrics-preview"><span class="g5-lyrics-muted">Let the music carry you</span><strong>♪ Active lyric line</strong><span class="g5-lyrics-muted">Follow the next line</span></div>
          ${g5ToggleHtml('lyricsCinema', 'Lyrics Cinema styling', 'Spacious lyrics that spotlight the active line.')}${g5RangeHtml('lyricsScale', 'Lyric size (best effort)')}
          ${g5Field('Lyric font', g5SetButtons('lyricsFont', [['native', 'Native'], ['sans', 'Clean sans'], ['display', 'Display'], ['serif', 'Serif']]))}${g5Field('Lyric alignment', g5SetButtons('lyricsAlign', [['left', 'Left'], ['center', 'Centered']]))}
          <button class="g5-action primary" data-action="open-lyrics">${g5Icon('lyrics')} Open synchronized lyrics</button></div>
        <div class="g5s-card"><h3>Mini-player</h3><p>Pick a finish for the native mini-player. Its controls stay native.</p>
          <div class="g5-mini-choice-grid">${G5_MINI_LOOKS.map((s) => `<button class="g5-mini-choice" type="button" data-mini-look="${s.id}" aria-pressed="false"><span class="g5-mini-choice-art"></span><span>${s.label}</span></button>`).join('')}</div>
          ${g5ToggleHtml('miniLyrics', 'Show current lyric line', 'Keep the native lyric line when real text exists.')}
          <button class="g5-action" data-action="mini-player">${g5Icon('miniPlayer')} Open mini-player</button></div>`)}
      ${panel('performance', `
        <div class="g5s-card"><h3>Quality</h3><p>Pick how much the theme paints. Big surfaces are always static; the tiers decide where blur, drift and fast waves are allowed.</p>
          <div class="g5s-quality">${G5_QUALITY_LIST.map((q) => `<button type="button" class="g5s-q" data-quality="${q.id}" aria-pressed="false"><strong>${q.label}</strong><small>${q.note}</small></button>`).join('')}</div></div>
        <div class="g5s-grid2">
          <div class="g5s-card"><h3>Visualizer speed</h3><p>Maximum frames per second for waves.</p><div class="g5-option-row">${g5OptionsHtml('fps', G5_FPS)}</div>${g5ToggleHtml('adaptive', 'Adaptive quality', 'Automatically lowers the frame rate if the machine falls behind. It never raises it.')}${g5RangeHtml('glassBlur', 'Glass blur (Deck, menus, mini-player)')}</div>
          <div class="g5s-card"><h3>Live meter</h3><div class="g5s-meter"><div><small>RENDERING</small><strong id="g5-perf-fps">idle</strong></div><div><small>FRAME COST</small><strong id="g5-perf-ms">—</strong></div><div><small>CAP</small><strong id="g5-perf-cap">30 fps</strong></div></div><p class="g5s-note">Reduced-motion and LastWave's Performance Mode are always respected and force Lite behaviour.</p></div>
        </div>`)}
      ${panel('backup', `
        <div class="g5s-card"><h3>Backup</h3><p>Export your look as text to keep or share, paste it back to restore it. Your wallpaper image is not included.</p>
          <textarea class="g5-backup" id="g5-backup" rows="6" spellcheck="false" aria-label="Settings JSON" placeholder="Exported settings appear here. Paste a settings block and choose Import."></textarea>
          <div class="g5-studio-actions"><button class="g5-action primary" data-action="export-settings">${g5Icon('copy')} Export &amp; copy</button><button class="g5-action" data-action="import-settings">Import settings</button><button class="g5-action g5-danger" data-action="reset-all" data-label="Reset all settings">Reset all settings</button></div></div>
        <div class="g5s-card"><h3>Shortcuts</h3>
          ${[['Open / close Liberation Deck', 'Alt+G'], ['Open synchronized lyrics', 'Alt+L'], ['Open Straw Hat Studio', 'Alt+S'], ['Toggle Deck drawer', 'Alt+Q'], ['Cycle Deck layout', 'Alt+B'], ['Cycle wave mode', 'Alt+V'], ['Previous / next track', 'Alt+← / →'], ['Volume down / up', 'Alt+↓ / ↑'], ['Mute', 'Alt+M'], ['Cycle sleep timer', 'Alt+Z'], ['Open mini-player (closes the Deck)', 'Alt+N'], ['A–B loop: set start / set end / clear', 'Alt+A'], ['Copy “Title — Artist”', 'Alt+C'], ['Hide a focused Deck', 'Esc']].map(([a, k]) => `<div class="g5-shortcut-row"><span>${a}</span><span class="g5-keys">${k.split('+').map((x) => `<kbd>${x}</kbd>`).join('<b>+</b>')}</span></div>`).join('')}</div>`)}
      </div>
    </div>`;
  container.replaceChildren(root);

  const click = (ev) => {
    const t = ev.target; let el;
    if ((el = t.closest('[data-tab]'))) { g5StudioSetTab(el.dataset.tab); return; }
    if (g5StudioExtraClick(t, root)) return;
    if ((el = t.closest('[data-scene]'))) { g5ApplyScene(el.dataset.scene); return; }
    if ((el = t.closest('[data-skin]'))) { g5SetSkin(el.dataset.skin); g5SyncAutoSkinTimer(); return; }
    if ((el = t.closest('[data-mini-look]'))) { g5SetMiniLook(el.dataset.miniLook); return; }
    if ((el = t.closest('[data-visualizer]'))) { g5State.visualizer = el.dataset.visualizer; g5Persist(); g5StudioRefresh(); g5RequestLoop(); return; }
    if ((el = t.closest('[data-bg-preset]'))) { g5State.backgroundPreset = el.dataset.bgPreset; g5State.backgroundSource = 'preset'; g5Persist(); g5ApplyRoot(); g5StudioRefresh(); return; }
    if ((el = t.closest('[data-deck-mode]'))) { g5SetDeckMode(el.dataset.deckMode); return; }
    if ((el = t.closest('[data-deck-art]'))) { g5State.deckArt = el.dataset.deckArt; if (g5Deck) g5ApplyDeckGeometry(); g5Persist(); g5StudioRefresh(); return; }
    if ((el = t.closest('[data-type]'))) { g5State.typeface = el.dataset.type; g5ApplyRoot(); g5Persist(); g5StudioRefresh(); if (g5Deck) requestAnimationFrame(g5FitMarquee); return; }
    if ((el = t.closest('[data-radius]'))) { g5State.radius = el.dataset.radius; g5ApplyRoot(); g5Persist(); g5StudioRefresh(); return; }
    if ((el = t.closest('[data-fps]'))) { g5State.vizFps = Number(el.dataset.fps); g5AdaptCap = 60; g5Persist(); g5StudioRefresh(); g5RequestLoop(); return; }
    if ((el = t.closest('[data-quality]'))) { g5SetQuality(el.dataset.quality); return; }
    if ((el = t.closest('[data-sleep]'))) { g5SetSleep(Number(el.dataset.sleep)); return; }
    const action = t.closest('[data-action]'); if (!action) return;
    switch (action.dataset.action) {
      case 'show-deck': g5ShowDeck(true); break;
      case 'mini-player': g5OpenMini(); break;
      case 'open-lyrics': g5State.lyricsCinema = true; g5Persist(); g5ApplyRoot(); LastWave?.nav?.navigate?.('/now-playing'); break;
      case 'clear-background': g5ClearBackground(); break;
      case 'use-custom': g5UseCustomBackground(); break;
      case 'reset-layout': g5State.deckMode = 'standard'; g5State.deck = { ...G5_DEFAULTS.deck }; g5Persist(); g5ApplyDeckGeometry(); g5StudioRefresh(); g5Toast('Liberation Deck', 'Layout reset to the standard size.', 'success'); break;
      case 'export-settings': {
        const ta = root.querySelector('#g5-backup'); const json = g5ExportSettings(); ta.value = json; ta.focus(); ta.select();
        try { navigator.clipboard?.writeText?.(json)?.then(() => g5Toast('Settings exported', 'Copied to your clipboard.', 'success'), () => g5Toast('Settings exported', 'Select the text and copy it manually.', 'info')); } catch (_) { g5Toast('Settings exported', 'Select the text and copy it manually.', 'info'); }
        break;
      }
      case 'import-settings': { const ta = root.querySelector('#g5-backup'); try { g5ImportSettings(ta.value); g5Toast('Settings imported', 'Your look has been restored.', 'success'); } catch (err) { g5Toast('Import failed', err?.message || 'Could not read those settings.', 'error'); } break; }
      case 'reset-all': {
        if (action.dataset.confirm !== 'true') { action.dataset.confirm = 'true'; action.textContent = 'Click again to confirm'; setTimeout(() => { if (action.isConnected) { delete action.dataset.confirm; action.textContent = action.dataset.label || 'Reset all settings'; } }, 3500); break; }
        delete action.dataset.confirm; action.textContent = action.dataset.label || 'Reset all settings';
        const keepDeck = g5State.deckVisible; Object.assign(g5State, g5Sanitize(null)); g5State.deckVisible = keepDeck; g5AdaptCap = 60;
        g5AfterBulkChange(); g5Toast('Straw Hat Studio', 'All settings were reset to defaults.', 'success'); break;
      }
    }
  };
  const onInput = (ev) => {
    const range = ev.target.closest?.('[data-setting-range]');
    if (range) {
      const key = range.dataset.settingRange; const spec = G5_RANGES[key]; if (!spec) return;
      g5State[key] = g5Clamp(Number(range.value), spec.min, spec.max, G5_DEFAULTS[key]); g5Persist(); g5ApplyRoot(); g5StudioRefresh(); return;
    }
    const color = ev.target.closest?.('[data-color]');
    if (color) { g5State[color.dataset.color] = g5Hex(color.value, g5State[color.dataset.color]); if (g5State.skin !== 'custom') g5State.skin = 'custom'; g5State.autoSkin = false; g5ApplyRoot(); g5InvalidateColors(); g5Persist(); g5StudioRefresh(); }
  };
  const onChange = async (ev) => {
    if (g5StudioExtraChange(ev)) return;
    if (ev.target.id === 'g5-background-file') { const file = ev.target.files?.[0]; if (file) await g5ImportBackground(file); ev.target.value = ''; return; }
    const input = ev.target.closest?.('[data-setting]'); if (!input) return;
    const key = input.dataset.setting; g5State[key] = Boolean(input.checked); g5Persist(); g5ApplyRoot();
    switch (key) {
      case 'showQueue': g5Deck?.classList.toggle('g5-show-queue', g5State.showQueue); g5Last.queueBtn = null; g5DrawDeck(); break;
      case 'showRemaining': g5Last.time = null; g5DrawDeck(); break;
      case 'deckBackdrop': case 'visualizerEnabled': case 'scrubber': if (g5Deck) { g5ApplyDeckGeometry(); g5Last.layout = null; g5DrawDeck(); } break;
      case 'dynamicAccent': if (g5State.dynamicAccent) { g5LastArtUrl = ''; try { g5SampleArtwork(g5Player()?.getCurrentTrack?.()); } catch (_) {} } else g5ClearDynamicAccent(); break;
      case 'autoSkin': g5SyncAutoSkinTimer(); break;
      case 'schedule': g5SyncSchedule(true); break;
      case 'beatGlow': if (!g5State.beatGlow && g5Deck) { g5Deck.style.removeProperty('--g5-beat'); g5BeatSet = -1; } break;
      case 'adaptive': g5AdaptCap = 60; break;
    }
    g5StudioRefresh(); g5RequestLoop();
  };
  root.addEventListener('click', click); root.addEventListener('input', onInput); root.addEventListener('change', onChange);
  const preview = root.querySelector('#g5-background-preview');
  const onDragOver = (ev) => { ev.preventDefault(); preview.classList.add('is-drop'); }; const onDragLeave = () => preview.classList.remove('is-drop');
  const onDrop = (ev) => { ev.preventDefault(); preview.classList.remove('is-drop'); const f = ev.dataTransfer?.files?.[0]; if (f) g5ImportBackground(f); };
  preview?.addEventListener('dragover', onDragOver); preview?.addEventListener('dragleave', onDragLeave); preview?.addEventListener('drop', onDrop);
  const waveCanvas = root.querySelector('#g5-studio-wave'); g5RegisterCanvas(waveCanvas, 'studio');
  const statsTimer = setInterval(g5StudioStats, 1000);
  g5StudioSetTab(g5StudioTab); g5StudioRefresh();
  return () => {
    clearInterval(statsTimer); g5UnregisterCanvas(waveCanvas);
    root.removeEventListener('click', click); root.removeEventListener('input', onInput); root.removeEventListener('change', onChange);
    preview?.removeEventListener('dragover', onDragOver); preview?.removeEventListener('dragleave', onDragLeave); preview?.removeEventListener('drop', onDrop);
    root.remove();
  };
}

/* ───────────────────────── wiring ───────────────────────── */
function g5FollowHostVariant(v) { if (g5State.autoSkin) return; if (G5_SKINS.some((s) => s.id === v && s.id !== 'custom') && g5State.skin !== v) g5SetSkin(v, false); }
function g5OnTrack(track) {
  g5AfterTrack(track);
  g5CurrentTrackId = track?.id || null;
  if (track?.id && g5History[0]?.id !== track.id) { g5History.unshift({ id: track.id, title: track.title, artist: track.artist, at: Date.now() }); if (g5History.length > 12) g5History.pop(); g5Session.tracks++; if (g5Deck?.dataset.g5Drawer === 'history') g5RenderHistory(); }
  g5SampleArtwork(track); g5DrawDeck(); g5DrawMini(); g5StudioNow(); g5SyncEdge();
}
function g5OnPlayState() {
  g5AfterPlayState();
  g5SettleUntil = performance.now() + 700; g5DrawDeck(); g5DrawMini(); g5StudioNow(); g5SyncEdge();
  if (!g5IsPlaying()) { g5Session.last = 0; if (g5Deck && g5BeatSet !== 0) { g5Beat = 0; g5BeatSet = -1; } }
  g5RequestLoop();
}
function g5OnProgress() {
  const now = performance.now();
  if (g5IsPlaying()) { if (g5Session.last && now - g5Session.last < 3500) g5Session.seconds += (now - g5Session.last) / 1000; g5InsAddSeconds((now - g5Session.last) / 1000); g5Session.last = now; } else g5Session.last = 0;
  g5EnforceVolume(); g5InsConfirm(); g5DrawDeck();
}
function g5EventOn(name, fn) { try { const off = LastWave?.events?.on?.(name, fn); if (typeof off === 'function') g5Offs.push(off); } catch (err) { console.warn('[Gear 5] event subscription failed', name, err); } }
function g5Register(label, fn) { try { const off = fn(); if (typeof off === 'function') g5Offs.push(off); } catch (err) { console.error(`[Gear 5] ${label} registration failed`, err); } }

g5ApplyRoot(); g5Persist(true); g5EnsureSoftFromFull();
try { if (LastWave?.theme?.onVariantChange) g5Offs.push(LastWave.theme.onVariantChange(g5FollowHostVariant)); } catch (_) {}
g5SyncAutoSkinTimer(); g5SyncSchedule(false); g5InsStart();

g5Register('icon pack', () => LastWave?.ui?.registerIconPack?.(G5_ICONS, pluginId));
g5Register('Straw Hat Studio', () => LastWave?.ui?.registerCustomApp?.({ id: 'straw-hat-studio', route: G5_ROUTE, title: 'Straw Hat Studio', mount: g5MountStudio }, pluginId));
g5Register('legacy Studio route', () => LastWave?.ui?.registerCustomApp?.({ id: 'gear5-studio-legacy', route: G5_LEGACY_ROUTE, title: 'Straw Hat Studio', mount: g5MountStudio }, pluginId));
g5Register('Studio navigation', () => LastWave?.ui?.registerSidebarItem?.({ id: 'straw-hat-studio-nav', label: 'Straw Hat Studio', route: G5_ROUTE, icon: 'sparkles' }, pluginId));
g5Register('player-bar control', () => LastWave?.ui?.registerPlayerBarControl?.({ id: 'gear5-deck-control', label: 'Open Liberation Deck', icon: 'visualizer', onClick: () => g5ShowDeck(!g5State.deckVisible) }, pluginId));
g5Register('mini-player control', () => LastWave?.ui?.registerPlayerBarControl?.({ id: 'gear5-mini-control', label: 'Open mini-player', icon: 'miniPlayer', onClick: () => g5OpenMini() }, pluginId));
g5Register('studio control', () => LastWave?.ui?.registerPlayerBarControl?.({ id: 'gear5-studio-control', label: 'Straw Hat Studio', icon: 'settings', onClick: () => LastWave?.nav?.navigate?.(G5_ROUTE) }, pluginId));
g5Register('deck menu item', () => LastWave?.ui?.registerTrackMenuItem?.({ id: 'gear5-open-deck', label: 'Open Liberation Deck', onClick: () => g5ShowDeck(true) }, pluginId));
g5Register('lyrics menu item', () => LastWave?.ui?.registerTrackMenuItem?.({ id: 'gear5-open-lyrics', label: 'Open Lyrics Cinema', onClick: () => { g5State.lyricsCinema = true; g5ApplyRoot(); g5Persist(); LastWave?.nav?.navigate?.('/now-playing'); } }, pluginId));

g5EventOn('trackChange', g5OnTrack); g5EventOn('playState', g5OnPlayState); g5EventOn('progress', g5OnProgress);
g5EventOn('queueUpdate', (queue) => g5UpdateQueue(queue));
try { const off = LastWave?.player?.onSpectrum?.(g5OnSpectrum); if (typeof off === 'function') g5Offs.push(off); } catch (err) { console.warn('[Gear 5] spectrum feed unavailable', err); }

/* Ignore the theme's own DOM; do nothing at all when no mini-player exists. */
g5Observer = new MutationObserver((mutations) => {
  if (g5MiniRepairRaf || g5MiniTimer) return;
  if (!g5MiniHost && !document.querySelector('[data-lw="mini-player"]')) return;
  for (const m of mutations) { const node = m.target; const el = node.nodeType === 1 ? node : node.parentElement; if (!el || el.closest?.('#g5-orbit-deck, .g5-studio, #g5-edge')) continue; g5ScheduleMini(); return; }
});
try { g5Observer.observe(document.body, { childList: true, characterData: true, subtree: true }); } catch (_) {}
g5EnsureMini();

const g5VisibilityHandler = () => g5RequestLoop();
document.addEventListener('visibilitychange', g5VisibilityHandler); g5Offs.push(() => document.removeEventListener('visibilitychange', g5VisibilityHandler));
const g5OnMotionOrPerf = () => { g5ApplyRoot(); if (g5Deck) { g5Last.layout = null; g5DrawDeck(); requestAnimationFrame(g5FitMarquee); } g5RequestLoop(); };
g5LifecycleObserver = new MutationObserver(g5OnMotionOrPerf);
try { g5LifecycleObserver.observe(g5Root, { attributes: true, attributeFilter: ['data-performance'] }); } catch (_) {}
try { if (g5Mq?.addEventListener) { g5Mq.addEventListener('change', g5OnMotionOrPerf); g5Offs.push(() => g5Mq.removeEventListener('change', g5OnMotionOrPerf)); } } catch (_) {}

/* Alt shortcuts never steal keystrokes from text fields. */
const g5KeyHandler = (ev) => g5HandleKey(ev);
window.addEventListener('keydown', g5KeyHandler); g5Offs.push(() => window.removeEventListener('keydown', g5KeyHandler));
const g5ResizeHandler = () => { g5MarkCanvasesDirty(); g5PlaceEdge(); if (g5Deck) { g5ApplyDeckGeometry(); const r = g5Deck.getBoundingClientRect(); if (r.right > innerWidth || r.bottom > innerHeight) { g5State.deck.x = Math.max(8, innerWidth - g5Deck.offsetWidth - 8); g5State.deck.y = Math.max(8, innerHeight - g5Deck.offsetHeight - 8); g5ApplyDeckGeometry(); g5Persist(); } } };
window.addEventListener('resize', g5ResizeHandler); g5Offs.push(() => window.removeEventListener('resize', g5ResizeHandler));

if (g5State.deckVisible && !document.querySelector('[data-lw="mini-player"]')) g5ShowDeck(true);
else if (g5State.deckVisible) { g5State.deckVisible = false; g5Persist(true); }
g5RequestLoop();

return () => {
  g5StopLoop();
  if (g5PersistTimer) { clearTimeout(g5PersistTimer); g5PersistTimer = 0; g5WriteState(); }
  if (g5AutoSkinTimer) { clearInterval(g5AutoSkinTimer); g5AutoSkinTimer = 0; }
  if (g5SleepTimer) { clearInterval(g5SleepTimer); g5SleepTimer = 0; } g5CancelSleepFade(); g5CleanupExtras();
  clearTimeout(g5SeekTimer); g5ArtToken++;
  try { g5Observer?.disconnect(); } catch (_) {} try { g5LifecycleObserver?.disconnect(); } catch (_) {}
  try { g5Ro?.disconnect(); } catch (_) {}
  g5UnmountMini(); g5UnloadFonts(); g5EdgeEl?.remove(); g5EdgeEl = null; g5Targets.clear();
  g5Deck?.remove(); g5Deck = null;
  for (const off of g5Offs) { try { off(); } catch (_) {} }
  for (const key of ['gear5Skin', 'gear5Quality', 'gear5Radius', 'gear5Type', 'gear5Density', 'gear5Nav', 'gear5Dock', 'gear5Card', 'gear5LyricsFont', 'gear5LyricsAlign', 'gear5Contrast', 'gear5Solid', 'gear5Glow', 'gear5Dynamic', 'gear5Bloom', 'gear5Drift', 'gear5MiniLook', 'gear5MiniLyrics', 'gear5Playing', 'gear5LyricsCinema', 'gear5LyricsSize', 'gear5BackgroundPreset', 'gear5BgImage']) delete g5Root.dataset[key];
  for (const prop of ['--g5-glass-blur', '--g5-atmosphere-opacity', '--g5-scrim-top', '--g5-scrim-bottom', '--g5-img-sharp-o', '--g5-img-soft-o', '--g5-img-full', '--g5-img-soft', '--g5-lyrics-scale', '--g5-custom-primary', '--g5-custom-secondary', '--g5-dynamic-primary', '--g5-dynamic-secondary', '--g5-amb-a', '--g5-amb-b', '--g5-amb-oa', '--g5-amb-ob']) g5Root.style.removeProperty(prop);
  g5VarCache.clear();
};
