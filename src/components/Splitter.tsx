/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, Scissors, Loader2, Download, Plus, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import FileUpload from './FileUpload';
import { splitFile } from '../lib/pdf-utils';

interface SplitterProps {
  onBack: () => void;
}

export default function Splitter({ onBack }: SplitterProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [ranges, setRanges] = useState<{ start: number, end: number }[]>([{ start: 1, end: 1 }]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [results, setResults] = useState<Uint8Array[]>([]);

  const handleSplit = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    try {
      const splitPdfs = await splitFile(files[0], ranges);
      setResults(splitPdfs);
    } catch (error) {
      console.error(error);
      alert("Failed to split PDF. Ensure the page ranges are valid.");
    } finally {
      setIsProcessing(false);
    }
  };

  const addRange = () => {
    setRanges([...ranges, { start: 1, end: 1 }]);
  };

  const removeRange = (idx: number) => {
    setRanges(ranges.filter((_, i) => i !== idx));
  };

  const updateRange = (idx: number, field: 'start' | 'end', val: number) => {
    const newRanges = [...ranges];
    newRanges[idx][field] = val;
    setRanges(newRanges);
  };

  const downloadAll = () => {
    results.forEach((data, index) => {
      const blob = new Blob([data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `split-part-${index + 1}-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Split PDF</h2>
          <p className="text-sm text-slate-500">Extract specific pages or ranges into new documents.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <FileUpload files={files} setFiles={setFiles} multiple={false} />
          
          {files.length > 0 && results.length === 0 && (
            <div className="space-y-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Define Page Ranges</h3>
                <button 
                  onClick={addRange}
                  className="flex items-center gap-2 text-sm font-bold text-blue-600 hover:text-blue-700"
                >
                  <Plus size={16} /> Add Range
                </button>
              </div>
              
              <div className="space-y-3">
                {ranges.map((range, idx) => (
                  <div key={idx} className="flex items-center gap-4 animate-in slide-in-from-left-2 transition-all">
                    <div className="flex flex-1 items-center gap-2">
                       <span className="text-xs font-bold text-slate-400 uppercase w-12">From</span>
                       <input 
                         type="number" 
                         value={range.start} 
                         min={1}
                         onChange={(e) => updateRange(idx, 'start', parseInt(e.target.value) || 1)}
                         className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-blue-400 focus:outline-none"
                       />
                    </div>
                    <div className="flex flex-1 items-center gap-2">
                       <span className="text-xs font-bold text-slate-400 uppercase w-12">To</span>
                       <input 
                         type="number" 
                         value={range.end} 
                         min={range.start}
                         onChange={(e) => updateRange(idx, 'end', parseInt(e.target.value) || 1)}
                         className="w-full rounded-xl border border-slate-200 px-4 py-2 text-sm focus:border-blue-400 focus:outline-none"
                       />
                    </div>
                    {ranges.length > 1 && (
                      <button onClick={() => removeRange(idx)} className="p-2 text-slate-300 hover:text-red-500">
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <button
                onClick={handleSplit}
                disabled={isProcessing}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-pink-500 py-4 font-bold text-white shadow-xl shadow-pink-100 transition-all hover:bg-pink-600 active:scale-95 disabled:bg-slate-300 disabled:shadow-none"
              >
                {isProcessing ? (
                  <>
                    <Loader2 size={24} className="animate-spin" />
                    Splitting...
                  </>
                ) : (
                  <>
                    <Scissors size={24} />
                    Extract {ranges.length} Documents
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        <div>
          {results.length > 0 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="rounded-3xl bg-green-50 p-6 border border-green-100">
              <h3 className="mb-4 font-bold text-green-700">Split Successful!</h3>
              <p className="text-sm text-green-600 mb-6">{results.length} documents generated locally.</p>
              <button
                onClick={downloadAll}
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-green-600 py-4 font-bold text-white shadow-xl shadow-green-200 transition-all hover:bg-green-700"
              >
                <Download size={20} />
                Download Files
              </button>
              <button onClick={() => {setResults([]); setFiles([]);}} className="mt-4 w-full text-sm font-bold text-slate-400 hover:text-slate-600">
                Process Another
              </button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
