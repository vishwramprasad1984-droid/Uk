import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  Download,
  Image as ImageIcon,
  RefreshCw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { GalleryPhoto } from '../types';

interface CameraGalleryToolProps {
  photos: GalleryPhoto[];
  onAddPhoto: (photo: Omit<GalleryPhoto, 'id'>) => void;
  onDeletePhoto: (id: string) => void;
  onClearGallery: () => void;
}

const FILTERS: Array<{ id: string; label: string; css: string }> = [
  { id: 'normal', label: 'Normal', css: 'none' },
  { id: 'bw', label: 'B&W', css: 'grayscale(100%) contrast(1.1)' },
  { id: 'warm', label: 'Warm', css: 'sepia(35%) saturate(1.25)' },
  { id: 'cool', label: 'Cool', css: 'hue-rotate(15deg) saturate(1.15) brightness(1.04)' },
  { id: 'vivid', label: 'Vivid', css: 'contrast(1.18) saturate(1.45)' },
];

export const CameraGalleryTool: React.FC<CameraGalleryToolProps> = ({
  photos,
  onAddPhoto,
  onDeletePhoto,
  onClearGallery,
}) => {
  const [activeView, setActiveView] = useState<'camera' | 'gallery'>('camera');
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [selectedFilter, setSelectedFilter] = useState('normal');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [flashEffect, setFlashEffect] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<GalleryPhoto | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startCamera = async (mode: 'user' | 'environment' = facingMode) => {
    setCameraError(null);
    stopCamera();
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Live camera is unavailable in this browser. Use Upload Photo below instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      });
    } catch {
      setCameraError('Camera permission was blocked or no camera was detected. You can still upload photos from your device.');
    }
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const currentFilterObj = FILTERS.find((f) => f.id === selectedFilter) ?? FILTERS[0];

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !cameraActive) return;

    const width = video.videoWidth || 640;
    const height = video.videoHeight || 480;
    const maxDim = 960;
    const scale = Math.min(1, maxDim / Math.max(width, height));

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.filter = currentFilterObj.css;
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.78);
    onAddPhoto({
      dataUrl,
      capturedAt: new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
      filter: currentFilterObj.label,
    });

    setFlashEffect(true);
    window.setTimeout(() => setFlashEffect(false), 180);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result !== 'string') return;
        const img = new Image();
        img.onload = () => {
          const maxDim = 960;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          if (!ctx) return;
          ctx.filter = currentFilterObj.css;
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          onAddPhoto({
            dataUrl: canvas.toDataURL('image/jpeg', 0.78),
            capturedAt: new Date().toLocaleString('en-IN', {
              day: 'numeric',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            }),
            filter: currentFilterObj.label,
          });
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    e.target.value = '';
    setActiveView('gallery');
  };

  const handleDownload = (photo: GalleryPhoto) => {
    const link = document.createElement('a');
    link.href = photo.dataUrl;
    link.download = `daily-buddy-photo-${photo.id}.jpg`;
    link.click();
  };

  const handleFlipCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    if (cameraActive) {
      startCamera(nextMode);
    }
  };

  return (
    <div className="space-y-6">
      {/* Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
          <button
            type="button"
            onClick={() => setActiveView('camera')}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap ${
              activeView === 'camera'
                ? 'bg-white dark:bg-slate-900 text-[#1E1068] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" />
            Camera Studio
          </button>
          <button
            type="button"
            onClick={() => {
              stopCamera();
              setActiveView('gallery');
            }}
            className={`min-h-[40px] px-4 rounded-lg text-xs font-semibold flex items-center gap-2 transition-colors whitespace-nowrap tabular-nums ${
              activeView === 'gallery'
                ? 'bg-white dark:bg-slate-900 text-[#1E1068] dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            My Gallery ({photos.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            multiple
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[40px] px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2 whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            Import Photo
          </button>
        </div>
      </div>

      {activeView === 'camera' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Viewfinder */}
          <section className="lg:col-span-8 bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 relative">
            <div className="aspect-[4/3] sm:aspect-video w-full relative flex items-center justify-center bg-slate-900">
              {cameraActive ? (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  style={{
                    filter: currentFilterObj.css,
                    transform: facingMode === 'user' ? 'scaleX(-1)' : 'none',
                  }}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="p-8 text-center space-y-4 max-w-sm">
                  <div className="w-16 h-16 rounded-2xl bg-slate-800 text-indigo-400 flex items-center justify-center mx-auto">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div>
                    <h3 className="text-base font-display font-bold text-white">Camera Ready</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Start your live camera to snap filtered photos, or import photos directly into your private gallery.
                    </p>
                  </div>
                  {cameraError && (
                    <p className="text-xs text-amber-300 bg-amber-950/60 border border-amber-800/60 rounded-xl px-3 py-2">
                      {cameraError}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="min-h-[44px] px-5 rounded-xl bg-[#2E1AA6] hover:bg-[#3A22C9] text-white text-sm font-semibold flex items-center gap-2"
                    >
                      <Camera className="w-4 h-4" />
                      Open Camera
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="min-h-[44px] px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 text-sm font-semibold flex items-center gap-2"
                    >
                      <Upload className="w-4 h-4" />
                      Upload
                    </button>
                  </div>
                </div>
              )}

              {flashEffect && (
                <div className="absolute inset-0 bg-white/80 pointer-events-none transition-opacity" />
              )}
            </div>

            {/* Camera Controls Bar */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                {FILTERS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setSelectedFilter(f.id)}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                      selectedFilter === f.id
                        ? 'bg-[#FACC15] text-[#1E1068]'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {cameraActive && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleFlipCamera}
                    aria-label="Switch camera"
                    className="min-h-[44px] px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Flip
                  </button>
                  <button
                    type="button"
                    onClick={handleCapture}
                    className="min-h-[44px] px-5 rounded-xl bg-white hover:bg-slate-100 text-slate-950 text-xs font-extrabold flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    Capture
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    aria-label="Turn off camera"
                    className="min-h-[44px] min-w-[44px] rounded-xl bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 flex items-center justify-center"
                  >
                    <CameraOff className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </section>

          {/* Recent Captures Sidebar */}
          <section className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-display font-bold text-slate-900 dark:text-white">
                Recent Captures
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {photos.length} saved
              </span>
            </div>

            {photos.length === 0 ? (
              <div className="py-10 text-center text-xs text-slate-500 dark:text-slate-400">
                No photos captured yet. Open the camera or import an image to start your gallery.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {photos.slice(0, 6).map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    className="aspect-square rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 group relative"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={`Captured on ${photo.capturedAt}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                    />
                  </button>
                ))}
              </div>
            )}

            {photos.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  stopCamera();
                  setActiveView('gallery');
                }}
                className="w-full min-h-[40px] rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold text-[#2E1AA6] dark:text-indigo-300"
              >
                Open Full Gallery
              </button>
            )}
          </section>
        </div>
      ) : (
        /* Full Gallery View */
        <section className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200/80 dark:border-slate-800 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-display font-bold text-slate-900 dark:text-white">
                Private Photo Gallery
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {photos.length} {photos.length === 1 ? 'photo' : 'photos'} stored locally on this device
              </p>
            </div>
            {photos.length > 0 && (
              <button
                type="button"
                onClick={onClearGallery}
                className="min-h-[38px] px-3.5 rounded-xl border border-rose-200 dark:border-rose-900/70 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Gallery
              </button>
            )}
          </div>

          {photos.length === 0 ? (
            <div className="py-14 text-center space-y-3">
              <ImageIcon className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Your gallery is empty
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch to Camera Studio to take a photo or tap Import Photo.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    className="aspect-square w-full overflow-hidden bg-slate-900"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={`Photo taken ${photo.capturedAt}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                    />
                  </button>
                  <div className="p-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 truncate tabular-nums">
                        {photo.capturedAt}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {photo.filter}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleDownload(photo)}
                        aria-label="Download photo"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeletePhoto(photo.id)}
                        aria-label="Delete photo"
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-500 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/60"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Photo Lightbox Modal */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-3xl w-full overflow-hidden">
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between text-white">
              <p className="text-xs font-semibold text-slate-300 tabular-nums">
                {selectedPhoto.capturedAt} · {selectedPhoto.filter}
              </p>
              <button
                type="button"
                onClick={() => setSelectedPhoto(null)}
                aria-label="Close preview"
                className="w-9 h-9 rounded-lg hover:bg-slate-800 flex items-center justify-center text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center max-h-[68vh] overflow-hidden">
              <img
                src={selectedPhoto.dataUrl}
                alt={`Captured on ${selectedPhoto.capturedAt}`}
                referrerPolicy="no-referrer"
                className="max-h-[68vh] w-auto object-contain"
              />
            </div>
            <div className="px-5 py-3.5 border-t border-slate-800 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleDownload(selectedPhoto)}
                className="min-h-[40px] px-4 rounded-xl bg-[#2E1AA6] hover:bg-[#3A22C9] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                Download JPG
              </button>
              <button
                type="button"
                onClick={() => {
                  onDeletePhoto(selectedPhoto.id);
                  setSelectedPhoto(null);
                }}
                className="min-h-[40px] px-4 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Trash2 className="w-4 h-4" />
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
