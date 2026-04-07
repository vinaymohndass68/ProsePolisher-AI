
import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import FileUploader from './components/FileUploader';
import TextInput from './components/TextInput';
import ProcessingStatus from './components/ProcessingStatus';
import ResultCard from './components/ResultCard';
import { parseDocument } from './services/documentParser';
import { proofreadText } from './services/geminiService';
import { generateAndSaveWordDoc } from './services/documentWriter';
import { AppStatus, ProcessedDocument } from './types';
import { KeyRound, FileUp, Type } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [processedDoc, setProcessedDoc] = useState<ProcessedDocument | null>(null);
  const [isApiKeySet, setIsApiKeySet] = useState<boolean>(false);
  const [inputMode, setInputMode] = useState<'file' | 'text'>('file');

  // Auto-scroll to top when status changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [status]);

  // Check for API Key on mount
  useEffect(() => {
    const checkKey = async () => {
      if (window.aistudio && window.aistudio.hasSelectedApiKey) {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        setIsApiKeySet(hasKey);
      } else {
        // Fallback for environments without aistudio
        setIsApiKeySet(true);
      }
    };
    checkKey();
  }, []);

  const handleConnectApiKey = async () => {
    if (window.aistudio) {
      try {
        await window.aistudio.openSelectKey();
        setIsApiKeySet(true);
        // Reset error state if we were in one
        if (status === AppStatus.ERROR) {
          handleReset();
        }
      } catch (e) {
        console.error("Failed to select key:", e);
      }
    }
  };

  const processText = async (originalText: string, fileName: string) => {
    try {
      // Step 2: Proofread with Gemini
      setStatus(AppStatus.PROOFREADING);
      const correctedText = await proofreadText(originalText);

      // Step 3: Prepare data
      setStatus(AppStatus.GENERATING);
      
      await new Promise(resolve => setTimeout(resolve, 800));

      setProcessedDoc({
        originalText,
        correctedText,
        fileName: fileName
      });

      setStatus(AppStatus.COMPLETED);

    } catch (err: any) {
      console.error(err);
      let msg = err.message || "An unexpected error occurred.";
      
      if (msg.includes("403") || msg.includes("permission") || msg.includes("PERMISSION_DENIED")) {
        msg = "Access denied. Please select a valid API Key with Gemini access.";
        setIsApiKeySet(false);
      }
      
      setErrorMsg(msg);
      setStatus(AppStatus.ERROR);
    }
  };

  const handleFileSelect = async (file: File) => {
    try {
      setStatus(AppStatus.PARSING);
      setErrorMsg('');

      const originalText = await parseDocument(file);
      
      if (!originalText || originalText.length < 5) {
        throw new Error("Could not extract enough text from the file. It might be empty or image-based.");
      }

      await processText(originalText, file.name);
    } catch (err: any) {
      setErrorMsg(err.message || "Parsing failed.");
      setStatus(AppStatus.ERROR);
    }
  };

  const handleTextSubmit = async (text: string) => {
    setStatus(AppStatus.PARSING); // Instant skip logic handled by sequential state updates
    setErrorMsg('');
    await processText(text, "pasted_content.docx");
  };

  const handleDownload = async () => {
    if (processedDoc) {
      try {
        await generateAndSaveWordDoc(processedDoc.correctedText, processedDoc.fileName);
      } catch (e) {
        alert("Failed to save the document.");
      }
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setProcessedDoc(null);
    setErrorMsg('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header />

      <main className="flex-grow flex flex-col items-center justify-center p-4 sm:p-8">
        
        {/* API Key Connect Screen */}
        {!isApiKeySet && status === AppStatus.IDLE && (
           <div className="w-full max-w-lg flex flex-col items-center animate-fade-in text-center p-8 bg-white rounded-2xl border border-slate-200 shadow-sm">
             <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mb-6">
                <KeyRound className="w-8 h-8 text-indigo-600" />
             </div>
             <h2 className="text-2xl font-bold text-slate-900 mb-2">Connect Google AI</h2>
             <p className="text-slate-500 mb-8">
               To start proofreading your documents, please connect your Gemini API key.
             </p>
             <button 
               onClick={handleConnectApiKey}
               className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
             >
               Select API Key
             </button>
           </div>
        )}

        {/* Main App Content */}
        {isApiKeySet && status === AppStatus.IDLE && (
          <div className="w-full max-w-4xl flex flex-col items-center animate-fade-in-up">
            <div className="text-center mb-10 max-w-2xl">
              <h2 className="text-4xl sm:text-5xl font-extrabold text-slate-900 mb-6 tracking-tight leading-tight">
                Polished writing, <br/>
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-violet-600">
                  effortlessly delivered.
                </span>
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                Correct spelling, grammar, and improve flow instantly. Upload a document or just paste your text below.
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="flex p-1 bg-slate-200/50 rounded-2xl mb-8 w-full max-w-sm">
              <button
                onClick={() => setInputMode('file')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
                  inputMode === 'file' 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <FileUp className="w-4 h-4" />
                Upload File
              </button>
              <button
                onClick={() => setInputMode('text')}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold transition-all ${
                  inputMode === 'text' 
                    ? 'bg-white text-indigo-600 shadow-sm' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                <Type className="w-4 h-4" />
                Paste Text
              </button>
            </div>
            
            {inputMode === 'file' ? (
              <FileUploader onFileSelect={handleFileSelect} disabled={false} />
            ) : (
              <TextInput onSubmit={handleTextSubmit} disabled={false} />
            )}
            
            {/* Features Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-16 w-full opacity-80">
                <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center mb-4 text-blue-600 font-bold">1</div>
                    <h3 className="font-semibold text-slate-900 mb-2">Input Content</h3>
                    <p className="text-sm text-slate-500">Upload PDF/Word or paste text directly.</p>
                </div>
                <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center mb-4 text-indigo-600 font-bold">2</div>
                    <h3 className="font-semibold text-slate-900 mb-2">AI Correction</h3>
                    <p className="text-sm text-slate-500">Gemini 2.5 polishes your grammar and structure.</p>
                </div>
                <div className="p-6 bg-white rounded-2xl border border-slate-100 shadow-sm">
                    <div className="w-10 h-10 bg-violet-100 rounded-lg flex items-center justify-center mb-4 text-violet-600 font-bold">3</div>
                    <h3 className="font-semibold text-slate-900 mb-2">Export Result</h3>
                    <p className="text-sm text-slate-500">Download a formatted Word document.</p>
                </div>
            </div>
          </div>
        )}

        {(status !== AppStatus.IDLE && status !== AppStatus.COMPLETED) && (
          <div className="flex flex-col items-center justify-center w-full min-h-[50vh]">
             <ProcessingStatus 
               status={status} 
               errorMessage={errorMsg} 
               onReset={!isApiKeySet ? handleConnectApiKey : handleReset} 
             />
          </div>
        )}

        {status === AppStatus.COMPLETED && processedDoc && (
          <div className="flex flex-col items-center justify-center w-full min-h-[50vh]">
            <ResultCard 
                processedDoc={processedDoc} 
                onDownload={handleDownload}
                onReset={handleReset}
            />
          </div>
        )}

      </main>

      <footer className="bg-white border-t border-slate-200 py-6 mt-auto">
        <div className="max-w-5xl mx-auto px-4 text-center text-slate-400 text-sm">
          <p>© {new Date().getFullYear()} ProsePolisher AI. Built with React & Gemini.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;
