export enum AppStatus {
  IDLE = 'IDLE',
  PARSING = 'PARSING',
  PROOFREADING = 'PROOFREADING',
  GENERATING = 'GENERATING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}

export interface ProcessedDocument {
  originalText: string;
  correctedText: string;
  fileName: string;
}

export interface ProcessingError {
  message: string;
  details?: string;
}

export enum FileType {
  PDF = 'application/pdf',
  DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  DOC = 'application/msword',
}

declare global {
  interface AIStudio {
    hasSelectedApiKey: () => Promise<boolean>;
    openSelectKey: () => Promise<void>;
  }
}