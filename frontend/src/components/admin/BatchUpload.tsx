import { FC, useState, useRef } from 'react';
import toast from 'react-hot-toast';
import { compressImages } from '../../utils/compressImage';
import { Camera, X } from 'lucide-react';

interface BatchUploadProps {
  coupleSlug: string;
  onUploaded: () => void;
}

export const BatchUpload: FC<BatchUploadProps> = ({ coupleSlug, onUploaded }) => {
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [dragOver, setDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (newFiles: FileList | null) => {
    if (!newFiles) return;
    const arr = Array.from(newFiles).filter(f => f.type.startsWith('image/'));
    if (arr.length === 0) {
      toast.error('Please select image files only');
      return;
    }
    if (arr.length > 10) {
      toast.error('Maximum 10 images per upload');
      return;
    }
    setFiles(arr);
    setPreviews(arr.map(f => URL.createObjectURL(f)));
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleUpload = async () => {
    if (files.length === 0) return;
    setUploading(true);

    try {
      // Compress images
      setProgress({ current: 0, total: files.length });
      const compressed = await compressImages(files, (current, total) => {
        setProgress({ current, total });
      });

      // Build form data
      const formData = new FormData();
      compressed.forEach(f => formData.append('images', f));

      // Upload
      const res = await fetch(`/api/v1/admin/couples/${coupleSlug}/upload`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token') || ''}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        const successCount = data.results?.filter((r: any) => !r.error).length || 0;
        const failCount = data.results?.filter((r: any) => r.error).length || 0;
        if (successCount > 0) toast.success(`${successCount} photo(s) uploaded`);
        if (failCount > 0) toast.error(`${failCount} failed`);
        setFiles([]);
        setPreviews([]);
        onUploaded();
      } else {
        toast.error(data.error?.message || 'Upload failed');
      }
    } catch (err) {
      toast.error('Upload failed');
    }
    setUploading(false);
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const clear = () => {
    setFiles([]);
    setPreviews([]);
  };

  return (
    <div className="space-y-4">
      <button
        type="button"
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed px-6 py-10 text-center transition-colors duration-fast ${
          dragOver ? 'border-primary bg-primary-subtle' : 'border-border-strong bg-surface hover:border-primary'
        }`}
      >
        <Camera size={32} strokeWidth={1.5} className="mb-2 text-primary" aria-hidden="true" />
        <span className="font-semibold">Choose photos, or drop them here</span>
        <span className="text-sm text-text-muted">Up to 10 at a time, 5 MB each. We shrink them before upload.</span>
      </button>
      <input ref={inputRef} type="file" multiple accept="image/*" className="hidden" aria-label="Photos" onChange={(e) => { handleFiles(e.target.files); e.target.value = ''; }} />

      {previews.length > 0 && (
        <div className="panel animate-fade p-4">
          <ul className="grid grid-cols-3 gap-3 md:grid-cols-5">
            {previews.map((src, i) => (
              <li key={src} className="relative aspect-square overflow-hidden rounded-md bg-surface-alt">
                <img src={src} alt={files[i]?.name || ''} className="h-full w-full object-cover" />
                <button type="button" disabled={uploading} onClick={() => removeFile(i)} aria-label={`Remove ${files[i]?.name || `photo ${i + 1}`}`} className="absolute right-1 top-1 flex h-touch w-touch items-center justify-center rounded-full border border-border bg-surface text-danger hover:bg-danger-subtle">
                  <X size={20} strokeWidth={1.5} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={handleUpload} disabled={uploading} className="btn-primary">
              {uploading ? (progress.current < progress.total ? `Compressing ${progress.current}/${progress.total}...` : 'Uploading...') : `Upload ${files.length} photo${files.length > 1 ? 's' : ''}`}
            </button>
            <button type="button" onClick={clear} disabled={uploading} className="btn-outline">Clear</button>
          </div>
        </div>
      )}
    </div>
  );
};
