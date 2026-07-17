"use client";

import { useState, useCallback } from "react";

export function useScreenCapture() {
  const [isCapturing, setIsCapturing] = useState(false);
  const [error, setError] = useState(null);

  const captureScreen = useCallback(async () => {
    setIsCapturing(true);
    setError(null);

    let stream = null;
    let video = null;

    try {
      // Prompt user to select screen, window, or tab
      stream = await navigator.mediaDevices.getDisplayMedia({
        video: {
          cursor: "always",
        },
        audio: false,
      });

      // Create video element to play the stream
      video = document.createElement("video");
      video.srcObject = stream;
      video.autoplay = true;
      video.playsInline = true;
      video.muted = true;

      // Wait for stream to load metadata and begin playback
      await new Promise((resolve, reject) => {
        video.onloadedmetadata = () => {
          // Play the video and resolve when it starts
          video.play()
            .then(resolve)
            .catch(reject);
        };
        video.onerror = (err) => {
          reject(err);
        };
      });

      // Give it a tiny moment to render the first frame properly
      await new Promise((resolve) => setTimeout(resolve, 150));

      // Draw the current video frame onto a canvas
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        throw new Error("Could not acquire 2D canvas context.");
      }

      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL("image/png");

      return dataUrl;
    } catch (err) {
      console.error("Screen capture failed:", err);
      // Clean error messaging (e.g., user cancellation is not a system failure)
      if (err.name === "NotAllowedError") {
        setError("Capture cancelled by user.");
      } else {
        setError(err.message || "An unknown capture error occurred.");
      }
      return null;
    } finally {
      // Clean up track resources
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (video) {
        video.srcObject = null;
      }
      setIsCapturing(false);
    }
  }, []);

  return { captureScreen, isCapturing, error, setError };
}
