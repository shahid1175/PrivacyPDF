/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ChevronLeft, FileText, Loader2, Copy, Download, CheckCircle2, ShieldAlert } from 'lucide-react';
import { motion } from 'motion/react';
import FileUpload from './FileUpload';
import { createWorker } from 'tesseract.js';
import * as pdfjs from 'pdfjs-dist';

interface OCRToolProps {
  onBack: () => void;
}

export default function OCRTool({ onBack }: OCRToolProps) {
  const [files, setFiles] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('');
  const [extractedText, setExtractedText] = useState('');

  const handleOCR = async () => {
    if (files.length === 0) return;
    setIsProcessing(true);
    setProgress(0);
    setExtractedText('');
    
    // Tesseract worker configuration
    const worker = await createWorker('eng', 1, {
      logger: m => {
        if (m.status === 'recognizing text') {
          setProgress(m.progress * 100);
        }
        setStatus(m.status);
      }
    });

    try {
      const arrayBuffer = await files[0].arrayBuffer();
      const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
      const pdf = await loadingTask.promise;
      const numPages = pdf.numPages;
      
      let fullText = '';
      
      for (let i = 1; i <= numPages; i++) {
        setStatus(`Rendering page ${i} of ${numPages}`);
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 2 });
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;
        canvas.height = viewport.height;
        canvas.width = viewport.width;
        
        await page.render({ canvasContext: context, viewport }).promise;
        
        setStatus(`OCR processing page ${i}...`);
        const { data: { text } } = await worker.recognize(canvas);
        fullText += `--- Page ${i} ---\n${text}\n\n`;
        setProgress((i / numPages) * 100);
      }
      
      setExtractedText(fullText);
    } catch (error) {
      console.error(error);
      alert("OCR failed. This could be due to memory limits for large PDFs in the browser.");
    } finally {
      await worker.terminate();
      setIsProcessing(false);
      setStatus('');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(extractedText);
    alert("Text copied to clipboard!");
  };

  const downloadTxt = () => {
    const blob = new Blob([extractedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ocr-extracted-text-${Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-right-4">
      <div className="flex items-center gap-4">
        <button onClick={onBack} className="rounded-full p-2 text-slate-400 hover:bg-slate-100 transition-colors">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h2 className="text-2xl font-bold">OCR PDF</h2>
          <p className="text-sm text-slate-500">Extract text from scanned PDF documents locally.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <FileUpload files={files} setFiles={setFiles} multiple={false} />
          
          {files.length > 0 && !extractedText && (
            <button
              onClick={handleOCR}
              disabled={isProcessing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber-500 py-4 font-bold text-white shadow-xl shadow-amber-100 transition-all hover:bg-amber-600 disabled:bg-slate-300 disabled:shadow-none"
            >
              {isProcessing ? (
                <>
                  <Loader2 size={24} className="animate-spin" />
                  {status || 'Initializing OCR...'}
                </>
              ) : (
                <>
                  <FileText size={24} />
                  Start Text Extraction
                </>
              )}
            </button>
          )}

          {isProcessing && (
            <div className="space-y-2">
              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="bg-amber-500 h-full"
                />
              </div>
              <p className="text-center text-xs font-bold text-slate-400 tracking-widest uppercase">{Math.round(progress)}% Processed</p>
            </div>
          )}

          {extractedText && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
               <div className="flex items-center justify-between">
                 <h3 className="font-bold text-slate-700 flex items-center gap-2">
                   <CheckCircle2 size={18} className="text-green-500" />
                   Extracted Text
                 </h3>
                 <div className="flex gap-2">
                    <button onClick={copyToClipboard} className="flex items-center gap-2 rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-600 hover:bg-slate-50">
                      <Copy size={14} /> Copy
                    </button>
                    <button onClick={downloadTxt} className="flex items-center gap-2 rounded-xl bg-blue-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-blue-700">
                      <Download size={14} /> Download .txt
                    </button>
                 </div>
               </div>
               <div className="max-h-[500px] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                 <pre className="whitespace-pre-wrap text-sm font-sans text-slate-600 leading-relaxed">
                   {extractedText}
                 </pre>
               </div>
               <button onClick={() => {setExtractedText(''); setFiles([]);}} className="w-full text-sm font-bold text-slate-400 hover:text-slate-600">
                 Clear & Start Again
               </button>
            </motion.div>
          )}
        </div>

        <div className="space-y-6">
           <div className="rounded-3xl border border-amber-100 bg-amber-50 p-6 text-amber-900 shadow-sm">
             <ShieldAlert size={32} className="mb-4 text-amber-500" />
             <h4 className="font-bold mb-2">Private OCR</h4>
             <p className="text-sm leading-relaxed opacity-80">
               Tesseract.js downloads the engine and language data (approx 10-20MB) to your browser once. Recognition happens entirely 100% on your machine.
             </p>
           </div>
           
           <div className="rounded-3xl border border-slate-200 bg-white p-6 text-slate-500 italic text-sm">
             "Excellent for sensitive business documents, receipts, or personal identity scans."
           </div>
        </div>
      </div>
    </div>
  );
}
