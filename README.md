# NEONGRAB // BETA_BUILD

A high-performance, web-based screen capture and image manipulation console styled with a futuristic cyberpunk HUD aesthetic.

---

## 🌌 What

**NEONGRAB** is a Next.js web application designed to capture, preview, crop, copy, and organize screenshots directly from a web browser. Without requiring any browser extensions, desktop installations, or external plugins, it provides:

- **Instant Screen Capture**: High-fidelity frame-grabbing from any monitor, browser tab, or running application.
- **Interactive Preview Modal**: Real-time canvas manipulation including a custom image cropper, copy-to-clipboard functionality, and manual downloads.
- **Local Persistence Grid**: A history gallery showing past captures, which are saved locally in the browser.
- **Visual Terminal Aesthetic**: Scanline overlays, glowing neon borders, interactive animations, and responsive system logs.

---

## 🧠 Why

Capturing and sharing snippets of screen feeds usually requires bulky desktop clients or platform-specific extensions. NEONGRAB exists to:

1. **Be Zero-Install & Cross-Platform**: Run instantly on any operating system (Windows, macOS, Linux, etc.) using only standard modern web browsers.
2. **Maximize Security & Privacy**: Execute entirely client-side. The captured pixels and history are kept locally on the user's machine and never uploaded to any remote server.
3. **Offer High-Fidelity UI**: Deliver a stunning, gamified, and responsive cyberpunk interface rather than a plain, standard utility design.

---

## 🛠️ How

The application utilizes modern web APIs and a React frontend design system:

- **Next.js & React 19**: Powered by Next.js and React 19 for rapid server-side rendering and client hydration.
- **HTML5 Screen Capture API**: Initiated via `navigator.mediaDevices.getDisplayMedia` to establish a video stream of the selected workspace area.
- **Canvas Processing Pipeline**: Extracts specific frames from the video stream, rendering them onto a virtual `<canvas>` context to generate base64-encoded PNG strings.
- **Client-Side Image Manipulation**: Crop actions are handled through pure geometric canvas slice operations.
- **Offline History Database**: Localized storage through browser `localStorage` to retain captured items between page refreshes.
- **Aesthetic CSS Modules**: Clean, scoped CSS Modules with custom fonts (Geist, Outfit/Inter), neon animations, and glassmorphic filters for visual impact.

---

## 🚀 Getting Started

### 1. Run the Development Server
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

### 2. View in Browser
Open [http://localhost:3000](http://localhost:3000) inside your web browser.

### 3. Build for Production
To generate an optimized build pipeline:
```bash
npm run build
npm run start
```
