'use client';
import { ChangeEvent, useState, useEffect } from 'react';
import Image from 'next/image';
import type { PredictionResponse } from '@/types/prediction';

interface ImageUploaderProps {
  onFileChange: (file: File | null) => void;
  selectedFileProp: File | null;
  setError: (error: Error | null) => void;
  setPrediction: (value: PredictionResponse | null) => void;
}
export const ImageUploader = ({
  onFileChange,
  selectedFileProp,
  setError,
  setPrediction,
}: ImageUploaderProps) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  function updateSelectedFile(file: File | null) {
    onFileChange(file);
  }

  useEffect(() => {
    if (!previewUrl) {
      return;
    }

    return () => {
      URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handlerFileChange(event: ChangeEvent<HTMLInputElement>) {
    if (event.target.files == null) return;
    const user_file = event.target.files[0];

    if (user_file == null) {
      updateSelectedFile(null);
      setPreviewUrl(null);
      setPrediction(null);
      setError(null);
    } else if (
      user_file.type !== 'image/png' &&
      user_file.type !== 'image/jpeg'
    ) {
      updateSelectedFile(null);
      setPreviewUrl(null);
      setPrediction(null);
      setError(new Error('Invalid file type. Only PNG and JPEG are accepted.'));
    } else {
      setError(null);
      setPrediction(null);
      updateSelectedFile(user_file);
      const obj_string = URL.createObjectURL(user_file);
      setPreviewUrl(obj_string);
    }
  }

  function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return (
    <>
      {/* Upload Zone */}
      <label
        htmlFor="digit-image"
        className="group relative flex flex-col items-center justify-center w-full h-48 border-2 border-dashed border-indigo-500/40 rounded-xl cursor-pointer bg-indigo-500/5 hover:bg-indigo-500/10 hover:border-indigo-400/70 transition-all duration-300"
      >
        <div className="flex flex-col items-center gap-3 pointer-events-none">
          <div className="w-14 h-14 rounded-full bg-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/30 transition-colors duration-300">
            <svg
              className="w-7 h-7 text-indigo-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
              />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-indigo-300 group-hover:text-indigo-200 transition-colors">
              Click to upload
            </p>
            <p className="text-xs text-slate-500 mt-1">PNG or JPEG</p>
          </div>
        </div>

        <input
          type="file"
          accept="image/png,image/jpeg"
          id="digit-image"
          onChange={handlerFileChange}
          className="sr-only"
        />
      </label>

      {/* File Info Badge */}
      {selectedFileProp && (
        <div className="mt-4 flex items-center gap-3 px-4 py-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0">
            <svg
              className="w-4 h-4 text-emerald-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-emerald-300 truncate">
              {selectedFileProp.name}
            </p>
            <p className="text-xs text-emerald-500/80">
              {formatFileSize(selectedFileProp.size)}
            </p>
          </div>
          <div className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />
        </div>
      )}

      {/* Image Preview */}
      <div className="mt-6">
        {previewUrl ? (
          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-slate-950/50">
            <div className="absolute top-2 right-2 z-10">
              <span className="text-xs px-2 py-1 bg-black/50 text-white/60 rounded-full backdrop-blur-sm">
                Preview
              </span>
            </div>
            <Image
              src={previewUrl}
              width={400}
              height={300}
              alt="Uploaded digit preview"
              className="w-full h-64 object-contain p-4"
            />
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-32 rounded-xl border border-white/5 bg-slate-950/30">
            <p className="text-slate-600 text-sm">No preview available</p>
          </div>
        )}
      </div>
    </>
  );
};
