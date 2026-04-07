
import React, { useState } from 'react';
import { Send, AlignLeft } from 'lucide-react';

interface TextInputProps {
  onSubmit: (text: string) => void;
  disabled: boolean;
}

const TextInput: React.FC<TextInputProps> = ({ onSubmit, disabled }) => {
  const [text, setText] = useState('');

  const handleSubmit = () => {
    if (text.trim().length < 5) {
      alert("Please enter at least a short sentence to proofread.");
      return;
    }
    onSubmit(text);
  };

  return (
    <div className="w-full max-w-2xl bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
      <div className="p-1 bg-slate-50 border-b border-slate-100 flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-2 text-slate-500">
          <AlignLeft className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">Paste your content</span>
        </div>
        <span className="text-xs text-slate-400">
          {text.length.toLocaleString()} characters
        </span>
      </div>
      
      <div className="p-6">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Paste your sentences or paragraphs here for instant proofreading..."
          className="w-full h-64 p-4 text-slate-700 bg-slate-50/50 rounded-xl border border-slate-100 focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50 outline-none transition-all resize-none placeholder:text-slate-400"
          disabled={disabled}
        />
        
        <button
          onClick={handleSubmit}
          disabled={disabled || !text.trim()}
          className="mt-6 flex items-center justify-center gap-2 w-full py-4 px-6 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold rounded-xl transition-all shadow-md hover:shadow-lg active:scale-95"
        >
          <Send className="w-5 h-5" />
          Proofread Now
        </button>
      </div>
    </div>
  );
};

export default TextInput;
