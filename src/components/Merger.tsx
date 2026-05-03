/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, Combine, Loader2, Download, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import FileUpload from './FileUpload';
import { mergeFiles } from '../lib/pdf-utils';

interface MergerProps {
  onBack: () => void;
}

export default function Merger({ onBack }: MergerProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<Uint8Array | null>(null);

  const handleMerge = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const merged = await mergeFiles(files);
      setResult(merged);
    } catch (error) {
      console.error(error);
      alert("Failed to merge PDFs. The files might be corrupted or encrypted.");
    } finally {
      setIsProcessing(false);
    }
  };

  const download = () => {
    if (!result) return;
    const blob = new Blob([result], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `merged-privacy-pdf-${Date.now()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
      <div className="flex items-center gap-4">
        <button 
          onClick={onBack}
          className="rounded-full p-2 text-slate-400 hover:bg-slate-100 transition-colors"
        >
          <ChevronLeft size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Merge PDF Files</h2>
          <p className="text-sm text-slate-500">Combine multiple documents into a single PDF.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <FileUpload files={files} setFiles={setFiles} />
          
          {files.length > 1 && !result && (
            <button
              onClick={handleMerge}
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-bold text-white shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 active:scale-95 disabled:bg-slate-300 disabled:shadow-none"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  Processing Documents...
                </>
              ) : (
                <>
                  <Combine size={24} />
                  Merge {files.length} Files
                </>
              )}
            </button>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="mb-4 font-bold text-slate-900">Merge Order</h3>
            <p className="text-xs text-slate-500 mb-4">Files will be merged in the order they appear on the left. You can re-upload to change order or use a drag-and-drop sort library if needed.</p>
            {files.length === 0 && (
              <div className="flex aspect-square flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-100 text-center">
                 <Combine size={40} className="text-slate-200 mb-2" />
                 <span className="text-xs font-bold text-slate-300 uppercase tracking-widest">No Files to Merge</span>
              </div>
            )}
          </div>

          {result && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="rounded-3xl bg-green-50 p-6 border border-green-100"
            >
              <div className="flex items-center gap-3 text-green-600 mb-6">
                <CheckCircle2 size={24} />
                <span className="font-bold">Merging Complete!</span>
              </div>
              <button
                onClick={download}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 font-bold text-white shadow-xl shadow-green-200 transition-all hover:bg-green-700"
              >
                <Download size={20} />
                Download Merged PDF
              </button>
              <button 
                onClick={() => {setResult(null); setFiles([]);}}
                className="mt-4 w-full text-sm font-bold text-slate-400 hover:text-slate-600"
              >
                Start Over
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
