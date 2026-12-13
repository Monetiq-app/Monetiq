
'use client';

import { Camera, RotateCcw, X, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/primitives';

type ReceiptCameraProps = {
  onCapture: (file: File) => void;
  disabled?: boolean;
};

export function ReceiptCamera({
  onCapture,
  disabled = false,
}: ReceiptCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const requestRef = useRef(0);

  const [active, setActive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);

  function stopCamera() {
    requestRef.current += 1;

    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setActive(false);
    setLoading(false);
    setReady(false);
  }

  useEffect(() => {
    const pause = () => {
      if (document.hidden) stopCamera();
    };
    document.addEventListener('visibilitychange', pause);
    return () => {
      document.removeEventListener('visibilitychange', pause);
      requestRef.current += 1;
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, []);

  useEffect(() => {
    if (!photo) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(photo);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [photo]);

  useEffect(() => {
    if (active && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [active]);

  useEffect(() => {
    if (disabled) {
      requestRef.current += 1;
      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
      streamRef.current = null;
      setActive(false);
      setLoading(false);
      setReady(false);
      setPhoto(null);
    }
  }, [disabled]);

  async function startCamera() {
    if (disabled || loading || active) return;

    setError(null);
    setPhoto(null);
    setReady(false);

    if (!navigator.mediaDevices?.getUserMedia) {
      setError(
        'Camera access is unavailable. Use HTTPS or upload a receipt instead.',
      );
      return;
    }

    const requestId = ++requestRef.current;

    try {
      setLoading(true);

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      if (requestId !== requestRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;
      setActive(true);
    } catch (err) {
      if (requestId !== requestRef.current) return;

      const name = err instanceof Error ? err.name : '';

      if (name === 'NotAllowedError') {
        setError(
          'Camera permission was denied. Allow camera access in your browser settings or upload a receipt.',
        );
      } else if (name === 'NotFoundError') {
        setError('No camera was found on this device.');
      } else if (name === 'NotReadableError') {
        setError('The camera may be in use by another application.');
      } else {
        setError('Unable to open the camera. Please try again.');
      }
    } finally {
      if (requestId === requestRef.current) {
        setLoading(false);
      }
    }
  }

  function capturePhoto() {
    const video = videoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      return;
    }

    const requestId = requestRef.current;
    const canvas = document.createElement('canvas');

    const maxDimension = 2000;

    const scale = Math.min(
      1,
      maxDimension / Math.max(
        video.videoWidth,
        video.videoHeight,
      ),
    );

    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);

    const context = canvas.getContext('2d');

    if (!context) {
      setError('Unable to capture the receipt.');
      return;
    }

    context.drawImage(
      video,
      0,
      0,
      canvas.width,
      canvas.height,
    );

    canvas.toBlob(
      (blob) => {
        if (requestId !== requestRef.current) return;

        if (!blob) {
          setError('Unable to capture the photo. Try again.');
          return;
        }

        const file = new File(
          [blob],
          `receipt-${Date.now()}.jpg`,
          { type: 'image/jpeg' },
        );

        if (file.size > 10 * 1024 * 1024) {
          setError('Captured image exceeds the 10 MB limit.');
          return;
        }

        setPhoto(file);
        stopCamera();
      },
      'image/jpeg',
      0.9,
    );
  }

  function closeCamera() {
    stopCamera();
    setPhoto(null);
    setError(null);
  }

  function confirmPhoto() {
    if (!photo || disabled) return;

    const file = photo;
    closeCamera();
    onCapture(file);
  }

  return (
    <div className="space-y-4">
      {!active && !photo && (
        <Button
          type="button"
          icon={Camera}
          className="w-full"
          disabled={disabled || loading}
          onClick={startCamera}
        >
          {loading ? 'Opening camera…' : 'Open camera'}
        </Button>
      )}

      {loading && (
        <Button
          type="button"
          variant="outline"
          onClick={closeCamera}
        >
          Cancel
        </Button>
      )}

      {active && (
        <div className="overflow-hidden rounded-2xl bg-black">
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              onCanPlay={() => setReady(true)}
              className="aspect-[3/4] max-h-[55vh] w-full object-contain sm:aspect-video"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[10%] rounded-xl border-2 border-dashed border-white/80 sm:inset-x-[30%]"
            />

            <button
              type="button"
              aria-label="Close camera"
              onClick={closeCamera}
              className="absolute right-3 top-3 rounded-full bg-black/60 p-3 text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="space-y-4 p-4 text-center">
            <p className="text-sm text-white/80">
              Keep the entire receipt visible and well lit.
            </p>

            <button
              type="button"
              aria-label="Capture receipt"
              disabled={!ready || disabled}
              onClick={capturePhoto}
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-white/20 text-white disabled:opacity-40"
            >
              <Camera className="h-7 w-7" />
            </button>
          </div>
        </div>
      )}

      {photo && preview && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl bg-black">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={preview}
              alt="Captured receipt preview"
              className="max-h-[500px] w-full object-contain"
            />
          </div>

          <p className="text-center text-sm text-muted">
            Make sure the receipt text is clear and readable.
          </p>

          <div className="grid gap-3 min-[400px]:grid-cols-2">
            <Button
              type="button"
              variant="outline"
              icon={RotateCcw}
              disabled={disabled}
              onClick={startCamera}
            >
              Retake
            </Button>

            <Button
              type="button"
              icon={Check}
              disabled={disabled}
              onClick={confirmPhoto}
            >
              Use photo
            </Button>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            onClick={closeCamera}
          >
            Cancel
          </Button>
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-error/20 bg-error-tint p-3 text-sm text-error-text"
        >
          {error}
        </p>
      )}
    </div>
  );
}
