"use client";

import React, { useState, useEffect } from "react";
import styles from "./ScreenGrabber.module.css";
import { useScreenCapture } from "@/hooks/useScreenCapture";
import PreviewModal from "./PreviewModal";
import HistoryGallery from "./HistoryGallery";

export default function ScreenGrabber() {
  const { captureScreen, isCapturing, error, setError } = useScreenCapture();
  const [capturedImage, setCapturedImage] = useState(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);

  // Load history from localStorage on client-side mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("neongrab_history");
      if (saved) {
        setHistoryItems(JSON.parse(saved));
      }
    } catch (err) {
      console.error("Failed to load history from localStorage:", err);
    }
  }, []);

  const handleCapture = async () => {
    const dataUrl = await captureScreen();
    if (dataUrl) {
      setCapturedImage(dataUrl);
      setIsPreviewOpen(true);
    }
  };

  const handleSaveToHistory = (dataUrl) => {
    const newItem = {
      id: Date.now().toString(),
      dataUrl,
      timestamp: Date.now(),
    };
    const updatedHistory = [newItem, ...historyItems];
    setHistoryItems(updatedHistory);
    try {
      localStorage.setItem("neongrab_history", JSON.stringify(updatedHistory));
    } catch (err) {
      console.error("Failed to save capture to history database:", err);
    }
  };

  const handleDeleteItem = (id) => {
    const updatedHistory = historyItems.filter((item) => item.id !== id);
    setHistoryItems(updatedHistory);
    try {
      localStorage.setItem("neongrab_history", JSON.stringify(updatedHistory));
    } catch (err) {
      console.error("Failed to update history after delete:", err);
    }
  };

  const handleClearAll = () => {
    setHistoryItems([]);
    try {
      localStorage.removeItem("neongrab_history");
    } catch (err) {
      console.error("Failed to clear history from storage:", err);
    }
  };

  return (
    <div className={styles.wrapper}>
      {/* HUD Scanner Header */}
      <header className={styles.hudHeader}>
        <div className={styles.titleGroup}>
          <h1 className={styles.logoText}>NEONGRAB</h1>
          <span className={styles.versionTag}>v1.0.4 // BETA_BUILD</span>
        </div>
        <div className={styles.networkStatus}>
          <span className={styles.terminalSlash}>&gt;_</span>
          <span className={styles.latency}>SYSTEM_SECURE_CONTEXT</span>
        </div>
      </header>

      {/* Main Console Box */}
      <main className={styles.consoleCard}>
        <div className={styles.scanlines}></div>
        <div className={styles.cardHeader}>
          <div className={styles.cardHeaderBullet}></div>
          <span className={styles.cardHeaderTitle}>SCREEN_GRABBER_CONSOLE</span>
        </div>

        <div className={styles.consoleBody}>
          <p className={styles.instruction}>
            Capture frames directly from any selected display monitor, running software window, or active browser tab.
          </p>

          {error && (
            <div className={styles.errorBanner}>
              <span className={styles.errorTag}>[ERROR]</span> {error}
              <button className={styles.clearErrorBtn} onClick={() => setError(null)}>
                Dismiss
              </button>
            </div>
          )}

          <div className={styles.actionSection}>
            <button
              className={`${styles.captureBtn} ${isCapturing ? styles.capturingState : ""}`}
              onClick={handleCapture}
              disabled={isCapturing}
            >
              {isCapturing ? (
                <>
                  <span className={styles.spinner}></span>
                  CAPTURING STREAM...
                </>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.btnIcon}>
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  START GRABBER
                </>
              )}
            </button>
          </div>
        </div>

        <div className={styles.cardFooter}>
          <span className={styles.sysLogs}>READY_TO_INITIALIZE</span>
          <span className={styles.sysArch}>HTML5_SCREEN_CAPTURE_API</span>
        </div>
      </main>

      {/* History Grid */}
      <HistoryGallery
        items={historyItems}
        onDeleteItem={handleDeleteItem}
        onClearAll={handleClearAll}
      />

      {/* Preview and Edit Overlay Modal */}
      <PreviewModal
        isOpen={isPreviewOpen}
        imageSrc={capturedImage}
        onClose={() => setIsPreviewOpen(false)}
        onSaveToHistory={handleSaveToHistory}
      />
    </div>
  );
}
