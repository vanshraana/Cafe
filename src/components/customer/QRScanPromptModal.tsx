'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { QrCode, Camera, X, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface QRScanPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  pendingItemName?: string;
}

export default function QRScanPromptModal({
  isOpen,
  onClose,
  pendingItemName,
}: QRScanPromptModalProps) {
  const router = useRouter();
  const [isScanningCamera, setIsScanningCamera] = useState(false);
  const [isSuccessLoading, setIsSuccessLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Ensure stream is bound to <video> as soon as element mounts in DOM
  useEffect(() => {
    if (isScanningCamera && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch((err) => console.error('Video play error:', err));
    }
  }, [isScanningCamera]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsScanningCamera(false);
  };

  const startCamera = async () => {
    setErrorMsg(null);
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setErrorMsg('Camera access is not supported on this device/browser.');
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
      } catch {
        // Fallback for laptops / front camera devices
        stream = await navigator.mediaDevices.getUserMedia({ video: true });
      }

      streamRef.current = stream;
      setIsScanningCamera(true);

      // Start BarcodeDetector loop if supported by browser
      if ('BarcodeDetector' in window) {
        const detector = new (window as any).BarcodeDetector({ formats: ['qr_code'] });
        const detectFrame = async () => {
          if (!videoRef.current || !streamRef.current) return;
          try {
            const barcodes = await detector.detect(videoRef.current);
            if (barcodes.length > 0) {
              const rawValue = barcodes[0].rawValue;
              handleDetectedUrlOrToken(rawValue);
              return;
            }
          } catch (e) {
            console.error(e);
          }
          requestAnimationFrame(detectFrame);
        };
        requestAnimationFrame(detectFrame);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg('Camera permission denied. Please allow camera access to scan your table QR code.');
      stopCamera();
    }
  };

  const handleDetectedUrlOrToken = (raw: string) => {
    stopCamera();
    let token = raw.trim();
    // If QR contains full URL e.g. http://10.198.78.70:3000/menu/31826
    if (token.includes('/menu/')) {
      const parts = token.split('/menu/');
      token = parts[parts.length - 1].split('?')[0].split('/')[0];
    }
    if (token) {
      setIsSuccessLoading(true);
      // 0.2s loading screen transition
      setTimeout(() => {
        router.push(`/menu/${token}`);
        onClose();
        setIsSuccessLoading(false);
      }, 200);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#161413] border border-[#2A2624] text-[#EAE6E1] w-full max-w-md rounded-3xl p-6 shadow-2xl space-y-6 relative overflow-hidden">
        {/* Success Loading Screen Overlay (0.2 sec) */}
        {isSuccessLoading && (
          <div className="absolute inset-0 bg-[#0B0A0A] z-30 flex flex-col items-center justify-center space-y-3 p-6 text-center animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shadow-lg animate-bounce">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-lg font-black text-white">Table QR Verified!</h4>
              <p className="text-xs text-[#A89F91] mt-1 flex items-center justify-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 text-[#D8C3A5] animate-spin" />
                <span>Connecting to your table...</span>
              </p>
            </div>
          </div>
        )}

        {/* Close Button */}
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 w-9 h-9 rounded-full bg-[#2A2624] text-[#A89F91] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2 pt-2">
          <div className="w-14 h-14 rounded-2xl bg-[#D8C3A5]/10 border border-[#D8C3A5]/30 text-[#D8C3A5] flex items-center justify-center mx-auto shadow-xs">
            <QrCode className="w-7 h-7" />
          </div>

          <h3 className="text-xl font-black text-white">Scan Table QR Code</h3>
          <p className="text-xs text-[#A89F91] max-w-xs mx-auto leading-relaxed">
            {pendingItemName ? (
              <>
                To add <strong className="text-white">"{pendingItemName}"</strong> to your order, please scan the QR code on your table.
              </>
            ) : (
              'Please scan the QR code located on your café table to start adding items to your cart.'
            )}
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3 bg-red-950/60 border border-red-500/40 text-red-300 text-xs font-semibold rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Camera Live Scanner Preview */}
        {isScanningCamera ? (
          <div className="space-y-3">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-black border-2 border-[#D8C3A5]">
              <video
                ref={videoRef}
                className="w-full h-full object-cover"
                playsInline
                muted
                autoPlay
              />
              <div className="absolute inset-0 border-2 border-dashed border-amber-400/70 rounded-2xl pointer-events-none animate-pulse" />
              <div className="absolute bottom-2 inset-x-0 text-center text-[10px] font-bold text-white bg-black/60 py-1">
                Point camera at Table QR code...
              </div>
            </div>

            <button
              onClick={stopCamera}
              className="w-full py-2.5 rounded-xl bg-[#2A2624] text-xs font-bold text-white hover:bg-[#383330] transition-colors"
            >
              Cancel Camera Scan
            </button>
          </div>
        ) : (
          <button
            onClick={startCamera}
            className="w-full py-4 px-4 bg-[#D8C3A5] hover:bg-[#c9b292] text-[#0B0A0A] font-black text-xs uppercase tracking-wider rounded-2xl shadow-md flex items-center justify-center gap-2.5 transition-all cursor-pointer"
          >
            <Camera className="w-5 h-5" />
            <span>Open Camera to Scan Table QR</span>
          </button>
        )}
      </div>
    </div>
  );
}
