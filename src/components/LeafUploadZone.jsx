import { useRef, useState, useEffect } from 'react';
import { UploadCloud, Image as ImageIcon, RefreshCw, Trash2, AlertCircle } from 'lucide-react';
import { validateImageFile, validateImageDimensions } from '../services/imagePreprocessing';

export default function LeafUploadZone({ onImageReady, onClear, disabled = false }) {
  const inputRef = useRef(null);
  const imgRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [fileMeta, setFileMeta] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleFile = (file) => {
    setError('');
    const check = validateImageFile(file);
    if (!check.valid) {
      setError(check.error);
      return;
    }

    if (previewUrl) URL.revokeObjectURL(previewUrl);
    const nextUrl = URL.createObjectURL(file);
    setPreviewUrl(nextUrl);
    setFileMeta({
      name: file.name,
      sizeKb: Math.round(file.size / 1024),
      type: file.type || 'image',
    });
  };

  const handleImageLoad = () => {
    if (!imgRef.current) return;
    const dimCheck = validateImageDimensions(imgRef.current);
    if (!dimCheck.valid) {
      setError(dimCheck.error);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
      setFileMeta(null);
      onClear?.();
      return;
    }
    setFileMeta((prev) => (prev ? { ...prev, width: dimCheck.width, height: dimCheck.height } : prev));
    onImageReady?.(imgRef.current, previewUrl, fileMeta);
  };

  const handleRemove = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFileMeta(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
    onClear?.();
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="hidden"
        disabled={disabled}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
        }}
      />

      {!previewUrl ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled) setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (disabled) return;
            const f = e.dataTransfer.files?.[0];
            if (f) handleFile(f);
          }}
          className={`border-2 border-dashed rounded-2xl p-8 text-center transition-colors ${
            dragActive
              ? 'border-[#23834D] bg-[#DDF3E3]/50'
              : 'border-[#C4D6C8] bg-[#F7FAF5] hover:border-[#23834D]'
          }`}
        >
          <div className="w-12 h-12 rounded-2xl bg-[#DDF3E3] text-[#153D2B] flex items-center justify-center mx-auto mb-3">
            <UploadCloud className="w-6 h-6" />
          </div>
          <p className="text-sm font-bold text-[#153D2B]">
            Drag and drop a plant leaf photo here
          </p>
          <p className="text-xs text-[#55685D] mt-1 mb-4">
            Supports JPG, JPEG, PNG, WEBP up to 10 MB • Processed 100% locally in your browser
          </p>
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#153D2B] text-white text-sm font-semibold hover:bg-[#0F2D1F] disabled:opacity-50 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
            Browse Image
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E2EAE4] bg-[#F7FAF5] p-4">
          <div className="relative rounded-xl overflow-hidden bg-white border border-[#E2EAE4] flex items-center justify-center max-h-80">
            <img
              ref={imgRef}
              src={previewUrl}
              alt="Uploaded plant leaf preview"
              onLoad={handleImageLoad}
              className="max-h-72 w-auto object-contain"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-3">
            <div className="text-xs text-[#55685D] min-w-0">
              <p className="font-semibold text-[#153D2B] truncate">{fileMeta?.name}</p>
              <p>
                {fileMeta?.sizeKb} KB
                {fileMeta?.width ? ` • ${fileMeta.width}×${fileMeta.height} px` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2EAE4] bg-white text-xs font-semibold text-[#153D2B] hover:bg-slate-50 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-red-200 bg-white text-xs font-semibold text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="flex items-start gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
