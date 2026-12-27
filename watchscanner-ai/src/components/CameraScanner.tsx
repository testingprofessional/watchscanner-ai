"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type CameraStatus = "idle" | "requesting" | "live" | "error";

export default function CameraScanner() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState("");

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setStatus("idle");
  }, []);

    const startCamera = async () => {
    setError("");
    setStatus("requesting");

    let initialStream: MediaStream | null = null;

    try {
        if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access is not supported. Use HTTPS.");
        }

        // Detecteer het onderliggende platform.
        // Chrome device emulation behoudt normaal gesproken het Windows-platform.
        const isWindows = navigator.platform
        .toLowerCase()
        .includes("win");

        let stream: MediaStream;

        if (isWindows) {
        // Vraag eerst cameratoegang aan, zodat cameranaamlabels beschikbaar worden.
        initialStream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
        });

        const devices = await navigator.mediaDevices.enumerateDevices();

        const cameras = devices.filter(
            (device) => device.kind === "videoinput"
        );

        // Geef voorkeur aan een ingebouwde camera.
        const preferredCamera = cameras.find((device) =>
            /integrated|built-in|webcam|wide vision/i.test(device.label)
        );

        // Virtuele camera's vermijden als er een alternatief beschikbaar is.
        const fallbackCamera = cameras.find(
            (device) =>
            !/virtual|obs|droidcam|phone link|galaxy/i.test(device.label)
        );

        const selectedCamera = preferredCamera ?? fallbackCamera;

        initialStream.getTracks().forEach((track) => track.stop());
        initialStream = null;

        stream = selectedCamera
            ? await navigator.mediaDevices.getUserMedia({
                video: {
                deviceId: { exact: selectedCamera.deviceId },
                width: { ideal: 1280 },
                height: { ideal: 720 },
                },
                audio: false,
            })
            : await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
            });
        } else {
        // Smartphone: bij voorkeur de achtercamera.
        stream = await navigator.mediaDevices.getUserMedia({
            video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1280 },
            height: { ideal: 720 },
            },
            audio: false,
        });
        }

        streamRef.current = stream;

        if (!videoRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        throw new Error("Camera preview could not be initialized.");
        }

        videoRef.current.srcObject = stream;
        await videoRef.current.play();

        console.log("Active camera:", stream.getVideoTracks()[0]?.label);
        console.log("Camera settings:", stream.getVideoTracks()[0]?.getSettings());

        setStatus("live");

        stream.getVideoTracks()[0]?.addEventListener("ended", () => {
        streamRef.current = null;
        setStatus("error");
        setError("Camera stream was interrupted.");
        });
    } catch (err) {
        console.error("Camera error:", err);

        initialStream?.getTracks().forEach((track) => track.stop());
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        if (videoRef.current) {
        videoRef.current.srcObject = null;
        }

        setError(
        err instanceof Error
            ? err.message
            : "An unexpected error occurred while starting the camera."
        );

        setStatus("error");
    }
};

  useEffect(() => {
    return () => {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  const statusText = {
    idle: "Waiting for camera",
    requesting: "Requesting camera access...",
    live: "Camera active",
    error: "Camera unavailable",
  };

  return (
    <div className="camera-container">

      <div className="camera-preview">

        <video
            ref={videoRef}
            className="camera-video"
            autoPlay
            muted
            playsInline
            style={{
                display: "block",
                width: "100%",
                height: "100%",
                objectFit: "contain",
                background: "red",
            }}
            />

        {status !== "live" && (
          <div className="camera-placeholder">
            <span className="camera-icon">⌚</span>
            <span className="camera-message">
              CAMERA PREVIEW
            </span>
          </div>
        )}

        <div className="scan-frame">
          <span className="corner top-left" />
          <span className="corner top-right" />
          <span className="corner bottom-left" />
          <span className="corner bottom-right" />

          {status === "live" && (
            <span className="camera-message">
              KEEP WATCH IN FRAME
            </span>
          )}
        </div>

      </div>

      <div className="camera-status">
        <span
          className={`status-dot ${status === "live" ? "status-live" : ""}`}
        />
        {statusText[status]}
      </div>

      {error && (
        <p className="camera-error" role="alert">
          {error}
        </p>
      )}

      <div className="camera-actions">
        {status === "live" ? (
          <button
            onClick={stopCamera}
            className="scan-button stop-button"
          >
            Stop camera
          </button>
        ) : (
          <button
            onClick={startCamera}
            disabled={status === "requesting"}
            className="scan-button"
          >
            {status === "requesting"
              ? "Starting camera..."
              : "Start camera"}
          </button>
        )}
      </div>

    </div>
  );
}
