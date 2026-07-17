"use client";

import React, { useState, useRef, useEffect } from "react";
import styles from "./PreviewModal.module.css";
import { cropImage, downloadImage, copyImageToClipboard } from "@/lib/imageUtils";
import { useConfirm } from "@/context/ConfirmContext";

export default function PreviewModal({ isOpen, imageSrc, onClose, onSaveToHistory }) {
  const confirm = useConfirm();
  const [currentImage, setCurrentImage] = useState(imageSrc);
  const [history, setHistory] = useState([]); // for undo crop actions
  const [isCropMode, setIsCropMode] = useState(false);
  const [isCopying, setIsCopying] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  
  // Selection coordinates for crop
  const [cropRect, setCropRect] = useState(null); // { startX, startY, x, y, width, height }
  const [isDragging, setIsDragging] = useState(false);

  const containerRef = useRef(null);
  const imageRef = useRef(null);

  // Sync image source when modal opens
  useEffect(() => {
    if (isOpen) {
      setCurrentImage(imageSrc);
      setHistory([imageSrc]);
      setIsCropMode(false);
      setCropRect(null);
    }
  }, [isOpen, imageSrc]);

  if (!isOpen) return null;

  const handleStartCrop = () => {
    setIsCropMode(true);
    setCropRect(null);
  };

  const handleCancelCrop = () => {
    setIsCropMode(false);
    setCropRect(null);
  };

  const handleUndo = () => {
    if (history.length > 1) {
      const prevHistory = [...history];
      prevHistory.pop();
      setCurrentImage(prevHistory[prevHistory.length - 1]);
      setHistory(prevHistory);
      setCropRect(null);
    }
  };

  // Crop interaction handlers
  const getMousePos = (e) => {
    if (!imageRef.current) return { x: 0, y: 0 };
    const rect = imageRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: Math.max(0, Math.min(clientX - rect.left, rect.width)),
      y: Math.max(0, Math.min(clientY - rect.top, rect.height)),
    };
  };

  const handleMouseDown = (e) => {
    if (!isCropMode) return;
    const pos = getMousePos(e);
    setIsDragging(true);
    setCropRect({
      startX: pos.x,
      startY: pos.y,
      x: pos.x,
      y: pos.y,
      width: 0,
      height: 0,
    });
  };

  const handleMouseMove = (e) => {
    if (!isCropMode || !isDragging || !cropRect) return;
    const pos = getMousePos(e);
    const x = Math.min(pos.x, cropRect.startX);
    const y = Math.min(pos.y, cropRect.startY);
    const width = Math.abs(pos.x - cropRect.startX);
    const height = Math.abs(pos.y - cropRect.startY);

    setCropRect((prev) => ({
      ...prev,
      x,
      y,
      width,
      height,
    }));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleApplyCrop = async () => {
    if (!cropRect || cropRect.width < 5 || cropRect.height < 5 || !imageRef.current) return;

    try {
      // Calculate crop coordinates relative to actual image natural dimensions
      const naturalWidth = imageRef.current.naturalWidth;
      const naturalHeight = imageRef.current.naturalHeight;
      const displayWidth = imageRef.current.clientWidth;
      const displayHeight = imageRef.current.clientHeight;

      const scaleX = naturalWidth / displayWidth;
      const scaleY = naturalHeight / displayHeight;

      const exactCropRect = {
        x: cropRect.x * scaleX,
        y: cropRect.y * scaleY,
        width: cropRect.width * scaleX,
        height: cropRect.height * scaleY,
      };

      const croppedUrl = await cropImage(currentImage, exactCropRect);
      setCurrentImage(croppedUrl);
      setHistory((prev) => [...prev, croppedUrl]);
      setIsCropMode(false);
      setCropRect(null);
    } catch (err) {
      console.error("Cropping failed:", err);
    }
  };

  const handleDownload = () => {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    downloadImage(currentImage, `neongrab-${timestamp}.png`);
  };

  const handleCopy = async () => {
    setIsCopying(true);
    const success = await copyImageToClipboard(currentImage);
    setIsCopying(false);
    if (success) {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    }
  };

  const handleSaveToHistoryLocal = () => {
    onSaveToHistory(currentImage);
    onClose();
  };

  const handleDiscard = async () => {
    const isApproved = await confirm({
      title: "Discard Image?",
      message: "Are you sure you want to discard this grab? It will not be saved.",
      confirmText: "Discard",
      cancelText: "Keep",
    });

    if (isApproved) {
      onClose();
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.container}>
        {/* Header */}
        <header className={styles.header}>
          <div className={styles.titleArea}>
            <span className={styles.statusPulse}></span>
            <h2 className={styles.title}>CAPTURE // PREVIEW</h2>
          </div>
          <button className={styles.closeBtn} onClick={handleDiscard}>×</button>
        </header>

        {/* Viewport Area */}
        <div className={styles.viewport} ref={containerRef}>
          <div 
            className={`${styles.imageWrapper} ${isCropMode ? styles.cropCursor : ""}`}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onTouchStart={handleMouseDown}
            onTouchMove={handleMouseMove}
            onTouchEnd={handleMouseUp}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              ref={imageRef}
              src={currentImage} 
              alt="Screenshot Preview" 
              className={styles.previewImage}
              draggable={false}
            />

            {/* Crop Overlay Rect */}
            {isCropMode && cropRect && (
              <div 
                className={styles.cropSelector}
                style={{
                  left: `${cropRect.x}px`,
                  top: `${cropRect.y}px`,
                  width: `${cropRect.width}px`,
                  height: `${cropRect.height}px`,
                }}
              >
                <div className={styles.cropHandle + " " + styles.tl}></div>
                <div className={styles.cropHandle + " " + styles.tr}></div>
                <div className={styles.cropHandle + " " + styles.bl}></div>
                <div className={styles.cropHandle + " " + styles.br}></div>
                {cropRect.width > 30 && cropRect.height > 20 && (
                  <span className={styles.cropSizeText}>
                    {Math.round(cropRect.width)} x {Math.round(cropRect.height)}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer Toolbar */}
        <footer className={styles.toolbar}>
          <div className={styles.leftTools}>
            {!isCropMode ? (
              <>
                <button className={styles.toolBtn} onClick={handleStartCrop}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 2v16a2 2 0 0 0 2 2h16" />
                    <path d="M18 22V6a2 2 0 0 0-2-2H2" />
                  </svg>
                  Crop Frame
                </button>
                {history.length > 1 && (
                  <button className={styles.toolBtn} onClick={handleUndo}>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M3 7v6h6" />
                      <path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" />
                    </svg>
                    Undo Crop
                  </button>
                )}
              </>
            ) : (
              <>
                <button 
                  className={`${styles.toolBtn} ${styles.primaryBtn}`} 
                  onClick={handleApplyCrop}
                  disabled={!cropRect || cropRect.width < 5 || cropRect.height < 5}
                >
                  Apply Crop
                </button>
                <button className={styles.toolBtn} onClick={handleCancelCrop}>
                  Cancel
                </button>
              </>
            )}
          </div>

          <div className={styles.rightActions}>
            <button className={styles.toolBtn} onClick={handleCopy} disabled={isCopying}>
              {copyFeedback ? "Copied!" : "Copy to Clipboard"}
            </button>
            <button className={styles.toolBtn} onClick={handleDownload}>
              Download PNG
            </button>
            <button className={`${styles.toolBtn} ${styles.saveBtn}`} onClick={handleSaveToHistoryLocal}>
              Save to History
            </button>
          </div>
        </footer>
      </div>
    </div>
  );
}
