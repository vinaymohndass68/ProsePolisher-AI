import React from 'react';
import { Download, FileCheck, RefreshCw, ArrowRight, FileText } from 'lucide-react';
import { ProcessedDocument } from '../types';

interface ResultCardProps {
  processedDoc: ProcessedDocument;
  onDownload: () => void;
  onReset: () => void;
}

const ResultCard: React.FC<ResultCardProps> = ({ processedDoc, onDownload, onReset }) => {
  return (
    <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden animate-fade-in">
      <div className="bg-green-600 px-6 py-8 text-center text-white">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm mb-4">
          <FileCheck className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">Proofreading Complete!</h2>
        <p className="text-green-100">Your document has been polished and is ready.</p>
      </div>

      <div className="p-8">
        <div className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-xl mb-8">
            <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                <FileText className="w-6 h-6 text-indigo-500" />
            </div>
            <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-500">Source File</p>
                <p className="text-slate-900 font-semibold truncate">{processedDoc.fileName}</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-slate-400">
                <ArrowRight className="w-4 h-4" />
                <span className="text-xs font-medium uppercase tracking-wider">Corrected</span>
            </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button
            onClick={onDownload}
            className="flex items-center justify-center gap-2 w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
          >
            <Download className="w-5 h-5" />
            Download Word Doc
          </button>
          
          <button
            onClick={onReset}
            className="flex items-center justify-center gap-2 w-full py-4 px-6 bg-white border-2 border-slate-200 text-slate-600 font-semibold rounded-xl hover:border-slate-300 hover:bg-slate-50 transition-all"
          >
            <RefreshCw className="w-5 h-5" />
            Process Another
          </button>
        </div>
        
        <p className="text-center text-xs text-slate-400 mt-6">
          Note: The generated file contains the corrected text. Complex formatting (images, tables) from the original may be simplified.
        </p>
      </div>
    </div>
  );
};

export default ResultCard;
