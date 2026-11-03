import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import { X, ZoomIn, ZoomOut, RotateCw, Check, Loader2 } from 'lucide-react';
import { getCroppedImg } from '../../utils/cropImage';

const ImageCropModal = ({ imageSrc, isOpen, onClose, onCropped }) => {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [aspect, setAspect] = useState(1 / 1); // default 1:1 square
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const onCropAreaChange = useCallback((croppedArea, croppedAreaPixels) => {
    setCroppedAreaPixels(croppedAreaPixels);
  }, []);

  const handleApplyCrop = async () => {
    if (!imageSrc || !croppedAreaPixels) return;
    try {
      setIsProcessing(true);
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, rotation);
      await onCropped(croppedBlob);
      onClose();
    } catch (err) {
      console.error('Failed to crop image:', err);
      alert('Could not crop image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-2xl bg-white dark:bg-[#1e1c1c] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-100 dark:border-white/10 flex items-center justify-between">
          <div>
            <h3 className="font-headline font-bold text-sm uppercase tracking-wider text-primary dark:text-white">
              Crop Product Photo
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Drag to position, scroll or slide to zoom, and select aspect ratio.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:text-gray-700 dark:hover:text-white rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cropper Workspace Area */}
        <div className="relative w-full h-[360px] sm:h-[420px] bg-neutral-900 select-none">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            rotation={rotation}
            aspect={aspect}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onRotationChange={setRotation}
            onCropComplete={onCropAreaChange}
            showGrid={true}
          />
        </div>

        {/* Controls Bar */}
        <div className="p-5 bg-gray-50 dark:bg-[#181616] border-t border-gray-100 dark:border-white/10 space-y-4">
          {/* Aspect Ratios & Rotate */}
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="font-headline uppercase text-[10px] font-bold text-gray-500 mr-1 tracking-wider">
                Ratio:
              </span>
              <button
                type="button"
                onClick={() => setAspect(1 / 1)}
                className={`px-3 py-1.5 rounded-sm font-headline uppercase font-bold text-[10px] tracking-wider transition-colors ${
                  aspect === 1 / 1
                    ? 'bg-primary dark:bg-white text-white dark:text-black shadow-sm'
                    : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-100'
                }`}
              >
                1:1 Square
              </button>
              <button
                type="button"
                onClick={() => setAspect(4 / 5)}
                className={`px-3 py-1.5 rounded-sm font-headline uppercase font-bold text-[10px] tracking-wider transition-colors ${
                  aspect === 4 / 5
                    ? 'bg-primary dark:bg-white text-white dark:text-black shadow-sm'
                    : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-100'
                }`}
              >
                4:5 Portrait
              </button>
              <button
                type="button"
                onClick={() => setAspect(4 / 3)}
                className={`px-3 py-1.5 rounded-sm font-headline uppercase font-bold text-[10px] tracking-wider transition-colors ${
                  aspect === 4 / 3
                    ? 'bg-primary dark:bg-white text-white dark:text-black shadow-sm'
                    : 'bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-100'
                }`}
              >
                4:3 Standard
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-100 text-[11px] font-headline font-bold uppercase tracking-wider"
              title="Rotate 90 degrees"
            >
              <RotateCw size={14} />
              Rotate 90°
            </button>
          </div>

          {/* Zoom Slider */}
          <div className="flex items-center gap-3">
            <ZoomOut size={16} className="text-gray-400 shrink-0" />
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={zoom}
              onChange={(e) => setZoom(Number(e.target.value))}
              className="w-full accent-primary h-1.5 bg-gray-200 dark:bg-white/20 rounded-lg cursor-pointer"
            />
            <ZoomIn size={16} className="text-gray-400 shrink-0" />
            <span className="text-xs font-mono text-gray-500 w-12 text-right">
              {Math.round(zoom * 100)}%
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isProcessing}
              className="px-5 py-2.5 rounded-sm text-xs font-headline uppercase font-bold tracking-widest text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleApplyCrop}
              disabled={isProcessing}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-sm text-xs font-headline uppercase font-bold tracking-widest bg-primary dark:bg-white text-white dark:text-black hover:opacity-90 shadow-md active:scale-95 transition-all"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Cropping & Uploading...
                </>
              ) : (
                <>
                  <Check size={14} />
                  Apply & Upload Photo
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageCropModal;

