import { useState, useEffect } from 'react';
import { Plus, X, Star } from 'lucide-react';
import { toast } from 'sonner';

export default function StepPhotos({ photoFiles = [], mainPhotoIndex = 0, onFilesChange, onMainPhotoIndexChange }) {
  const [previewUrls, setPreviewUrls] = useState([]);

  // Regenerate object URLs when the files array changes; revoke stale ones on cleanup
  useEffect(() => {
    const urls = photoFiles.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
    return () => urls.forEach((u) => URL.revokeObjectURL(u));
  }, [photoFiles]);

  const handleAdd = (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    if (photoFiles.length >= 6) {
      toast.error('ניתן להעלות עד 6 תמונות');
      return;
    }
    const updated = [...photoFiles, file];
    onFilesChange(updated);
    if (photoFiles.length === 0) onMainPhotoIndexChange(0);
  };

  const handleRemove = (index) => {
    const updated = photoFiles.filter((_, i) => i !== index);
    onFilesChange(updated);
    let newMain = mainPhotoIndex;
    if (index === mainPhotoIndex) newMain = 0;
    else if (index < mainPhotoIndex) newMain = mainPhotoIndex - 1;
    onMainPhotoIndexChange(Math.max(0, Math.min(newMain, updated.length - 1)));
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-xl font-bold mb-2">תמונות</h2>
        <p className="text-sm text-muted-foreground">העלה/י 1–6 תמונות. לחץ/י על כוכב לבחירת תמונה ראשית</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {previewUrls.map((url, index) => (
          <div key={index} className="relative aspect-square rounded-2xl overflow-hidden group">
            <img src={url} alt="" className="w-full h-full object-cover" />

            <button
              onClick={() => handleRemove(index)}
              className="absolute top-1.5 left-1.5 w-6 h-6 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X className="w-3.5 h-3.5 text-white" />
            </button>

            <button
              onClick={() => onMainPhotoIndexChange(index)}
              className={`absolute bottom-1.5 right-1.5 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
                mainPhotoIndex === index
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-black/40 text-white/70 opacity-0 group-hover:opacity-100'
              }`}
            >
              <Star className="w-3.5 h-3.5" fill={mainPhotoIndex === index ? 'currentColor' : 'none'} />
            </button>
          </div>
        ))}

        {photoFiles.length < 6 && (
          <label className="aspect-square rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all">
            <input type="file" accept="image/*" className="hidden" onChange={handleAdd} />
            <Plus className="w-6 h-6 text-muted-foreground mb-1" />
            <span className="text-[10px] text-muted-foreground">הוסף תמונה</span>
          </label>
        )}
      </div>

      <p className="text-xs text-muted-foreground text-center">{photoFiles.length}/6 תמונות</p>
    </div>
  );
}
