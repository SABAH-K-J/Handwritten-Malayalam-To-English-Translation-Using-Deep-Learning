import { useEffect, useRef, useState } from "react";
import { Camera, CameraOff, RefreshCw, SwitchCamera, Upload } from "lucide-react";
import { ScanDialog } from "./ScanDialog";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
  onUpload: () => void;
}

export function CameraCapture({ onCapture, onClose, onUpload }: CameraCaptureProps) {
  const video = useRef<HTMLVideoElement>(null);
  const [front, setFront] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [multiple, setMultiple] = useState(false);

  useEffect(() => {
    let disposed = false;
    let stream: MediaStream;
    const player = video.current;
    const stop = () => stream?.getTracks().forEach(track => track.stop());
    setReady(false);
    setError("");
    async function start() {
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: front ? "user" : "environment", width: { ideal: 1920 }, height: { ideal: 1080 } }
        });
        if (disposed) return stop();
        player.srcObject = stream;
        stream.getVideoTracks()[0].onended = () => {
          if (!disposed) setError("The camera disconnected. Reconnect it and try again.");
        };
        await player.play();
        if (disposed) return;
        setReady(true);
        const devices = await navigator.mediaDevices.enumerateDevices().catch(() => []);
        if (!disposed) setMultiple(devices.filter(d => d.kind === "videoinput").length > 1);
      } catch (reason) {
        stop();
        if (disposed) return;
        setError(reason instanceof DOMException && reason.name === "NotAllowedError"
          ? "Allow camera access in your browser settings, then try again."
          : "Check that a camera is connected and available, or upload a photo instead.");
      }
    }
    start();
    return () => {
      disposed = true;
      stop();
      player.srcObject = null;
    };
  }, [front, attempt]);

  function capture() {
    const player = video.current;
    if (!player?.videoWidth || saving) return;
    setSaving(true);
    const canvas = document.createElement("canvas");
    canvas.width = player.videoWidth;
    canvas.height = player.videoHeight;
    const fail = () => {
      setSaving(false);
      setError("Couldn’t save the photo. Try again or upload an image.");
      (player.srcObject as MediaStream)?.getTracks().forEach(track => track.stop());
    };
    try {
      const context = canvas.getContext("2d");
      if (!context) return fail();
      context.drawImage(player, 0, 0);
      canvas.toBlob(blob => {
        if (!video.current) return;
        if (!blob) return fail();
        onCapture(new File([blob], "Photo.jpg", { type: "image/jpeg" }));
      }, "image/jpeg", .94);
    } catch { fail(); }
  }

  return (
    <ScanDialog title="Photograph your page" onClose={onClose}>
      <div className="camera-stage">
        <video aria-label="Live camera preview" playsInline muted ref={video} hidden={!!error} />
        {error ? (
          <div role="alert" className="capture-error">
            <CameraOff size={36} />
            <h3>Camera unavailable</h3>
            <p>{error}</p>
            <button onClick={() => setAttempt(n => n + 1)}><RefreshCw />Try again</button>
          </div>
        ) : (
          <p role="status">{ready ? "Keep all four corners in view" : "Waiting for camera access…"}</p>
        )}
      </div>
      <footer className="camera-controls">
        <button onClick={onUpload} disabled={saving}><Upload />Upload</button>
        {!error && <>
          <button aria-label="Take photo" className="shutter" disabled={!ready || saving} onClick={capture}><Camera /></button>
          {multiple ? <button disabled={!ready || saving} onClick={() => setFront(!front)}><SwitchCamera />Flip</button> : <span />}
        </>}
      </footer>
    </ScanDialog>
  );
}
