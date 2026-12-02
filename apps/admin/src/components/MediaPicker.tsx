import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderOpen, Image as ImageIcon, Link2, Search, Upload, Video, X } from 'lucide-react';
import { apiFetch } from '../lib/api';

export interface MediaPickerProps {
  label?: string;
  value: string;
  onChange: (url: string) => void;
  accept?: 'image' | 'video' | 'all';
}

export const MediaPicker: React.FC<MediaPickerProps> = ({
  label = 'Media Asset',
  value,
  onChange,
  accept = 'image',
}) => {
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<'library' | 'upload' | 'url'>('library');
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState('all');
  const [urlInput, setUrlInput] = useState(value || '');
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState('');

  const { data: mediaRes } = useQuery({
    queryKey: ['admin-media'],
    enabled: open,
    queryFn: () => apiFetch('/api/admin/media'),
  });

  const acceptMime =
    accept === 'video'
      ? 'video/mp4,video/webm'
      : accept === 'all'
      ? 'image/*,video/mp4,video/webm'
      : 'image/png,image/jpeg,image/webp,image/svg+xml,image/gif';

  const handleUploadFile = async (file: File) => {
    setErr('');
    setUploading(true);
    try {
      const folderName = accept === 'video' ? 'videos' : 'uploads';
      const catName = file.type.startsWith('video/') ? 'video' : 'image';
      // Direct-to-Supabase Storage signed upload for large files (> 4MB) to avoid Vercel serverless payload limits
      if (file.size > 4 * 1024 * 1024) {
        try {
          const signed = await apiFetch('/api/admin/media/signed-upload', {
            method: 'POST',
            body: JSON.stringify({
              filename: file.name,
              folder: folderName,
              category: catName,
              mimeType: file.type || 'application/octet-stream',
              sizeBytes: file.size,
            }),
          });
          const putRes = await fetch(signed.signedUrl, {
            method: 'PUT',
            headers: { 'Content-Type': file.type || 'application/octet-stream' },
            body: file,
          });
          if (!putRes.ok) throw new Error('Direct cloud upload failed.');
          qc.invalidateQueries({ queryKey: ['admin-media'] });
          onChange(signed.publicUrl);
          setOpen(false);
          return;
        } catch {
          // Fall back to standard multipart upload if signed upload is unavailable
        }
      }

      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', folderName);
      fd.append('category', catName);
      const res = await apiFetch('/api/admin/media/upload', { method: 'POST', body: fd });
      qc.invalidateQueries({ queryKey: ['admin-media'] });
      onChange(res.url);
      setOpen(false);
    } catch (e: any) {
      setErr(e.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const assets = (mediaRes?.assets || []).filter((a: any) => {
    const isVid = String(a.mime_type || '').startsWith('video/');
    if (accept === 'video' && !isVid) return false;
    if (accept === 'image' && isVid) return false;
    const fOk = folder === 'all' || a.folder === folder;
    const sOk =
      !search.trim() ||
      String(a.filename || '').toLowerCase().includes(search.toLowerCase()) ||
      String(a.alt_text || '').toLowerCase().includes(search.toLowerCase());
    return fOk && sOk;
  });

  return (
    <div className="space-y-1.5 text-xs">
      {label && <label className="block font-semibold">{label}</label>}
      <div className="flex items-center gap-3 p-2 rounded-lg border border-[#D6E6E4] bg-[#F4F7F3]">
        <div className="w-16 h-11 rounded bg-[#040C0D] overflow-hidden flex items-center justify-center shrink-0 border border-white/10">
          {value ? (
            accept === 'video' || /\.(mp4|webm)$/i.test(value) ? (
              <Video className="w-5 h-5 text-[#00A99D]" />
            ) : (
              <img src={value} alt={label} className="w-full h-full object-cover" />
            )
          ) : (
            <ImageIcon className="w-4 h-4 text-[#778581]" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-mono text-[11px] truncate text-[#172524]">{value || 'No media selected'}</div>
          <div className="flex flex-wrap gap-1.5 mt-1">
            <button
              type="button"
              onClick={() => {
                setUrlInput(value || '');
                setOpen(true);
              }}
              className="px-2.5 py-1 rounded bg-[#087F7B] text-white font-semibold text-[11px]"
            >
              Choose / Upload
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="px-2 py-1 rounded border border-[#D6E6E4] bg-white text-[#BA1A1A] text-[11px]"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[70] bg-black/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[85vh] flex flex-col overflow-hidden text-[#172524]">
            <div className="p-4 border-b border-[#D6E6E4] flex items-center justify-between bg-[#F4F7F3]">
              <h3 className="font-bold text-sm">{label} — Select, Upload, or Paste URL</h3>
              <button type="button" onClick={() => setOpen(false)} className="p-1 rounded hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-4 pt-3 border-b border-[#D6E6E4] flex gap-2">
              {[
                { id: 'library', label: 'Media Library', icon: FolderOpen },
                { id: 'upload', label: 'Upload from Device', icon: Upload },
                { id: 'url', label: 'Enter URL', icon: Link2 },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id as any)}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border-b-2 transition-colors ${
                      tab === t.id ? 'border-[#087F7B] text-[#087F7B]' : 'border-transparent text-[#526160]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" /> {t.label}
                  </button>
                );
              })}
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-4">
              {err && <div className="p-2.5 rounded bg-[#FFEDEA] text-[#BA1A1A] text-xs">{err}</div>}

              {tab === 'library' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    <div className="relative flex-1 min-w-[200px]">
                      <Search className="w-3.5 h-3.5 text-[#778581] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="search"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search library..."
                        className="w-full pl-8 pr-3 py-1.5 rounded border border-[#D6E6E4] text-xs"
                      />
                    </div>
                    <select
                      value={folder}
                      onChange={(e) => setFolder(e.target.value)}
                      className="px-3 py-1.5 rounded border border-[#D6E6E4] text-xs"
                    >
                      <option value="all">All Folders</option>
                      <option value="products">Products</option>
                      <option value="projects">Projects</option>
                      <option value="logos">Logos</option>
                      <option value="uploads">Uploads</option>
                      <option value="videos">Videos</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3">
                    {assets.map((a: any) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => {
                          onChange(a.url);
                          setOpen(false);
                        }}
                        className={`rounded-xl border p-1.5 text-left hover:border-[#087F7B] transition-colors ${
                          value === a.url ? 'border-2 border-[#087F7B] bg-[#F4F7F3]' : 'border-[#D6E6E4]'
                        }`}
                      >
                        <div className="aspect-video rounded bg-[#040C0D] overflow-hidden flex items-center justify-center">
                          {String(a.mime_type || '').startsWith('video/') ? (
                            <Video className="w-6 h-6 text-[#00A99D]" />
                          ) : (
                            <img src={a.webp_url || a.url} alt={a.alt_text} loading="lazy" className="w-full h-full object-cover" />
                          )}
                        </div>
                        <div className="text-[10px] font-mono truncate mt-1 px-0.5">{a.filename}</div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'upload' && (
                <label className="border-2 border-dashed border-[#087F7B]/40 rounded-2xl p-10 flex flex-col items-center justify-center gap-2 cursor-pointer hover:bg-[#F4F7F3]">
                  <Upload className="w-8 h-8 text-[#087F7B]" />
                  <span className="font-bold text-sm">
                    {uploading ? 'Uploading to persistent storage...' : 'Click to choose a file from your device'}
                  </span>
                  <span className="text-[11px] text-[#526160]">Supported: {acceptMime}</span>
                  <input
                    type="file"
                    accept={acceptMime}
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleUploadFile(f);
                    }}
                  />
                </label>
              )}

              {tab === 'url' && (
                <div className="space-y-3">
                  <label className="block font-semibold">Direct Media URL</label>
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    placeholder="https://... or /products/buildmart-cover.png"
                    className="w-full px-3 py-2 rounded border border-[#D6E6E4] font-mono text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!urlInput.trim()) return;
                      onChange(urlInput.trim());
                      setOpen(false);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#087F7B] text-white font-semibold text-xs"
                  >
                    Apply URL
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
