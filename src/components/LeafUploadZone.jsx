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
    const updatedMeta = {
      ...(fileMeta || {}),
      width: dimCheck.width,
      height: dimCheck.height,
    };
    setFileMeta(updatedMeta);
    onImageReady?.(imgRef.current, previewUrl, updatedMeta);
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
    <div className="space-y-4">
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
          className={`border-2 border-dashed rounded-2xl p-10 text-center transition-all ${
            dragActive
              ? 'border-[#456B50] bg-[#E6F0E5]/70 scale-[1.01]'
              : 'border-[#C9D4C6] bg-[#FAF9F4] hover:border-[#456B50]'
          }`}
        >
          <div className="w-14 h-14 rounded-2xl bg-[#E6F0E5] text-[#253F2D] flex items-center justify-center mx-auto mb-4">
            <UploadCloud className="w-7 h-7" />
          </div>
          <p className="text-[17px] font-bold text-[#253F2D]">
            Drag and drop a plant leaf photo here
          </p>
          <p className="text-[14px] text-[#788278] mt-1.5 mb-5">
            Supports JPG, JPEG, PNG, WEBP up to 10 MB • Processed 100% locally in your browser
          </p>
          <button
            type="button"
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#456B50] text-white text-[15px] font-semibold hover:bg-[#253F2D] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
            Browse Image
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-[#E9EDE6] bg-[#FAF9F4] p-5">
          <div className="relative rounded-2xl overflow-hidden bg-white border border-[#E9EDE6] flex items-center justify-center max-h-96">
            <img
              ref={imgRef}
              src={previewUrl}
              alt="Uploaded plant leaf preview"
              onLoad={handleImageLoad}
              className="max-h-88 w-auto object-contain"
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
            <div className="text-[14px] text-[#788278] min-w-0">
              <p className="font-bold text-[#253F2D] truncate">{fileMeta?.name}</p>
              <p>
                {fileMeta?.sizeKb} KB
                {fileMeta?.width ? ` • ${fileMeta.width}×${fileMeta.height} px` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#E9EDE6] bg-white text-[14px] font-semibold text-[#253F2D] hover:bg-[#E6F0E5]/50 cursor-pointer"
              >
                <RefreshCw className="w-4 h-4" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#D98263]/40 bg-white text-[14px] font-semibold text-[#D98263] hover:bg-[#FBF0EB] cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Remove
              </button>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-4 rounded-xl bg-[#FBF0EB] border border-[#D98263]/40 text-[14px] text-[#9E4A2E]"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
