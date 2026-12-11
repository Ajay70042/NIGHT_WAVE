<div align="center">

# Murgichor

**A fast, cinematic Windows desktop music player powered by YouTube Music.**

[![Download for Windows](https://img.shields.io/badge/Download_for_Windows-Murgichor_Setup.exe-7c3aed?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/Ajay70042/NIGHT_WAVE/releases/latest/download/Murgichor_Setup.exe)
[![Version](https://img.shields.io/badge/Version-2.0.2-18181b?style=for-the-badge)](https://github.com/Ajay70042/NIGHT_WAVE/releases/latest)
[![Platform](https://img.shields.io/badge/Platform-Windows_10_%2F_11_(x64)-18181b?style=for-the-badge)](https://github.com/Ajay70042/NIGHT_WAVE/releases/latest)

</div>

---

## Quick Install (Windows 10 / 11)

1. Click **[Download Murgichor_Setup.exe](https://github.com/Ajay70042/NIGHT_WAVE/releases/latest/download/Murgichor_Setup.exe)** (1-click download).
2. Double-click `Murgichor_Setup.exe` to install.
   > **Note:** Since the installer is unsigned, Windows SmartScreen may appear on first launch — click **More info → Run anyway**.
3. Open **Murgichor** from your Desktop or Start Menu, go to **Settings → Connect Account**, and sign in with your Google / YouTube Music account.

---

## Features

- **System-Wide Floating Lyrics (`F`)** — Transparent, always-on-top desktop lyrics window that stays visible over any app (browser, games, PDFs, or desktop) with smooth vertical scrolling, **S / M / L** sizes, and customizable colors (**Rainbow**, presets, or **Custom** color picker in Settings).
- **YouTube Music Speed Dial & Beat-Synced Hero** — Personalized **Speed dial** right on the Home screen alongside a live beat-reactive dancing character in the hero player.
- **Two-Way YouTube Music Sync** — Your playlists, liked songs, and listening history stay in sync between your phone and desktop. Liking songs, playing tracks, or creating playlists in Murgichor updates your YouTube Music account automatically.
- **1-Click Google Sign-In** — Sign in directly inside an isolated incognito login window; switch or disconnect accounts anytime.
- **Full Screen & Synced Lyrics Modes** — Centered artwork with blurry beat-synced ambient waves when idle, bold active lyrics with blurred surrounding lines, tap-to-seek, and auto-hiding controls.
- **Customizable Keyboard Shortcuts** — Rebind playback, navigation, Floating Lyrics, and Full Screen shortcuts anytime in **Profile & Settings**.
- **Smart YouTube Music Radio Queue** — Automatically queues related tracks without repeating recently played songs, with a floating glass Up Next panel and drag-to-reorder.
- **Fast Search, Moods & History** — Instant YouTube Music search with saved recent search history, moods, genres, and charts.

---

## Keyboard Shortcuts

*(All playback & navigation shortcuts are customizable in **Profile & Settings → Keyboard Shortcuts**.)*

| Shortcut | Action |
| :--- | :--- |
| `Space` | Play / Pause |
| `Right` / `Left` | Seek forward / backward 5 seconds |
| `Ctrl + Right` / `Ctrl + Left` | Next / Previous track |
| `F` | Toggle System-Wide Floating Lyrics |
| `M` | Toggle Full Screen / Lyrics (remembers last mode) |
| `F11` | Toggle Window Fullscreen |
| `Q` | Toggle Queue |
| `K` or `Ctrl + K` | Focus Search |
| `Ctrl + B` | Toggle Sidebar |
| `Esc` | Close Full Screen / Lyrics |

---

## Tech Stack

- **Desktop Shell:** Tauri v2 (Rust + WebView2)
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion, Zustand
- **Audio & Metadata Engine:** Python, FastAPI, Uvicorn, `ytmusicapi`, `yt-dlp`
