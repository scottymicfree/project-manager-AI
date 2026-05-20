import React, { useState, useRef } from 'react';
import { UploadCloud, Image as ImageIcon, X, MapPin } from 'lucide-react';
import { Project } from '../types';

interface ImportedPhoto {
  id: string;
  url: string;
  name: string;
  date: string;
  size: number;
  location?: string;
}

interface PhotosViewProps {
  projects: Project[];
}

export function PhotosView({ projects }: PhotosViewProps) {
  const [photos, setPhotos] = useState<ImportedPhoto[]>([]);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);
  const [tagSearch, setTagSearch] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newPhotos: ImportedPhoto[] = Array.from(e.target.files).map((f) => {
        const file = f as File;
        return {
          id: Math.random().toString(36).substring(7),
          url: URL.createObjectURL(file),
          name: file.name,
          date: new Date().toISOString().split('T')[0],
          size: file.size,
        };
      });
      setPhotos(prev => [...newPhotos, ...prev]);
    }
  };

  const removePhoto = (id: string) => {
    setPhotos(prev => prev.filter(p => p.id !== id));
  };

  const tagPhoto = (id: string, location: string) => {
    setPhotos(prev => prev.map(p => p.id === id ? { ...p, location } : p));
    setActivePhotoId(null);
  };

  return (
    <div className="w-full animation-fade-in text-tech-ink flex flex-col gap-6 h-full pb-10">
      <h2 className="theme-header shrink-0">Site Intelligence / Media & Photos</h2>

      <div className="bg-tech-panel border border-tech-line p-6 flex flex-col items-center justify-center border-dashed cursor-pointer hover:bg-tech-hover transition-colors"
           onClick={() => fileInputRef.current?.click()}
      >
         <UploadCloud className="w-8 h-8 text-tech-muted mb-3" />
         <p className="font-bold font-sans text-sm">Import Media Documents</p>
         <p className="text-[11px] font-mono text-tech-muted mt-1 uppercase tracking-wider">Drag & drop or click to browse</p>
         <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            multiple 
            accept="image/*"
            onChange={handleFileChange}
         />
      </div>

      {photos.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-2">
           {photos.map(photo => (
             <div key={photo.id} className="bg-tech-panel border border-tech-line flex flex-col group relative overflow-hidden">
                <button 
                  onClick={(e) => { e.stopPropagation(); removePhoto(photo.id); }}
                  className="absolute top-2 right-2 bg-tech-panel border border-tech-line p-1 z-10 hover:bg-tech-ink hover:text-tech-panel transition-colors opacity-0 group-hover:opacity-100"
                >
                  <X className="w-3 h-3" />
                </button>
                <div className="aspect-square bg-[#E4E3E0] relative overflow-hidden flex items-center justify-center border-b border-tech-line">
                   <img src={photo.url} alt={photo.name} className="object-cover w-full h-full" />
                   
                   {activePhotoId === photo.id && (
                     <div className="absolute inset-0 bg-tech-panel/95 z-20 p-4 flex flex-col backdrop-blur-sm">
                       <div className="flex justify-between items-center mb-3">
                         <h4 className="font-bold text-[10px] uppercase tracking-wider font-mono">Tag Location</h4>
                         <button onClick={(e) => { e.stopPropagation(); setActivePhotoId(null); setTagSearch(''); }} className="hover:text-tech-accent"><X className="w-4 h-4" /></button>
                       </div>
                       <input 
                         type="text" 
                         autoFocus
                         placeholder="Search project or location..." 
                         value={tagSearch}
                         onChange={(e) => setTagSearch(e.target.value)}
                         className="w-full bg-tech-bg border border-tech-line p-2 text-[11px] outline-none font-sans mb-2"
                         onClick={(e) => e.stopPropagation()}
                       />
                       <div className="flex-1 overflow-y-auto space-y-1 pr-1">
                         {projects
                           .filter(p => p.name.toLowerCase().includes(tagSearch.toLowerCase()))
                           .map(p => (
                           <button 
                             key={p.id}
                             className="w-full text-left p-2 text-[11px] font-sans border border-tech-line bg-tech-bg hover:bg-tech-hover font-bold truncate"
                             onClick={(e) => { e.stopPropagation(); tagPhoto(photo.id, p.name); }}
                             title={p.name}
                           >
                             {p.name}
                           </button>
                         ))}
                         <button 
                            className="w-full text-left p-2 text-[11px] font-sans border border-tech-line bg-tech-bg hover:bg-tech-hover mt-2 flex items-center justify-between gap-2 font-bold"
                            onClick={(e) => {
                               e.stopPropagation();
                               if (tagSearch.trim()) {
                                 tagPhoto(photo.id, tagSearch.trim());
                                 setTagSearch('');
                               } else {
                                 const loc = prompt('Enter custom location or coordinates:');
                                 if (loc) {
                                   tagPhoto(photo.id, loc);
                                 }
                               }
                            }}
                         >
                           <div className="flex items-center gap-2 truncate">
                             <MapPin className="w-3 h-3 shrink-0" />
                             <span className="truncate">{tagSearch.trim() ? `Use "${tagSearch.trim()}"` : 'Custom Location'}</span>
                           </div>
                         </button>
                       </div>
                     </div>
                   )}
                </div>
                <div className="p-3">
                   <div className="flex justify-between items-start gap-2">
                     <p className="font-bold text-xs truncate" title={photo.name}>{photo.name}</p>
                     <button 
                       onClick={(e) => { e.stopPropagation(); setActivePhotoId(photo.id); }} 
                       className={`${photo.location ? 'text-tech-accent' : 'text-tech-muted hover:text-tech-ink'} transition-colors shrink-0`}
                       title="Tag Location"
                     >
                       <MapPin className="w-4 h-4" />
                     </button>
                   </div>
                   {photo.location && (
                      <div className="text-[10px] bg-tech-bg border border-tech-line px-1.5 py-0.5 mt-2 font-mono text-tech-ink truncate" title={photo.location}>
                        📍 {photo.location}
                      </div>
                   )}
                   <div className="flex justify-between items-center mt-3 text-[9px] font-mono font-bold text-tech-muted uppercase">
                      <span>{photo.date}</span>
                      <span>{(photo.size / 1024 / 1024).toFixed(1)} MB</span>
                   </div>
                </div>
             </div>
           ))}
        </div>
      )}

      {photos.length === 0 && (
         <div className="flex-1 flex flex-col items-center justify-center text-tech-muted mt-10">
            <ImageIcon className="w-12 h-12 mb-4 opacity-50" />
            <p className="font-mono text-xs uppercase tracking-widest font-bold">No Media Imported</p>
            <p className="font-sans text-[13px] mt-2 max-w-sm text-center">Capture field conditions, damages, and completion records offline. Syncs when connection is restored.</p>
         </div>
      )}
    </div>
  );
}
