/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useState } from 'react';
import { Upload, X, File as FileIcon } from 'lucide-react';
import { cn, formatBytes } from '../lib/utils';

interface FileUploadProps {
  files: File[];
  setFiles: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
}

export default function FileUpload({ files, setFiles, accept = "application/pdf", multiple = true }: FileUploadProps) {
  const [isDragging, setIsDragging] = useState(false);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFiles = Array.from(e.dataTransfer.files) as File[];
    const validFiles = droppedFiles.filter(f => f.type === "application/pdf" || f.name.endsWith('.pdf'));
    setFiles(multiple ? [...files, ...validFiles] : validFiles.slice(0, 1));
  }, [files, setFiles, multiple]);

  const onSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files) as File[];
      setFiles(multiple ? [...files, ...selectedFiles] : selectedFiles.slice(0, 1));
    }
  };

  const removeFile = (index: number) => {
    setFiles(files.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-4">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={cn(
          "relative flex min-h-[200px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed transition-all duration-200",
          isDragging 
            ? "border-blue-400 bg-blue-50/50" 
            : "border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50"
        )}
      >
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          onChange={onSelect}
          className="absolute inset-0 z-10 cursor-pointer opacity-0"
        />
        <div className="flex flex-col items-center text-center">
          <div className="mb-4 rounded-full bg-white p-4 shadow-sm">
            <Upload className="text-slate-400" size={24} />
          </div>
          <p className="mb-1 font-bold text-slate-700">Click to upload or drag and drop</p>
          <p className="text-xs text-slate-400 uppercase tracking-widest">Only PDF files accepted</p>
        </div>
      </div>

      {files.length > 0 && (
        <div className="grid gap-3">
          {files.map((file, index) => (
            <div 
              key={`${file.name}-${index}`}
              className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-sm animate-in fade-in slide-in-from-bottom-2"
            >
              <div className="flex items-center gap-3 overflow-hidden">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-red-500">
                  <FileIcon size={20} />
                </div>
                <div className="overflow-hidden">
                  <p className="truncate text-sm font-bold text-slate-700">{file.name}</p>
                  <p className="text-xs font-medium text-slate-400">{formatBytes(file.size)}</p>
                </div>
              </div>
              <button
                onClick={() => removeFile(index)}
                className="rounded-full p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-500"
              >
                <X size={16} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
