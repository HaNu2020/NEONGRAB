"use client";

import React, { useState } from "react";
import styles from "./HistoryGallery.module.css";
import { downloadImage, copyImageToClipboard } from "@/lib/imageUtils";
import { useConfirm } from "@/context/ConfirmContext";

export default function HistoryGallery({ items, onDeleteItem, onClearAll }) {
  const confirm = useConfirm();
  const [copiedId, setCopiedId] = useState(null);

  const handleCopy = async (id, dataUrl) => {
    const success = await copyImageToClipboard(dataUrl);
    if (success) {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDownload = (dataUrl, timestamp) => {
    const timeStr = new Date(timestamp).toISOString().replace(/[:.]/g, "-");
    downloadImage(dataUrl, `neongrab-${timeStr}.png`);
  };

  const handleDelete = async (id) => {
    const isApproved = await confirm({
      title: "Delete Capture?",
      message: "Are you sure you want to delete this screenshot from history? This action cannot be undone.",
      confirmText: "Delete",
      cancelText: "Cancel",
    });

    if (isApproved) {
      onDeleteItem(id);
    }
  };

  const handleClearAll = async () => {
    const isApproved = await confirm({
      title: "Clear All History?",
      message: "Are you sure you want to permanently erase ALL screenshots in your history gallery?",
      confirmText: "Erase All",
      cancelText: "Cancel",
    });

    if (isApproved) {
      onClearAll();
    }
  };

  if (!items || items.length === 0) {
    return (
      <div className={styles.emptyContainer}>
        <p className={styles.emptyText}>// HISTORY EMPTY // NO CAPTURED GRABS DETECTED</p>
      </div>
    );
  }

  return (
    <div className={styles.gallerySection}>
      <header className={styles.header}>
        <h3 className={styles.sectionTitle}>
          <span className={styles.gridIcon}></span>
          CAPTURED GALERY ({items.length})
        </h3>
        <button className={styles.clearBtn} onClick={handleClearAll}>
          Wipe Database
        </button>
      </header>

      <div className={styles.grid}>
        {items.map((item) => (
          <div key={item.id} className={styles.card}>
            <div className={styles.thumbnailWrapper}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img 
                src={item.dataUrl} 
                alt={`Grab from ${new Date(item.timestamp).toLocaleString()}`} 
                className={styles.thumbnail}
                loading="lazy"
              />
              <div className={styles.overlayActions}>
                <button 
                  className={styles.overlayBtn} 
                  onClick={() => handleDownload(item.dataUrl, item.timestamp)}
                  title="Download File"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                </button>
                <button 
                  className={styles.overlayBtn} 
                  onClick={() => handleCopy(item.id, item.dataUrl)}
                  title="Copy to Clipboard"
                >
                  {copiedId === item.id ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="green" strokeWidth="2">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                </button>
                <button 
                  className={`${styles.overlayBtn} ${styles.deleteBtn}`} 
                  onClick={() => handleDelete(item.id)}
                  title="Delete Grab"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  </svg>
                </button>
              </div>
            </div>
            <div className={styles.info}>
              <span className={styles.timestamp}>
                {new Date(item.timestamp).toLocaleDateString()} // {new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
