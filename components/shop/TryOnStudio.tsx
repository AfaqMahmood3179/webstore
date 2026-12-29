'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Download,
  ExternalLink,
  FlipHorizontal2,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import { formatPrice } from '@/lib/config';
import type { ProductWithRelations } from '@/lib/supabase/types';
import type { SavedTryonPhotoView } from '@/app/(shop)/try-on/actions';
import {
  getColorSwatchHex,
  getGarmentCalibration,
  getTryOnOverlayUrl,
  isTryOnAllowedProduct,
} from '@/lib/tryon-calibration';

type TryOnMode = 'camera' | 'photo';

interface NormalizedPoint {
  x: number; // 0..1
  y: number; // 0..1
}

interface MediaPipeLandmark {
  x: number;
  y: number;
  z?: number;
  visibility?: number;
}

interface PoseLandmarkerLike {
  detectForVideo: (
    video: HTMLVideoElement,
    timestampMs: number
  ) => { landmarks?: MediaPipeLandmark[][] };
  close?: () => void;
}

const MEDIAPIPE_BUNDLE_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const MEDIAPIPE_WASM_DIR =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MEDIAPIPE_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function TryOnStudio({
  products,
  initialSlug,
}: {
  products: ProductWithRelations[];
  initialSlug?: string;
  initialSavedPhotos?: SavedTryonPhotoView[];
  canSaveToAccount?: boolean;
}) {
  // Only jackets, caps, shirts, and hoodies are allowed in Try-On
  const orderedProducts = useMemo(() => {
    return products
      .filter(isTryOnAllowedProduct)
      .sort((a, b) => {
        const aJkt = a.category?.slug === 'leather-jackets' ? 0 : 1;
        const bJkt = b.category?.slug === 'leather-jackets' ? 0 : 1;
        return aJkt - bJkt;
      });
  }, [products]);

  const initialIndex = useMemo(() => {
    if (!initialSlug) return 0;
    const idx = orderedProducts.findIndex((p) => p.slug === initialSlug);
    return idx >= 0 ? idx : 0;
  }, [orderedProducts, initialSlug]);

  const [selectedIndex, setSelectedIndex] = useState(initialIndex);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [mode, setMode] = useState<TryOnMode>('camera');
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [mirror, setMirror] = useState(true);
  const [lightingMatch, setLightingMatch] = useState(true);
  const [scaleAdjust, setScaleAdjust] = useState(1);
  const [yAdjust, setYAdjust] = useState(0);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>(
    'Tap Enable Camera to start the live lens, or upload a photo.'
  );
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraBusy, setCameraBusy] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [poseReady, setPoseReady] = useState(false);
  const [validatedSrcMap, setValidatedSrcMap] = useState<Record<string, string>>({});
  const [draggingPin, setDraggingPin] = useState<'left' | 'right' | null>(null);
  const [snapFlash, setSnapFlash] = useState(false);

  // Manual shoulder pins (used in photo mode & fallback)
  const [leftPin, setLeftPin] = useState<NormalizedPoint>({ x: 0.34, y: 0.32 });
  const [rightPin, setRightPin] = useState<NormalizedPoint>({ x: 0.66, y: 0.32 });

  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const poseRef = useRef<PoseLandmarkerLike | null>(null);
  const garmentImgRef = useRef<HTMLImageElement | null>(null);
  const userImgRef = useRef<HTMLImageElement | null>(null);
  const smoothedPoseRef = useRef<{
    lx: number;
    ly: number;
    rx: number;
    ry: number;
    hasPose: boolean;
  }>({ lx: 0.34, ly: 0.32, rx: 0.66, ry: 0.32, hasPose: false });
  const rafRef = useRef<number | null>(null);

  const selectedProduct = orderedProducts[selectedIndex] ?? orderedProducts[0];
  const calibration = useMemo(
    () =>
      getGarmentCalibration(
        selectedProduct?.slug ?? '',
        selectedProduct?.category?.slug
      ),
    [selectedProduct]
  );

  const colorOptions = useMemo(() => {
    const vars = selectedProduct?.variants ?? [];
    return Array.from(new Set(vars.map((v) => v.color).filter(Boolean) as string[]));
  }, [selectedProduct]);

  useEffect(() => {
    setSelectedColor(colorOptions[0] ?? null);
  }, [selectedIndex, colorOptions]);

  const rawOverlayUrl = useMemo(() => {
    const primary = selectedProduct?.images?.[0]?.url || '';
    if (!primary) return '';
    return getTryOnOverlayUrl(primary, selectedProduct?.slug ?? '');
  }, [selectedProduct]);

  // Pre-validate overlay URLs with naturalWidth > 0
  useEffect(() => {
    let cancelled = false;
    orderedProducts.forEach((p) => {
      const candidate = getTryOnOverlayUrl(
        p.images?.[0]?.url || '/images/products/moto-jacket.jpg',
        p.slug
      );
      if (validatedSrcMap[p.id]) return;
      const img = new window.Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        if (!cancelled) {
          setValidatedSrcMap((prev) => ({
            ...prev,
            [p.id]: img.naturalWidth > 0 ? candidate : '/images/tryon/jacket.svg',
          }));
        }
      };
      img.onerror = () => {
        if (!cancelled) {
          setValidatedSrcMap((prev) => ({
            ...prev,
            [p.id]: '/images/tryon/jacket.svg',
          }));
        }
      };
      img.src = candidate;
    });
    return () => {
      cancelled = true;
    };
  }, [orderedProducts, validatedSrcMap]);

  const activeOverlaySrc =
    (selectedProduct && validatedSrcMap[selectedProduct.id]) || rawOverlayUrl;

  // Load current garment image into ref
  useEffect(() => {
    if (!activeOverlaySrc) {
      garmentImgRef.current = null;
      return;
    }
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (img.naturalWidth > 0) {
        garmentImgRef.current = img;
      }
    };
    img.onerror = () => {
      const fallback = new window.Image();
      fallback.onload = () => {
        garmentImgRef.current = fallback;
      };
      fallback.src = '/images/tryon/jacket.svg';
    };
    img.src = activeOverlaySrc;
  }, [activeOverlaySrc]);

  // Load uploaded user photo into ref
  useEffect(() => {
    if (!photoUrl) {
      userImgRef.current = null;
      return;
    }
    const img = new window.Image();
    img.onload = () => {
      if (img.naturalWidth > 0) {
        userImgRef.current = img;
      }
    };
    img.src = photoUrl;
  }, [photoUrl]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  // Load MediaPipe Pose Landmarker dynamically in browser (free, zero API key)
  const loadPoseTracker = useCallback(async () => {
    if (poseRef.current) {
      setPoseReady(true);
      return;
    }
    try {
      const vision = (await import(
        /* webpackIgnore: true */ MEDIAPIPE_BUNDLE_URL
      )) as {
        FilesetResolver: {
          forVisionTasks: (wasmDir: string) => Promise<unknown>;
        };
        PoseLandmarker: {
          createFromOptions: (
            fileset: unknown,
            options: Record<string, unknown>
          ) => Promise<PoseLandmarkerLike>;
        };
      };

      const fileset = await vision.FilesetResolver.forVisionTasks(
        MEDIAPIPE_WASM_DIR
      );
      const landmarker = await vision.PoseLandmarker.createFromOptions(fileset, {
        baseOptions: {
          modelAssetPath: MEDIAPIPE_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numPoses: 1,
      });
      poseRef.current = landmarker;
      setPoseReady(true);
    } catch {
      setPoseReady(false);
    }
  }, []);

  // Explicit user-gesture camera launcher (required by iOS Safari & Android in-app browsers)
  const startCamera = useCallback(
    async (targetFacing: 'user' | 'environment') => {
      stopCamera();
      setCameraError(null);
      setCameraBusy(true);

      if (typeof window !== 'undefined' && !window.isSecureContext) {
        setCameraBusy(false);
        setCameraError('HTTPS is required for mobile camera access.');
        setStatusMessage(
          'Open this site over HTTPS for live camera access, or use Photo Mode.'
        );
        return;
      }

      if (
        typeof navigator === 'undefined' ||
        !navigator.mediaDevices ||
        !navigator.mediaDevices.getUserMedia
      ) {
        setCameraBusy(false);
        setCameraError('Camera API unavailable in this browser.');
        setStatusMessage(
          'Camera is not supported here. If opened inside WhatsApp/Instagram, open in Safari or Chrome — or use Photo Mode.'
        );
        return;
      }

      try {
        setStatusMessage('Requesting camera permission...');
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: targetFacing } },
            audio: false,
          });
        } catch (constraintErr) {
          const name = (constraintErr as { name?: string })?.name;
          if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
            throw constraintErr;
          }
          // Fallback to unconstrained video for older phones / unusual cameras
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          videoRef.current.setAttribute('webkit-playsinline', 'true');
          await videoRef.current.play().catch(() => {});
        }
        setCameraActive(true);
        setMode('camera');
        setStatusMessage(
          'Live lens active — stand so both shoulders are visible, or drag pins in Photo Mode.'
        );
        void loadPoseTracker();
      } catch (err) {
        const name = (err as { name?: string })?.name ?? '';
        const isInApp =
          typeof navigator !== 'undefined' &&
          /FBAN|FBAV|Instagram|WhatsApp|Line|MicroMessenger/i.test(
            navigator.userAgent
          );

        let message =
          'Camera permission denied. Allow camera access in your browser settings, then tap Retry Camera.';
        if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
          message = 'No camera was found on this device. Use Photo Mode instead.';
        } else if (name === 'NotReadableError' || name === 'TrackStartError') {
          message =
            'Camera is currently in use by another app. Close it and tap Retry Camera.';
        } else if (isInApp) {
          message =
            'In-app browsers often block camera access. Open this page in Safari or Chrome, or upload a photo.';
        }

        setCameraActive(false);
        setCameraError(message);
        setStatusMessage(message);
      } finally {
        setCameraBusy(false);
      }
    },
    [loadPoseTracker, stopCamera]
  );

  // Stop camera tracks when leaving camera mode or unmounting
  useEffect(() => {
    if (mode !== 'camera') {
      stopCamera();
    }
  }, [mode, stopCamera]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  // Dispose pose landmarker on unmount
  useEffect(() => {
    return () => {
      poseRef.current?.close?.();
      poseRef.current = null;
    };
  }, []);

  // Main render loop (throttled with requestAnimationFrame & paused when tab hidden)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const renderFrame = (timestamp: number) => {
      if (document.hidden) {
        rafRef.current = requestAnimationFrame(renderFrame);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const cw = Math.max(320, Math.round(rect.width));
      const ch = Math.max(400, Math.round(rect.height));

      if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) {
        canvas.width = cw * dpr;
        canvas.height = ch * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, cw, ch);

      // 1. Background layer (Live Camera, Uploaded Photo, or Clean Studio Silhouette)
      const video = videoRef.current;
      if (mode === 'camera' && cameraActive && video && video.readyState >= 2) {
        const vw = video.videoWidth || 1280;
        const vh = video.videoHeight || 720;
        const scale = Math.max(cw / vw, ch / vh);
        const dw = vw * scale;
        const dh = vh * scale;
        const dx = (cw - dw) / 2;
        const dy = (ch - dh) / 2;

        ctx.save();
        if (mirror && facingMode === 'user') {
          ctx.translate(cw, 0);
          ctx.scale(-1, 1);
        }
        ctx.drawImage(video, dx, dy, dw, dh);
        ctx.restore();

        // Run MediaPipe shoulder tracking (landmarks 11 & 12)
        if (poseRef.current) {
          try {
            const result = poseRef.current.detectForVideo(video, timestamp);
            const lm = result.landmarks?.[0];
            if (lm && lm[11] && lm[12]) {
              const rawLx = lm[11].x;
              const rawLy = lm[11].y;
              const rawRx = lm[12].x;
              const rawRy = lm[12].y;
              const lx = mirror && facingMode === 'user' ? 1 - rawLx : rawLx;
              const rx = mirror && facingMode === 'user' ? 1 - rawRx : rawRx;
              const s = smoothedPoseRef.current;
              const alpha = s.hasPose ? 0.3 : 1;
              s.lx = s.lx + (lx - s.lx) * alpha;
              s.ly = s.ly + (rawLy - s.ly) * alpha;
              s.rx = s.rx + (rx - s.rx) * alpha;
              s.ry = s.ry + (rawRy - s.ry) * alpha;
              s.hasPose = true;
            }
          } catch {
            // Keep last smooth position
          }
        }
      } else if (userImgRef.current && userImgRef.current.naturalWidth > 0) {
        const img = userImgRef.current;
        const scale = Math.min(cw / img.naturalWidth, ch / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        ctx.fillStyle = '#0B0B0D';
        ctx.fillRect(0, 0, cw, ch);
        ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
      } else {
        // Clean studio fallback backdrop + subtle mannequin shoulder guide
        const grad = ctx.createRadialGradient(
          cw * 0.5,
          ch * 0.35,
          20,
          cw * 0.5,
          ch * 0.5,
          Math.max(cw, ch) * 0.7
        );
        grad.addColorStop(0, '#1D1D22');
        grad.addColorStop(1, '#0B0B0D');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, cw, ch);

        // Minimal editorial mannequin outline
        ctx.save();
        ctx.strokeStyle = 'rgba(204, 158, 74, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(cw * 0.5, ch * 0.19, cw * 0.085, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(cw * 0.28, ch * 0.34);
        ctx.quadraticCurveTo(cw * 0.5, ch * 0.28, cw * 0.72, ch * 0.34);
        ctx.lineTo(cw * 0.68, ch * 0.85);
        ctx.lineTo(cw * 0.32, ch * 0.85);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // 2. Compute shoulder anchor geometry
      const useTracked =
        mode === 'camera' && cameraActive && smoothedPoseRef.current.hasPose;
      const pL = useTracked
        ? { x: smoothedPoseRef.current.lx * cw, y: smoothedPoseRef.current.ly * ch }
        : { x: leftPin.x * cw, y: leftPin.y * ch };
      const pR = useTracked
        ? { x: smoothedPoseRef.current.rx * cw, y: smoothedPoseRef.current.ry * ch }
        : { x: rightPin.x * cw, y: rightPin.y * ch };

      const leftPt = pL.x <= pR.x ? pL : pR;
      const rightPt = pL.x <= pR.x ? pR : pL;

      const midX = (leftPt.x + rightPt.x) / 2;
      const midY = (leftPt.y + rightPt.y) / 2;
      const shoulderWidth = Math.max(
        60,
        Math.hypot(rightPt.x - leftPt.x, rightPt.y - leftPt.y)
      );
      const tiltAngle = clamp(
        Math.atan2(rightPt.y - leftPt.y, rightPt.x - leftPt.x),
        -0.55,
        0.55
      );

      // 3. Draw calibrated garment overlay
      const garment = garmentImgRef.current;
      if (garment && garment.naturalWidth > 0) {
        const aspect = garment.naturalHeight / garment.naturalWidth;
        const drawW = shoulderWidth * calibration.scaleMultiplier * scaleAdjust;
        const drawH = drawW * aspect;

        ctx.save();
        ctx.translate(midX, midY + yAdjust * ch * 0.2);
        ctx.rotate(tiltAngle);

        if (lightingMatch) {
          ctx.filter = 'brightness(0.95) contrast(1.06) saturate(0.96)';
        }

        // Subtle shadow for grounded realism
        ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
        ctx.shadowBlur = 22;
        ctx.shadowOffsetY = 12;

        // Soft rounded frame for studio JPG jackets
        const isStudioJpg = activeOverlaySrc.endsWith('.jpg');
        const drawX = -drawW / 2;
        const drawY =
          -drawH * calibration.shoulderAnchorRatio +
          drawH * calibration.yOffsetRatio;

        if (isStudioJpg) {
          ctx.globalAlpha = mode === 'camera' && cameraActive ? 0.88 : 0.96;
          const r = 18;
          ctx.beginPath();
          ctx.moveTo(drawX + r, drawY);
          ctx.lineTo(drawX + drawW - r, drawY);
          ctx.quadraticCurveTo(drawX + drawW, drawY, drawX + drawW, drawY + r);
          ctx.lineTo(drawX + drawW, drawY + drawH - r);
          ctx.quadraticCurveTo(drawX + drawW, drawY + drawH, drawX + drawW - r, drawY + drawH);
          ctx.lineTo(drawX + r, drawY + drawH);
          ctx.quadraticCurveTo(drawX, drawY + drawH, drawX, drawY + drawH - r);
          ctx.lineTo(drawX, drawY + r);
          ctx.quadraticCurveTo(drawX, drawY, drawX + r, drawY);
          ctx.closePath();
          ctx.clip();
        }

        ctx.drawImage(garment, drawX, drawY, drawW, drawH);

        // Subtle color swatch tint preview when user clicks a swatch
        if (selectedColor && !selectedColor.toLowerCase().includes('black')) {
          ctx.globalCompositeOperation = 'source-atop';
          ctx.fillStyle = getColorSwatchHex(selectedColor);
          ctx.globalAlpha = 0.18;
          ctx.fillRect(drawX, drawY, drawW, drawH);
        }

        ctx.restore();
      }

      // 4. Draw subtle shoulder guide markers in photo/manual mode
      if (!useTracked) {
        for (const pt of [leftPt, rightPt]) {
          ctx.save();
          ctx.fillStyle = 'rgba(204, 158, 74, 0.95)';
          ctx.strokeStyle = '#0B0B0D';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }

      ctx.restore();
      rafRef.current = requestAnimationFrame(renderFrame);
    };

    rafRef.current = requestAnimationFrame(renderFrame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [
    mode,
    cameraActive,
    mirror,
    facingMode,
    lightingMatch,
    leftPin,
    rightPin,
    calibration,
    scaleAdjust,
    yAdjust,
    selectedColor,
    activeOverlaySrc,
  ]);

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingPin || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = clamp((e.clientX - rect.left) / rect.width, 0.08, 0.92);
    const ny = clamp((e.clientY - rect.top) / rect.height, 0.12, 0.85);
    if (draggingPin === 'left') setLeftPin({ x: nx, y: ny });
    else setRightPin({ x: nx, y: ny });
  }

  function handleStagePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (mode === 'camera' && cameraActive && smoothedPoseRef.current.hasPose) return;
    if (!stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const dL = Math.hypot(nx - leftPin.x, ny - leftPin.y);
    const dR = Math.hypot(nx - rightPin.x, ny - rightPin.y);
    if (dL < 0.12 || dR < 0.12) {
      setDraggingPin(dL <= dR ? 'left' : 'right');
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
  }

  function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPhotoUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return url;
    });
    setMode('photo');
    setStatusMessage('Photo loaded — drag the gold shoulder pins to align the jacket.');
  }

  function handleSnapPhoto() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSnapFlash(true);
    setTimeout(() => setSnapFlash(false), 180);

    const out = document.createElement('canvas');
    out.width = canvas.width;
    out.height = canvas.height;
    const ctx = out.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(canvas, 0, 0);

    // Subtle Hide & Wear watermark
    const pad = Math.round(out.width * 0.03);
    ctx.font = `600 ${Math.round(out.width * 0.025)}px Georgia, serif`;
    ctx.fillStyle = 'rgba(247, 235, 224, 0.85)';
    ctx.fillText('Hide & Wear', pad, out.height - pad);

    const link = document.createElement('a');
    link.download = `hide-and-wear-${selectedProduct?.slug || 'try-on'}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  }

  function handleReset() {
    setLeftPin({ x: 0.34, y: 0.32 });
    setRightPin({ x: 0.66, y: 0.32 });
    setScaleAdjust(1);
    setYAdjust(0);
    setMirror(true);
    setLightingMatch(true);
  }

  return (
    <div className="space-y-4">
      {/* Visually hidden (NOT display:none) so iOS Safari decodes video frames reliably */}
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="pointer-events-none fixed left-0 top-0 h-px w-px opacity-0"
      />

      {/* Top Mode & Lens Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="inline-flex rounded-full border border-[#CC9E4A]/25 bg-[#121215] p-1">
          <button
            type="button"
            onClick={() => {
              setMode('camera');
              void startCamera(facingMode);
            }}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              mode === 'camera'
                ? 'bg-[#CC9E4A] text-[#0B0B0D]'
                : 'text-[#D6CFC5] hover:text-[#F7EBE0]'
            }`}
          >
            <Camera className="h-3.5 w-3.5" />
            Live Lens
          </button>
          <button
            type="button"
            onClick={() => setMode('photo')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              mode === 'photo'
                ? 'bg-[#CC9E4A] text-[#0B0B0D]'
                : 'text-[#D6CFC5] hover:text-[#F7EBE0]'
            }`}
          >
            <Upload className="h-3.5 w-3.5" />
            Photo Mode
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMirror((m) => !m)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              mirror
                ? 'border-[#CC9E4A]/50 bg-[#18181C] text-[#E0B866]'
                : 'border-white/15 bg-[#121215] text-[#D6CFC5]'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            Mirror
          </button>
          <button
            type="button"
            onClick={() => setLightingMatch((l) => !l)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
              lightingMatch
                ? 'border-[#CC9E4A]/50 bg-[#18181C] text-[#E0B866]'
                : 'border-white/15 bg-[#121215] text-[#D6CFC5]'
            }`}
          >
            <Sun className="h-3.5 w-3.5" />
            Light Match
          </button>
          {mode === 'camera' && (
            <button
              type="button"
              onClick={() => {
                const next = facingMode === 'user' ? 'environment' : 'user';
                setFacingMode(next);
                if (cameraActive) {
                  void startCamera(next);
                }
              }}
              aria-label="Flip camera"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3 py-1.5 text-xs font-medium text-[#F7EBE0] hover:border-[#CC9E4A]/40"
            >
              <RefreshCw className="h-3.5 w-3.5 text-[#E0B866]" />
              Flip
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#121215] px-3 py-1.5 text-xs font-medium text-[#D6CFC5] hover:border-[#CC9E4A]/40 hover:text-[#F7EBE0]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Main Viewport Stage */}
      <div
        ref={stageRef}
        onPointerDown={handleStagePointerDown}
        onPointerMove={handleStagePointerMove}
        onPointerUp={() => setDraggingPin(null)}
        onPointerCancel={() => setDraggingPin(null)}
        className={`relative mx-auto h-[460px] w-full overflow-hidden rounded-3xl border border-[#CC9E4A]/25 bg-[#0B0B0D] sm:h-[540px] ${
          snapFlash ? 'ring-4 ring-[#F7EBE0]' : ''
        }`}
      >
        <canvas
          ref={canvasRef}
          className="h-full w-full touch-none select-none"
        />

        {/* Dedicated non-overlapping Enable/Retry Camera Bar on Stage */}
        {mode === 'camera' && !cameraActive && (
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              disabled={cameraBusy}
              onClick={() => void startCamera(facingMode)}
              className="inline-flex items-center gap-2 rounded-full bg-[#CC9E4A] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] shadow-lg transition hover:bg-[#DFB66A] disabled:opacity-60"
            >
              <Camera className="h-4 w-4" />
              {cameraBusy
                ? 'Starting...'
                : cameraError
                  ? 'Retry Camera'
                  : 'Enable Camera'}
            </button>
            <button
              type="button"
              onClick={() => setMode('photo')}
              className="rounded-full border border-white/25 bg-[#0B0B0D]/90 px-4 py-2.5 text-xs font-semibold text-[#F7EBE0] backdrop-blur-md transition hover:border-[#CC9E4A]"
            >
              Use Photo Mode
            </button>
          </div>
        )}

        {/* Snap Photo Floating Action */}
        <div className="absolute right-4 top-4 flex items-center gap-2">
          <label className="cursor-pointer rounded-full border border-white/20 bg-[#0B0B0D]/85 px-3.5 py-2 text-xs font-semibold text-[#F7EBE0] backdrop-blur-md transition hover:border-[#CC9E4A]">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            Upload Photo
          </label>
          <button
            type="button"
            onClick={handleSnapPhoto}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#CC9E4A] px-4 py-2 text-xs font-bold text-[#0B0B0D] transition hover:bg-[#DFB66A]"
          >
            <Download className="h-3.5 w-3.5" />
            Snap Photo
          </button>
        </div>
      </div>

      {/* Dedicated Non-Overlapping Helper & Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#121215] px-4 py-3 text-xs text-[#D6CFC5]">
        <div className="flex items-center gap-2">
          {mode === 'camera' && cameraActive ? (
            <Sparkles className="h-4 w-4 shrink-0 text-[#E0B866]" />
          ) : (
            <CameraOff className="h-4 w-4 shrink-0 text-[#E0B866]" />
          )}
          <span>{statusMessage}</span>
        </div>
        <span className="shrink-0 font-medium text-[#E0B866]">
          {mode === 'camera' && cameraActive
            ? poseReady
              ? 'Shoulder Tracking Active (Local WASM)'
              : 'Camera Ready · Manual Fallback'
            : '100% Free Browser Canvas · Drag Gold Pins'}
        </span>
      </div>

      {/* Snapchat-Style Bottom Lens Carousel */}
      <div className="rounded-3xl border border-[#CC9E4A]/20 bg-[#121215] p-4 sm:p-5">
        {orderedProducts.length === 0 ? (
          <div className="py-6 text-center">
            <p className="font-serif text-lg font-semibold text-[#F7EBE0]">
              No try-on garments available yet
            </p>
            <p className="mt-1 text-xs text-[#D6CFC5]">
              Only jackets, caps, shirts, and hoodies appear in the Try-On lens once added to the store catalog.
            </p>
            <Link
              href="/shop"
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#CC9E4A] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
            >
              Browse Catalog
            </Link>
          </div>
        ) : (
        <>
        <div className="no-scrollbar flex items-center gap-4 overflow-x-auto pb-3">
          {orderedProducts.map((product, idx) => {
            const active = idx === selectedIndex;
            const thumbUrl =
              validatedSrcMap[product.id] ||
              getTryOnOverlayUrl(
                product.images?.[0]?.url || '/images/products/moto-jacket.jpg',
                product.slug
              );
            return (
              <button
                key={product.id}
                type="button"
                onClick={() => setSelectedIndex(idx)}
                aria-label={`Try on ${product.name}`}
                className="group flex shrink-0 flex-col items-center gap-1.5"
              >
                <span
                  className={`relative h-16 w-16 overflow-hidden rounded-full border-2 bg-[#18181C] transition sm:h-20 sm:w-20 ${
                    active
                      ? 'scale-105 border-[#CC9E4A] ring-2 ring-[#CC9E4A]/35'
                      : 'border-white/15 hover:border-[#CC9E4A]/50'
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={thumbUrl}
                    alt={product.name}
                    className="h-full w-full object-cover"
                  />
                </span>
                <span
                  className={`max-w-[78px] truncate text-[11px] font-medium ${
                    active ? 'text-[#E0B866]' : 'text-[#D6CFC5]'
                  }`}
                >
                  {product.name.split(' ')[0]} {product.name.split(' ')[1] ?? ''}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Jacket Info + Swatches + View Product Pill */}
        {selectedProduct && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-4">
            <div className="space-y-1">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E0B866]">
                {calibration.leatherGrade}
              </p>
              <h2 className="font-serif text-xl font-semibold text-[#F7EBE0]">
                {selectedProduct.name}
              </h2>
              {colorOptions.length > 0 && (
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[11px] text-[#D6CFC5]">Shade:</span>
                  {colorOptions.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      aria-label={`Preview ${color}`}
                      title={color}
                      className={`h-5 w-5 rounded-full border-2 transition ${
                        selectedColor === color
                          ? 'scale-110 border-[#CC9E4A]'
                          : 'border-white/25'
                      }`}
                      style={{ backgroundColor: getColorSwatchHex(color) }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Fine Fit Sliders */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#D6CFC5]">
              <label className="flex items-center gap-2">
                <span>Fit</span>
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.02}
                  value={scaleAdjust}
                  onChange={(e) => setScaleAdjust(Number(e.target.value))}
                  className="w-24 accent-[#CC9E4A]"
                />
              </label>
              <label className="flex items-center gap-2">
                <span>Height</span>
                <input
                  type="range"
                  min={-0.6}
                  max={0.6}
                  step={0.02}
                  value={yAdjust}
                  onChange={(e) => setYAdjust(Number(e.target.value))}
                  className="w-24 accent-[#CC9E4A]"
                />
              </label>
            </div>

            <div className="flex items-center gap-3">
              <span className="text-base font-bold text-[#F7EBE0]">
                {formatPrice(selectedProduct.base_price)}
              </span>
              <Link
                href={`/product/${selectedProduct.slug}`}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#CC9E4A] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] transition hover:bg-[#DFB66A]"
              >
                View Product
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
        </>
        )}
      </div>
    </div>
  );
}
