"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type CameraStatus = "idle" | "requesting" | "live" | "error";

export default function CameraScanner() {
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analysisInProgressRef = useRef(false);
  const latestFrameRef = useRef<string | null>(null);

  const [capturedFrame, setCapturedFrame] = useState<string | null>(null);
  const [frameStatus, setFrameStatus] = useState("");

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const [status, setStatus] = useState<CameraStatus>("idle");
  const [error, setError] = useState("");

  // Stop the active camera stream.
  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setStatus("idle");
    setCapturedFrame(null);
    setFrameStatus("");
  }, []);

  // Start the camera and select the most suitable device.
  const startCamera = useCallback(async () => {
    setError("");
    setStatus("requesting");
    setAnalysisError("");
    setCapturedFrame(null);
    setFrameStatus("");

    let initialStream: MediaStream | null = null;

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error("Camera access is not supported. Use HTTPS.");
      }

      const isWindows = navigator.platform
        .toLowerCase()
        .includes("win");

      let stream: MediaStream;

      if (isWindows) {
        // Request camera access to make device labels available.
        initialStream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });

        const devices = await navigator.mediaDevices.enumerateDevices();

        const cameras = devices.filter(
          (device) => device.kind === "videoinput"
        );

        const preferredCamera = cameras.find((device) =>
          /integrated|built-in|webcam|wide vision/i.test(device.label)
        );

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
        // Prefer the rear camera on mobile devices.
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
  }, []);

  // Capture the current video frame.
const captureFrame = useCallback((): string | null => {
  const video = videoRef.current;
  const canvas = canvasRef.current;

  if (!video || !canvas || video.readyState < 2) {
    setFrameStatus("Video frame is not ready.");
    return null;
  }

  const width = video.videoWidth;
  const height = video.videoHeight;

  if (!width || !height) {
    setFrameStatus("Invalid video dimensions.");
    return null;
  }

  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    setFrameStatus("Could not initialize canvas.");
    return null;
  }

  context.drawImage(video, 0, 0, width, height);

  const imageData = canvas.toDataURL("image/jpeg", 0.85);

  latestFrameRef.current = imageData;
  setCapturedFrame(imageData);
  setFrameStatus(`Frame captured: ${width} × ${height}`);

  return imageData;
}, []);

  // Automatically capture a frame every two seconds.
  useEffect(() => {
    if (status !== "live") {
      return;
    }

    console.log("Automatic frame capture started.");

    const intervalId = window.setInterval(() => {
      captureFrame();
    }, 2000);

    return () => {
      window.clearInterval(intervalId);
      console.log("Automatic frame capture stopped.");
    };
  }, [status, captureFrame]);

  // Send the latest camera frame to the Gemini API.
const analyzeWatch = useCallback(async () => {
  if (analysisInProgressRef.current) {
    return;
  }

  const latestFrame = captureFrame();

  if (!latestFrame) {
    setAnalysisError("No valid camera frame available.");
    return;
  }

  analysisInProgressRef.current = true;
  setIsAnalyzing(true);
  setAnalysisError("");

  try {
    const base64Image = latestFrame.split(",")[1];

    const response = await fetch("/api/analyze-watch", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        image: base64Image,
        mimeType: "image/jpeg",
      }),
    });

    const data = await response.json();

    console.log("Gemini response:", JSON.stringify(data, null, 2));

    if (!response.ok) {
      throw new Error(data.error || "Watch analysis failed.");
    }

    sessionStorage.setItem("watchAnalysis", JSON.stringify(data));

    router.push("/results");
  } catch (err) {
    console.error("Watch analysis error:", err);

    setAnalysisError(
      err instanceof Error
        ? err.message
        : "An unexpected error occurred."
    );
  } finally {
    analysisInProgressRef.current = false;
    setIsAnalyzing(false);
  }
}, [captureFrame, router]);

  // Stop the camera when the component unmounts.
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

      <canvas
        ref={canvasRef}
        style={{ display: "none" }}
      />

      {status === "live" && (
        <p className="camera-status">
          Automatic frame capture active (every 2 seconds)
        </p>
      )}

      {frameStatus && (
        <p className="camera-status">{frameStatus}</p>
      )}

      {capturedFrame && (
        <div style={{ marginTop: "16px" }}>
          <p>Captured frame:</p>
          <img
            src={capturedFrame}
            alt="Captured watch frame"
            style={{
              width: "100%",
              maxWidth: "400px",
              borderRadius: "12px",
            }}
          />
        </div>
      )}

      {status === "live" && capturedFrame && (
        <button
          onClick={analyzeWatch}
          className="scan-button"
          disabled={isAnalyzing}
        >
          {isAnalyzing ? "Analyzing watch..." : "Start AI analysis"}
        </button>
      )}

      {analysisError && (
        <p className="camera-status">
          {analysisError}
        </p>
      )}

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
            {status === "requesting" ? "Starting camera..." : "Start camera"}
          </button>
        )}
      </div>
    </div>
  );
}