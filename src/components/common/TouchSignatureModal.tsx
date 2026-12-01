import React, { useRef, useState, useEffect } from 'react';
import { 
  X, 
  RotateCcw, 
  CheckCircle2, 
  PenTool, 
  ShieldCheck, 
  UserCheck,
  Sparkles
} from 'lucide-react';
import { SchoolLogo } from './SchoolLogo';

interface TouchSignatureModalProps {
  onClose: () => void;
  onSaveSignature: (signatureDataUrl: string) => void;
  title?: string;
  signatoryName?: string;
  signatoryNip?: string;
  documentNumber?: string;
  documentTitle?: string;
}

export const TouchSignatureModal: React.FC<TouchSignatureModalProps> = ({
  onClose,
  onSaveSignature,
  title = 'Tanda Tangan Manual Kepala Sekolah',
  signatoryName = 'Drs. H. Bambang Sudarsono, M.Pd',
  signatoryNip = '19680512 199303 1 004',
  documentNumber,
  documentTitle,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawn, setHasDrawn] = useState(false);
  const [penColor, setPenColor] = useState<'#1E3A8A' | '#0F172A'>('#1E3A8A'); // Default dark blue fountain pen

  // Initialize Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions with high DPR for crisp lines
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Initial clear
    ctx.clearRect(0, 0, rect.width, rect.height);
  }, []);

  // Update stroke styling
  const setupContext = (ctx: CanvasRenderingContext2D) => {
    ctx.strokeStyle = penColor;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  };

  const getCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();

    if ('touches' in e) {
      const touch = e.touches[0];
      return {
        x: touch.clientX - rect.left,
        y: touch.clientY - rect.top,
      };
    } else {
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    }
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setupContext(ctx);
    const { x, y } = getCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setHasDrawn(true);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setupContext(ctx);
    const { x, y } = getCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = (e?: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (e) e.preventDefault();
    setIsDrawing(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    ctx.clearRect(0, 0, rect.width * dpr, rect.height * dpr);
    setHasDrawn(false);
  };

  const handleConfirmSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasDrawn) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSaveSignature(dataUrl);
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-2xl max-w-lg w-full flex flex-col overflow-hidden border border-slate-200 shadow-2xl animate-in zoom-in-95 duration-150">
        
        {/* Modal Top Bar */}
        <div className="px-5 py-4 bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <SchoolLogo size={36} />
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-sm sm:text-base text-white">{title}</span>
                <span className="text-[10px] bg-amber-400/20 text-amber-300 font-bold px-2 py-0.5 rounded border border-amber-400/30">
                  Manual Touch
                </span>
              </div>
              <p className="text-[11px] text-blue-200">
                Goreskan tanda tangan fisik pimpinan secara langsung menggunakan jari tangan / mouse
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-4 sm:p-5 space-y-4 max-h-[85vh] overflow-y-auto text-xs">
          
          {/* Document Context Info */}
          {(documentNumber || documentTitle) && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Naskah Dinas:</span>
                <span className="font-bold text-slate-900 text-xs">{documentTitle || 'Surat Keterangan'}</span>
                {documentNumber && <span className="font-mono text-[11px] text-blue-700 block">{documentNumber}</span>}
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-400 uppercase block">Penandatangan:</span>
                <span className="font-semibold text-slate-800 text-xs">{signatoryName}</span>
                <span className="text-[10px] text-slate-500 font-mono block">NIP. {signatoryNip}</span>
              </div>
            </div>
          )}

          {/* Interactive Touch Signature Pad Container */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-slate-700">
              <label className="font-bold text-xs flex items-center gap-1.5">
                <PenTool className="w-4 h-4 text-blue-600" />
                <span>Area Goresan Tanda Tangan (Sentuh / Mouse):</span>
              </label>

              {/* Ink Color Picker */}
              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400">Warna Tinta:</span>
                <button
                  type="button"
                  onClick={() => setPenColor('#1E3A8A')}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
                    penColor === '#1E3A8A' ? 'border-amber-400 scale-110 shadow-xs' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: '#1E3A8A' }}
                  title="Tinta Biru Resmi"
                />
                <button
                  type="button"
                  onClick={() => setPenColor('#0F172A')}
                  className={`w-5 h-5 rounded-full border-2 transition-all ${
                    penColor === '#0F172A' ? 'border-amber-400 scale-110 shadow-xs' : 'border-slate-300'
                  }`}
                  style={{ backgroundColor: '#0F172A' }}
                  title="Tinta Hitam"
                />
              </div>
            </div>

            {/* The Canvas Box */}
            <div className="relative rounded-2xl border-2 border-dashed border-blue-400/80 bg-slate-50/70 overflow-hidden shadow-inner touch-none">
              
              {/* Background Guide Watermark */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none opacity-20">
                <PenTool className="w-10 h-10 text-slate-500 mb-1" />
                <span className="text-xs font-bold text-slate-600 tracking-wider uppercase">
                  Tanda Tangan Manual di Sini
                </span>
                <span className="text-[10px] text-slate-400">
                  (Dapat disentuh langsung dengan jari tangan atau kursor mouse)
                </span>
              </div>

              {/* Overlay Cap Sekolah representasi di pojok kiri */}
              <div className="absolute left-3 top-3 pointer-events-none select-none opacity-30 flex items-center gap-1.5">
                <div className="w-14 h-14 rounded-full border-2 border-red-600 flex flex-col items-center justify-center p-1 text-center">
                  <span className="text-[6px] font-bold text-red-600 leading-tight">SMKN 46 JAKARTA</span>
                  <span className="text-[5px] text-red-600">CAP DINAS</span>
                </div>
              </div>

              {/* Canvas Element */}
              <canvas
                ref={canvasRef}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
                onTouchCancel={stopDrawing}
                className="w-full h-44 sm:h-48 cursor-crosshair relative z-10 block"
              />

              {/* Baseline Indicator */}
              <div className="absolute bottom-6 left-6 right-6 border-b border-slate-300 pointer-events-none" />
              <div className="absolute bottom-2 left-6 text-[10px] text-slate-400 pointer-events-none font-mono">
                Garis Batas Tanda Tangan
              </div>
            </div>

            {/* Status indicator */}
            <div className="flex items-center justify-between text-[11px] pt-1">
              <span className={`flex items-center gap-1 font-semibold ${
                hasDrawn ? 'text-emerald-700' : 'text-slate-400'
              }`}>
                {hasDrawn ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Tanda tangan telah digoreskan</span>
                  </>
                ) : (
                  <span>Silakan goreskan tanda tangan Anda pada bidang di atas</span>
                )}
              </span>

              <button
                type="button"
                onClick={handleClear}
                disabled={!hasDrawn}
                className="px-2.5 py-1 rounded-lg border border-slate-300 hover:bg-slate-100 disabled:opacity-40 text-slate-700 font-semibold text-[11px] flex items-center gap-1 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Ulangi / Hapus</span>
              </button>
            </div>
          </div>

          {/* Signatory Full Name & Confirmation */}
          <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200/80 text-blue-950 space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-xs text-blue-900">
              <ShieldCheck className="w-4 h-4 text-blue-600" />
              <span>Pengesahan Pejabat Berwenang</span>
            </div>
            <p className="text-[11px] text-blue-800 leading-relaxed">
              Dengan mengonfirmasi, goresan tanda tangan manual ini akan disematkan secara sah di atas cap dinas resmi SMKN 46 Jakarta pada naskah surat dan sertifikat arsip digital.
            </p>
            <div className="font-bold text-xs text-slate-900 pt-1">
              {signatoryName} · <span className="font-normal text-slate-600">NIP. {signatoryNip}</span>
            </div>
          </div>

          {/* Modal Action Buttons */}
          <div className="pt-2 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-xs cursor-pointer transition-colors"
            >
              Batal
            </button>

            <button
              type="button"
              onClick={handleConfirmSignature}
              disabled={!hasDrawn}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs shadow-sm hover:shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Sahkan & Bubuhkan Tanda Tangan</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
