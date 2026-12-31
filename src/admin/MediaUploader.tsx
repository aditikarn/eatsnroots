import { useState } from 'react';
import { Upload, Link as LinkIcon, Film } from 'lucide-react';
import { api } from '../lib/api';
import { fileToDataUrl } from '../lib/utils';
import { assetUrl } from '../lib/assetUrl';

interface Props {
  label: string;
  value: string;
  onChange: (url: string) => void;
  accept?: string;
}

export function MediaUploader({
  label,
  value,
  onChange,
  accept = 'image/*,video/mp4,video/webm',
}: Props) {
  const [uploading, setUploading] = useState(false);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const dataUrl = await fileToDataUrl(file);
      const res = await api.post<{ url: string }>('/upload', {
        filename: file.name,
        dataUrl,
      });
      onChange(res.url);
    } catch {
      // Fallback gracefully if upload fails
    } finally {
      setUploading(false);
    }
  }

  const isVideo = Boolean(value && /\.(mp4|webm)(\?.*)?$/i.test(value));
  const showThumb = Boolean(value && !isVideo && (value.startsWith('/') || value.startsWith('http') || value.startsWith('data:')));

  return (
    <div>
      <label className="block text-xs font-semibold text-[#4A2F24]">{label}</label>
      <div className="mt-1.5 flex items-center gap-2">
        {showThumb && (
          <img
            src={assetUrl(value)}
            alt={label}
            className="h-9 w-9 shrink-0 rounded-lg border border-[#DECBA2] bg-[#F7EBCB] object-cover"
          />
        )}
        {isVideo && (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#DECBA2] bg-[#263E24] text-[#D9A441]">
            <Film className="h-4 w-4" />
          </span>
        )}
        <div className="relative flex-1">
          <LinkIcon className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#A94F32]" />
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or paste URL"
            className="w-full rounded-xl border border-[#DECBA2] bg-[#F7EBCB]/75 py-2 pl-8 pr-3 text-xs text-[#263E24] outline-none transition-colors focus:border-[#A94F32] focus:bg-white"
          />
        </div>
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#263E24] px-3.5 py-2 text-xs font-semibold text-[#F7EBCB] transition-colors hover:bg-[#A94F32] shrink-0">
          <Upload className="h-3.5 w-3.5 text-[#D9A441]" />
          {uploading ? 'Uploading...' : 'Upload'}
          <input type="file" accept={accept} onChange={handleFile} className="hidden" />
        </label>
      </div>
    </div>
  );
}
