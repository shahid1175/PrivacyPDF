/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Combine, 
  Scissors, 
  Maximize, 
  ShieldCheck, 
  Lock, 
  Zap, 
  HelpCircle,
  ChevronRight,
  ArrowRight,
  Github,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { cn } from './lib/utils';
import Merger from './components/Merger';
import Splitter from './components/Splitter';
import Compressor from './components/Compressor';
import OCRTool from './components/OCRTool';

type ToolType = 'home' | 'merge' | 'split' | 'compress' | 'ocr';

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolType>('home');

  const tools = [
    {
      id: 'compress',
      name: 'Compress PDF',
      description: 'Reduce file size while keeping quality. Full privacy, no uploads.',
      icon: Maximize,
      color: 'bg-blue-500',
      shadow: 'shadow-blue-200',
    },
    {
      id: 'merge',
      name: 'Merge PDF',
      description: 'Combine multiple PDF files into one easily.',
      icon: Combine,
      color: 'bg-purple-500',
      shadow: 'shadow-purple-200',
    },
    {
      id: 'split',
      name: 'Split PDF',
      description: 'Extract pages or split a PDF into separate files.',
      icon: Scissors,
      color: 'bg-pink-500',
      shadow: 'shadow-pink-200',
    },
    {
      id: 'ocr',
      name: 'OCR PDF',
      description: 'Convert scanned PDFs to searchable, selectable text.',
      icon: FileText,
      color: 'bg-amber-500',
      shadow: 'shadow-amber-200',
    }
  ];

  const renderTool = () => {
    switch (activeTool) {
      case 'merge': return <Merger onBack={() => setActiveTool('home')} />;
      case 'split': return <Splitter onBack={() => setActiveTool('home')} />;
      case 'compress': return <Compressor onBack={() => setActiveTool('home')} />;
      case 'ocr': return <OCRTool onBack={() => setActiveTool('home')} />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-100">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div 
            className="flex cursor-pointer items-center gap-2" 
            onClick={() => setActiveTool('home')}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-lg">
              <ShieldCheck size={24} />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Privacy<span className="text-blue-600">PDF</span>
            </h1>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => setActiveTool('home')}
              className={cn(
                "text-sm font-medium transition-colors hover:text-blue-600",
                activeTool === 'home' ? "text-blue-600" : "text-slate-600"
              )}
            >
              Tools
            </button>
            <a href="#about" className="text-sm font-medium text-slate-600 transition-colors hover:text-blue-600">
              Why Privacy?
            </a>
            <div className="h-4 w-px bg-slate-200" />
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-slate-400">
              <Lock size={14} className="text-green-500" />
              100% Client-Side
            </div>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <AnimatePresence mode="wait">
          {activeTool === 'home' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-16"
            >
              {/* Hero */}
              <div className="text-center space-y-6">
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="inline-flex items-center gap-2 rounded-full border border-blue-100 bg-blue-50 px-4 py-1.5 text-sm font-medium text-blue-700"
                >
                  <Zap size={14} className="fill-current" />
                  <span>No Uploads. No Limits. No Costs.</span>
                </motion.div>
                <h2 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
                  The PDF Tool That <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">Respects Your Privacy</span>
                </h2>
                <p className="mx-auto max-w-2xl text-lg text-slate-600">
                  Securely process your sensitive documents directly in your browser. Files never leave your computer, ensuring absolute confidentiality.
                </p>
              </div>

              {/* Tool Grid */}
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {tools.map((tool, index) => (
                  <motion.button
                    key={tool.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 * index }}
                    onClick={() => setActiveTool(tool.id as ToolType)}
                    className={cn(
                      "group relative flex flex-col items-start rounded-3xl border border-slate-200 bg-white p-8 text-left transition-all duration-300 hover:border-blue-300 hover:shadow-2xl hover:shadow-blue-100",
                      tool.shadow
                    )}
                  >
                    <div className={cn(
                      "mb-6 flex h-14 w-14 items-center justify-center rounded-2xl text-white transition-transform duration-300 group-hover:scale-110",
                      tool.color
                    )}>
                      <tool.icon size={28} />
                    </div>
                    <h3 className="mb-2 text-xl font-bold text-slate-900">{tool.name}</h3>
                    <p className="text-sm leading-relaxed text-slate-500">
                      {tool.description}
                    </p>
                    <div className="mt-6 flex items-center gap-2 font-semibold text-blue-600 opacity-0 transition-opacity group-hover:opacity-100">
                      Get Started <ArrowRight size={16} />
                    </div>
                  </motion.button>
                ))}
              </div>

              {/* Privacy Comparison */}
              <section id="about" className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-12">
                <div className="grid gap-12 lg:grid-cols-2">
                  <div className="space-y-6">
                    <h3 className="text-3xl font-bold text-slate-900">Why Privacy Matters?</h3>
                    <p className="text-lg text-slate-600">
                      Most online PDF tools upload your files to their servers temporarily. This compromises your private data, especially for bank statements, IDs, and contracts.
                    </p>
                    <div className="space-y-4">
                      <div className="flex gap-4">
                        <div className="mt-1 h-6 w-6 shrink-0 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                          <CheckCircle2 size={16} />
                        </div>
                        <div>
                          <p className="font-bold">Zero Data Leakage</p>
                          <p className="text-sm text-slate-500">Processing happens in your browser RAM. Nothing is stored.</p>
                        </div>
                      </div>
                      <div className="flex gap-4">
                        <div className="mt-1 h-6 w-6 shrink-0 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                          <CheckCircle2 size={16} />
                        </div>
                        <div>
                          <p className="font-bold">No Limits</p>
                          <p className="text-sm text-slate-500">No account required. Process unlimited files of any size.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="relative overflow-hidden rounded-2xl bg-slate-100 p-8">
                     <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full bg-blue-100 opacity-50 blur-3xl" />
                     <div className="relative space-y-4">
                        <div className="flex items-center justify-between rounded-lg bg-white p-4 shadow-sm border border-red-100">
                          <span className="text-sm font-medium text-slate-600">Traditional Tools</span>
                          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-bold text-red-600 uppercase tracking-tighter">Uploads File</span>
                        </div>
                        <div className="flex items-center justify-between rounded-lg bg-indigo-600 p-4 shadow-xl border-t border-indigo-400">
                          <span className="text-sm font-bold text-white">PrivacyPDF</span>
                          <span className="rounded-full bg-green-400 px-2 py-0.5 text-xs font-bold text-white uppercase tracking-tighter">Stay Local</span>
                        </div>
                        <div className="flex items-center justify-center pt-8">
                          <div className="flex flex-col items-center text-center">
                            <div className="mb-2 h-12 w-12 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                               <ShieldCheck size={24} />
                            </div>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">End-to-End Local</span>
                          </div>
                        </div>
                     </div>
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="tool"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderTool()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="border-t border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
          <div className="flex flex-col items-center gap-6">
            <div className="flex items-center gap-2 opacity-50">
              <ShieldCheck size={20} />
              <span className="text-sm font-bold tracking-tight">PrivacyPDF</span>
            </div>
            <p className="max-w-md text-sm text-slate-400">
              A commitment to open, secure, and private document processing. Your data is your property.
            </p>
            <div className="flex gap-4">
              <button className="text-slate-400 hover:text-blue-600 transition-colors">
                <Github size={20} />
              </button>
              <button className="text-slate-400 hover:text-blue-600 transition-colors">
                <HelpCircle size={20} />
              </button>
            </div>
            <p className="text-xs text-slate-300">© 2024 PrivacyPDF Toolkit. Built with client-side security first.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
