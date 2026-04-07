import React from 'react';
import { Loader2, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import { AppStatus } from '../types';

interface ProcessingStatusProps {
  status: AppStatus;
  errorMessage?: string;
  onReset: () => void;
}

const ProcessingStatus: React.FC<ProcessingStatusProps> = ({ status, errorMessage, onReset }) => {
  if (status === AppStatus.IDLE) return null;

  const renderStep = (
    stepStatus: AppStatus,
    targetStatus: AppStatus[],
    label: string,
    description: string
  ) => {
    // If the current status is the step itself, it's active.
    // If the current status is in the 'done' list relative to this step, it's completed.
    
    const isCompleted = targetStatus.indexOf(stepStatus) > targetStatus.indexOf(targetStatus.find(s => s === AppStatus.COMPLETED) ? AppStatus.COMPLETED : AppStatus.ERROR); 
    // Simplified logic: 
    // We can just check specific states
    
    let state = 'waiting'; // waiting, active, completed
    
    const order = [AppStatus.PARSING, AppStatus.PROOFREADING, AppStatus.GENERATING, AppStatus.COMPLETED];
    const currentIndex = order.indexOf(stepStatus);
    const targetIndex = order.indexOf(targetStatus[0]); // Using first element as identifier for the step group

    if (stepStatus === AppStatus.ERROR) {
        state = 'error'; // Logic handled by parent primarily, but good to know
    } else if (stepStatus === AppStatus.COMPLETED) {
        state = 'completed';
    } else if (currentIndex > targetIndex) {
        state = 'completed';
    } else if (currentIndex === targetIndex) {
        state = 'active';
    }

    // Override for simple linear progression
    if (label === 'Extracting Text' && (stepStatus === AppStatus.PROOFREADING || stepStatus === AppStatus.GENERATING || stepStatus === AppStatus.COMPLETED)) state = 'completed';
    if (label === 'Extracting Text' && stepStatus === AppStatus.PARSING) state = 'active';

    if (label === 'AI Proofreading' && (stepStatus === AppStatus.GENERATING || stepStatus === AppStatus.COMPLETED)) state = 'completed';
    if (label === 'AI Proofreading' && stepStatus === AppStatus.PROOFREADING) state = 'active';

    if (label === 'Preparing Document' && stepStatus === AppStatus.COMPLETED) state = 'completed';
    if (label === 'Preparing Document' && stepStatus === AppStatus.GENERATING) state = 'active';

    return (
      <div className={`flex flex-col items-center text-center p-4 rounded-xl border w-full sm:w-1/3 transition-all duration-300 ${
        state === 'active' ? 'bg-indigo-50 border-indigo-200 scale-105 shadow-sm' : 
        state === 'completed' ? 'bg-green-50 border-green-200 opacity-70' : 
        'bg-white border-slate-100 opacity-50'
      }`}>
        <div className="mb-3">
          {state === 'active' ? (
            <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
          ) : state === 'completed' ? (
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          ) : (
            <div className="w-8 h-8 rounded-full border-2 border-slate-200 bg-slate-50" />
          )}
        </div>
        <h3 className={`font-semibold ${state === 'active' ? 'text-indigo-900' : state === 'completed' ? 'text-green-900' : 'text-slate-400'}`}>
            {label}
        </h3>
        <p className="text-xs text-slate-500 mt-1">{description}</p>
      </div>
    );
  };

  if (status === AppStatus.ERROR) {
    return (
      <div className="w-full max-w-2xl bg-red-50 border border-red-200 rounded-2xl p-8 text-center animate-fade-in">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-xl font-bold text-red-900 mb-2">Something went wrong</h2>
        <p className="text-red-700 mb-6">{errorMessage || "An unknown error occurred."}</p>
        <button 
          onClick={onReset}
          className="px-6 py-2 bg-white border border-red-300 text-red-700 font-medium rounded-lg hover:bg-red-50 transition-colors shadow-sm"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="w-full max-w-4xl space-y-8 animate-fade-in">
       <div className="flex flex-col sm:flex-row gap-4 justify-between">
          {renderStep(status, [AppStatus.PARSING], 'Extracting Text', 'Reading your document')}
          {renderStep(status, [AppStatus.PROOFREADING], 'AI Proofreading', 'Gemini is fixing errors')}
          {renderStep(status, [AppStatus.GENERATING], 'Preparing Document', 'Creating Word file')}
       </div>
       
       <div className="text-center">
         <p className="text-slate-500 text-sm animate-pulse">
            This might take a few moments depending on the file size...
         </p>
       </div>
    </div>
  );
};

export default ProcessingStatus;
