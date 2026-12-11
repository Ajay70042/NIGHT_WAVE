import React, { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Heart } from "lucide-react";
import { create } from "zustand";
import { ImmControls } from "./ImmControls";
import { ModeDock } from "./ModeDock";
import { useIdleChrome } from "../../hooks/use-idle-chrome";
import { useBeat } from "../../lib/audio";
import { albumOf, trackById, usePlayer, getHighResArt } from "../../lib/music";

function IdleWaves({ visible, playing }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!visible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let raf = 0;
    let phase = 0;
    let smoothLevel = 0;
    let beatPulse = 0;
    let lastBeat = useBeat.getState().beat;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(canvas.clientWidth * dpr);
      canvas.height = Math.floor(canvas.clientHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const draw = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const beatState = useBeat.getState();
      if (playing && beatState.beat !== lastBeat) {
        lastBeat = beatState.beat;
        beatPulse = 1;
      }
      beatPulse *= 0.9;

      const raw = playing ? Math.max(beatState.level || 0, 0.14) : 0.03;
      smoothLevel += (raw - smoothLevel) * 0.15;
      const energy = smoothLevel + beatPulse * 0.45;
      phase += playing ? 0.028 + energy * 0.045 : 0.01;

      const styles = getComputedStyle(canvas.closest(".fp-root") || document.documentElement);
      const primary = styles.getPropertyValue("--primary").trim() || "#c084fc";
      const accent = styles.getPropertyValue("--accent").trim() || "#38bdf8";

      const waves = [
        { amp: 24 + energy * 75, freq: 0.0055, speed: 0.9, alpha: 0.55, color: primary, yOff: 0.52 },
        { amp: 20 + energy * 62, freq: 0.0085, speed: 1.35, alpha: 0.45, color: accent, yOff: 0.6 },
        { amp: 16 + energy * 52, freq: 0.012, speed: 1.75, alpha: 0.35, color: "#ff7ac6", yOff: 0.67 },
        { amp: 12 + energy * 40, freq: 0.016, speed: 2.1, alpha: 0.28, color: "#ffffff", yOff: 0.74 },
      ];

      ctx.save();
      ctx.globalCompositeOperation = "screen";

      for (const wave of waves) {
        ctx.save();
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const env = Math.pow(Math.sin((x / w) * Math.PI), 0.75);
          const y =
            h * wave.yOff +
            Math.sin(x * wave.freq + phase * wave.speed) * wave.amp * env +
            Math.cos(x * wave.freq * 0.55 - phase * 0.85) * (wave.amp * 0.45) * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();

        const grad = ctx.createLinearGradient(0, h * 0.2, 0, h);
        grad.addColorStop(0, wave.color);
        grad.addColorStop(1, "transparent");
        ctx.globalAlpha = wave.alpha * (0.65 + energy * 0.5);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.restore();
      }

      ctx.restore();
      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [visible, playing]);

  return (
    <motion.div
      aria-hidden
      initial={false}
      animate={{ opacity: visible ? 1 : 0, y: visible ? 0 : 28 }}
      transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-[55vh] blur-[26px]"
    >
      <canvas ref={canvasRef} className="size-full" />
    </motion.div>
  );
}

const getSavedImmMode = () => {
  try {
    return localStorage.getItem("sonara:imm_mode") === "lyrics" ? "lyrics" : "full";
  } catch {
    return "full";
  }
};

export const useFull = create((set) => ({
  open: false,
  visual: false,
  lastMode: getSavedImmMode(),
  setLastMode: (lastMode) => {
    try {
      localStorage.setItem("sonara:imm_mode", lastMode);
    } catch {}
    set({ lastMode });
  },
  set: (open) => {
    if (open) {
      try {
        localStorage.setItem("sonara:imm_mode", "full");
      } catch {}
      set({ open, lastMode: "full" });
    } else {
      set({ open });
    }
  },
  setVisual: (visual) => set({ visual }),
}));

export function FullPlayer() {
  const { open, set } = useFull();
  const chrome = useIdleChrome(2600, open);
  const s = usePlayer();
  const t = trackById(s.currentId);
  const a = albumOf(t);
  const fav = t ? s.favs.includes(t.id) : false;

  useEffect(() => {
    const k = (e) => {
      if (!open) return;
      if (e.key === "Escape") set(false);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, set]);

  const idle = !chrome;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          className={`fp-root fixed inset-0 z-50 overflow-hidden bg-background ${
            s.playing ? "fp-on" : ""
          }`}
          style={{ "--h": a.hue || 280 }}
        >
          <AnimatePresence>
            <motion.img
              key={a.id || a.cover}
              src={getHighResArt(a.cover)}
              alt=""
              initial={{ opacity: 0 }}
              animate={{ opacity: idle ? 0.42 : 0.58 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="fp-bg absolute inset-0 size-full object-cover"
            />
          </AnimatePresence>
          <motion.div
            animate={{ opacity: idle ? 0.95 : 0.78 }}
            transition={{ duration: 0.4 }}
            className="fp-veil absolute inset-0"
          />
          <div className="fp-aurora left-[-10%] top-[-15%]" />
          <div className="fp-aurora bottom-[-20%] right-[-10%]" style={{ animationDelay: "-7s" }} />
          <IdleWaves visible={idle} playing={s.playing} />

          <div className="relative z-10 flex h-full flex-col px-8 py-5">
            {/* Top header bar — hides when idle */}
            <motion.div
              animate={{ opacity: chrome ? 1 : 0, y: chrome ? 0 : -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ pointerEvents: chrome ? "auto" : "none" }}
              className="flex items-center justify-between"
            >
              <button
                onClick={() => t && s.toggleFav(t.id)}
                aria-label="Favourite"
                className="icon-btn"
              >
                <Heart className={`size-5 ${fav ? "fill-primary text-primary" : ""}`} />
              </button>
              <p className="label">Now playing · {a.title}</p>
              <span className="size-9" />
            </motion.div>

            {/* Centered Artwork + Name Below */}
            <div className="mx-auto flex w-full max-w-2xl min-h-0 flex-1 flex-col items-center justify-center text-center">
              <motion.div
                animate={{
                  scale: idle ? 1.12 : s.playing ? 1 : 0.96,
                  y: idle ? 16 : 0,
                  rotate: s.playing ? 0 : -1.5,
                }}
                transition={{ type: "spring", stiffness: 160, damping: 22 }}
                style={{ willChange: "transform" }}
                className="fp-art lift relative aspect-square w-[min(48vw,38vh)] overflow-hidden rounded-3xl"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={a.id || a.cover}
                    src={getHighResArt(a.cover)}
                    alt={`${a.title} cover`}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35 }}
                    className="size-full object-cover"
                  />
                </AnimatePresence>
              </motion.div>

              <motion.div
                animate={{ y: idle ? 26 : 0, scale: idle ? 1.06 : 1 }}
                transition={{ type: "spring", stiffness: 160, damping: 22 }}
                className="mt-7 w-full px-4"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={t?.id || "empty"}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <h2
                      className={`font-display text-3xl sm:text-4xl lg:text-5xl leading-tight truncate ${
                        s.playing ? "title-pulse" : ""
                      }`}
                    >
                      {(t?.title || "Murgichor").split(" ").map((w, i) => (
                        <span
                          key={i}
                          className={i === 0 ? "title-outline" : "italic text-primary"}
                        >
                          {w}{" "}
                        </span>
                      ))}
                    </h2>
                    <div className="mt-2.5 flex items-center justify-center gap-3">
                      <span className="fp-eq" aria-hidden>
                        {Array.from({ length: 5 }, (_, i) => (
                          <span
                            key={i}
                            style={{
                              "--d": `${i * 140}ms`,
                              "--s": `${0.6 + (i % 3) * 0.18}s`,
                            }}
                          />
                        ))}
                      </span>
                      <p className="text-sm text-muted-foreground truncate">
                        {t?.artist || "Murgichor"}
                      </p>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            </div>

            {/* Playbar — hides when idle, appears on mouse move/hover */}
            <motion.div
              animate={{ opacity: chrome ? 1 : 0, y: chrome ? 0 : 14 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ pointerEvents: chrome ? "auto" : "none" }}
            >
              <ImmControls className="mx-auto w-full max-w-md" />
            </motion.div>
          </div>

          <motion.button
            onClick={() => set(false)}
            aria-label="Close full screen"
            title="Close (Esc / F)"
            animate={{ opacity: chrome ? 1 : 0, y: chrome ? 0 : -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            style={{ pointerEvents: chrome ? "auto" : "none" }}
            className="icon-btn surface absolute right-6 top-6 z-20 grid size-9 place-items-center rounded-full cursor-pointer"
          >
            <X className="size-4" />
          </motion.button>
          <ModeDock mode="full" visible={chrome} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
