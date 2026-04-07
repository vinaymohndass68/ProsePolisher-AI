import React, { useCallback, useState } from 'react';
import { UploadCloud, FileType as FileIcon, X } from 'lucide-react';

interface FileUploaderProps {
  onFileSelect: (file: File) => void;
  disabled: boolean;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (!disabled) setIsDragging(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (disabled) return;

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  }, [disabled]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (disabled) return;
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      validateAndSetFile(file);
    }
  }, [disabled]);

  const validateAndSetFile = (file: File) => {
    const validTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword' // .doc
    ];

    if (validTypes.includes(file.type) || file.name.endsWith('.docx') || file.name.endsWith('.pdf')) {
      setSelectedFile(file);
      onFileSelect(file);
    } else {
      alert("Invalid file type. Please upload a PDF or Word (.docx) document.");
    }
  };

  const clearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    // Resetting parent state implies logic might need adjustment if parent relies solely on this, 
    // but here we primarily use this for the initial selection trigger.
    // In a full form, we'd notify parent to clear. 
    // For this flow, clearing just allows re-selection.
  };

  return (
    <div className="w-full max-w-xl">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative group cursor-pointer
          flex flex-col items-center justify-center
          w-full h-64 rounded-3xl border-2 border-dashed
          transition-all duration-300 ease-in-out
          ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50 border-slate-200' : 
            isDragging 
              ? 'border-indigo-500 bg-indigo-50 scale-[1.02] shadow-xl' 
              : 'border-slate-300 bg-white hover:border-indigo-400 hover:bg-slate-50 hover:shadow-md'
          }
        `}
      >
        <input
          type="file"
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
          onChange={handleFileInput}
          disabled={disabled}
          accept=".pdf,.docx,.doc"
        />

        {selectedFile ? (
            <div className="flex flex-col items-center animate-fade-in p-6 w-full">
                <div className="bg-indigo-100 p-4 rounded-full mb-4">
                    <FileIcon className="w-8 h-8 text-indigo-600" />
                </div>
                <p className="font-semibold text-slate-800 text-lg truncate max-w-[80%] mb-1">
                    {selectedFile.name}
                </p>
                <p className="text-sm text-slate-500 mb-6">
                    {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                </p>
                <div className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-full shadow-sm">
                    Processing...
                </div>
            </div>
        ) : (
            <div className="flex flex-col items-center text-center p-6 pointer-events-none">
                <div className={`
                    p-4 rounded-full mb-4 transition-colors duration-300
                    ${isDragging ? 'bg-indigo-200' : 'bg-slate-100 group-hover:bg-indigo-50'}
                `}>
                    <UploadCloud className={`
                        w-10 h-10 transition-colors duration-300
                        ${isDragging ? 'text-indigo-700' : 'text-slate-400 group-hover:text-indigo-500'}
                    `} />
                </div>
                <h3 className="text-xl font-semibold text-slate-700 mb-2">
                    {isDragging ? 'Drop it here!' : 'Upload your document'}
                </h3>
                <p className="text-slate-500 max-w-xs leading-relaxed">
                    Drag & drop your <span className="font-medium text-slate-700">Word</span> or <span className="font-medium text-slate-700">PDF</span> file here, or click to browse.
                </p>
            </div>
        )}
      </div>
      
      {!selectedFile && !disabled && (
          <div className="text-center mt-6 flex justify-center gap-8 text-sm text-slate-400">
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> .DOCX</span>
              <span className="flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-slate-300"></span> .PDF</span>
          </div>
      )}
    </div>
  );
};

export default FileUploader;
