import { create } from "zustand";

export const LYRICS_COLOR_PRESETS = [
  {
    id: "rainbow",
    label: "Rainbow",
    swatch: "linear-gradient(90deg, #ff5e8a, #ffb84d, #5ef29c, #4dc3ff, #b975ff)",
  },
  { id: "white", label: "White", swatch: "#ffffff" },
  { id: "pink", label: "Neon Pink", swatch: "#ff5e9c" },
  { id: "cyan", label: "Cyan", swatch: "#38e8ff" },
  { id: "gold", label: "Gold", swatch: "#ffd15c" },
  { id: "emerald", label: "Emerald", swatch: "#5ef29c" },
  { id: "violet", label: "Violet", swatch: "#c084fc" },
];

export const DEFAULT_SHORTCUTS = {
  playPause: { key: "Space", ctrl: false },
  seekForward: { key: "ArrowRight", ctrl: false },
  seekBackward: { key: "ArrowLeft", ctrl: false },
  nextTrack: { key: "ArrowRight", ctrl: true },
  prevTrack: { key: "ArrowLeft", ctrl: true },
  toggleFloatingLyrics: { key: "f", ctrl: false },
  toggleQueue: { key: "q", ctrl: false },
  toggleFullscreen: { key: "m", ctrl: false },
  toggleSidebar: { key: "b", ctrl: true },
};

export const SHORTCUT_LABELS = [
  { id: "playPause", label: "Play / Pause", desc: "Toggle playback" },
  { id: "seekForward", label: "Seek Forward (+5s)", desc: "Skip ahead 5 seconds" },
  { id: "seekBackward", label: "Seek Backward (-5s)", desc: "Rewind 5 seconds" },
  { id: "nextTrack", label: "Next Track", desc: "Play next song in queue" },
  { id: "prevTrack", label: "Previous Track", desc: "Play previous song" },
  { id: "toggleFloatingLyrics", label: "Floating Lyrics", desc: "Show or hide system-wide floating lyrics" },
  { id: "toggleQueue", label: "Toggle Queue", desc: "Open or close the queue panel" },
  { id: "toggleFullscreen", label: "Full Screen / Lyrics", desc: "Enter or exit immersive mode" },
  { id: "toggleSidebar", label: "Toggle Sidebar", desc: "Show or hide navigation sidebar" },
];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function formatShortcut(binding) {
  if (!binding?.key) return "Unset";
  const keyMap = {
    Space: "Space",
    " ": "Space",
    ArrowRight: "→",
    ArrowLeft: "←",
    ArrowUp: "↑",
    ArrowDown: "↓",
  };
  const label = keyMap[binding.key] || (binding.key.length === 1 ? binding.key.toUpperCase() : binding.key);
  return binding.ctrl ? `Ctrl + ${label}` : label;
}

export function matchesShortcut(e, binding) {
  if (!binding?.key) return false;
  const hasCtrl = Boolean(e.ctrlKey || e.metaKey);
  if (hasCtrl !== Boolean(binding.ctrl)) return false;
  if (binding.key === "Space") {
    return e.code === "Space" || e.key === " ";
  }
  return e.key.toLowerCase() === binding.key.toLowerCase();
}

function loadShortcuts() {
  const saved = loadJson("murgichor:shortcuts", {});
  const merged = { ...DEFAULT_SHORTCUTS, ...saved };
  if (!saved.toggleFloatingLyrics && saved.toggleFullscreen?.key?.toLowerCase() === "f" && !saved.toggleFullscreen?.ctrl) {
    merged.toggleFullscreen = { ...DEFAULT_SHORTCUTS.toggleFullscreen };
  }
  return merged;
}

export const useSettings = create((set, get) => ({
  floatingLyricsColor: loadJson("murgichor:lyrics_color", "rainbow"),
  floatingLyricsCustomColor: loadJson("murgichor:lyrics_custom_color", "#ff5e8a"),
  shortcuts: loadShortcuts(),

  setFloatingLyricsColor: (floatingLyricsColor) => {
    try {
      localStorage.setItem("murgichor:lyrics_color", JSON.stringify(floatingLyricsColor));
    } catch {}
    set({ floatingLyricsColor });
  },

  setFloatingLyricsCustomColor: (floatingLyricsCustomColor) => {
    try {
      localStorage.setItem("murgichor:lyrics_custom_color", JSON.stringify(floatingLyricsCustomColor));
      localStorage.setItem("murgichor:lyrics_color", JSON.stringify("custom"));
    } catch {}
    set({ floatingLyricsCustomColor, floatingLyricsColor: "custom" });
  },

  setShortcut: (action, binding) => {
    const next = { ...get().shortcuts, [action]: binding };
    try {
      localStorage.setItem("murgichor:shortcuts", JSON.stringify(next));
    } catch {}
    set({ shortcuts: next });
  },

  resetShortcuts: () => {
    try {
      localStorage.setItem("murgichor:shortcuts", JSON.stringify(DEFAULT_SHORTCUTS));
    } catch {}
    set({ shortcuts: { ...DEFAULT_SHORTCUTS } });
  },
}));
