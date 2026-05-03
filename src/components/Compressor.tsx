/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, Maximize, Loader2, Download, Gauge, Sliders } from 'lucide-react';
import { motion } from 'motion/react';
import FileUpload from './FileUpload';
import { compressPdf } from '../lib/pdf-utils';
import { cn, formatBytes } from '../lib/utils';

interface CompressorProps {
  onBack: () => void;
}

export default function Compressor({ onBack }: CompressorProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [quality, setQuality] = useState(0.5); // Default medium quality
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Uint8Array | null>(null);

  const handleCompress = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setProgress(0);
    try {
      const compressed = await compressPdf(files[0], quality, (p) => setProgress(p));
      setResult(compressed);
    } catch (error) {
      console.error(error);
      alert("Compression failed. Some complex PDFs might not be compatible with browser-side re-encoding.");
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
    a.download = `compressed-privacy-pdf-${Date.now()}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const presets = [
    { label: 'Low', val: 0.2, desc: 'Smallest size, lower quality' },
    { label: 'Medium', val: 0.5, desc: 'Balanced' },
    { label: 'High', val: 0.8, desc: 'Best quality, larger size' },
  ];

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4 text-slate-900">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold">Compress PDF</h2>
          <p className="text-sm text-slate-500">Reduce your PDF's file size securely in your browser.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <FileUpload files={files} setFiles={setFiles} multiple={false} />
          
          {files.length > 0 && !result && (
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
              <div className="flex items-center gap-2 mb-2">
                <Sliders size={20} className="text-blue-600" />
                <h3 className="font-bold">Compression Level</h3>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                {presets.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => setQuality(p.val)}
                    className={cn(
                      "flex flex-col items-center justify-center gap-1 rounded-2xl border-2 p-4 transition-all",
                      quality === p.val 
                        ? "border-blue-500 bg-blue-50/50 shadow-md shadow-blue-100" 
                        : "border-slate-100 bg-white hover:border-slate-200"
                    )}
                  >
                    <span className={cn("font-bold text-sm", quality === p.val ? "text-blue-600" : "text-slate-600")}>
                      {p.label}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-slate-300 tracking-tighter">{p.desc}</span>
                  </button>
                ))}
              </div>

              <div className="pt-4">
                <button
                  onClick={handleCompress}
                  disabled={isProcessing}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 py-4 font-bold text-white shadow-xl shadow-blue-200 transition-all hover:bg-blue-700 disabled:bg-slate-300 disabled:shadow-none"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={24} className="animate-spin" />
                      Processing {Math.round(progress)}%
                    </>
                  ) : (
                    <>
                      <Maximize size={24} />
                      Compress PDF
                    </>
                  )}
                </button>
              </div>

              {isProcessing && (
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    className="bg-blue-600 h-full"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-3xl bg-blue-600 p-8 text-white shadow-xl">
             <Gauge size={40} className="mb-4 opacity-50 text-blue-200" />
             <h4 className="text-xl font-bold mb-2">How it works</h4>
             <p className="text-sm text-blue-100 leading-relaxed">
               Document text is preserved, but images are re-encoded at a lower bitrate to save space. Processing happens entirely in your browser's RAM.
             </p>
          </div>

          {result && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rounded-3xl bg-green-50 p-6 border border-green-100">
              <div className="mb-6">
                <h4 className="font-bold text-green-700">Compressed Successfully!</h4>
                <div className="mt-2 space-y-1">
                  <p className="text-sm text-slate-500">Original: {formatBytes(files[0].size)}</p>
                  <p className="font-bold text-sm text-green-600">New: {formatBytes(result.length)}</p>
                </div>
              </div>
              <button
                onClick={download}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 font-bold text-white shadow-xl shadow-green-200 transition-all hover:bg-green-700"
              >
                <Download size={20} />
                Download PDF
              </button>
              <button onClick={() => {setResult(null); setFiles([]);}} className="mt-4 w-full text-sm font-bold text-slate-400 hover:text-slate-600">
                Compress Another
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
