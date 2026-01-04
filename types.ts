
export interface VocabWord {
  word: string;
  definition: string;
  example: string;
}

export interface AnalysisResult {
  translation: string;
  vocabulary: VocabWord[];
}

export interface MemoryAidItem {
  prefix: string;
  word: string;
  meaning: string;
}

export interface MemoryAid {
  root: string; // The common suffix, e.g., "ark"
  items: MemoryAidItem[]; // List of words, e.g., Lark, Dark
  mnemonic: string; // The memory sentence
}

export enum LoadingState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  GENERATING_AUDIO = 'GENERATING_AUDIO',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR'
}

export interface AudioState {
  isPlaying: boolean;
  hasAudio: boolean;
  audioBuffer: AudioBuffer | null;
}
