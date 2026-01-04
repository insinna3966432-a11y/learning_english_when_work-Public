
import React, { useState, useCallback, useRef, useEffect } from 'react';
import { analyzeText, generateSpeech, generateMemoryAid } from './services/geminiService';
import { AnalysisResult, LoadingState, VocabWord, MemoryAid } from './types';
import { VocabCard } from './components/VocabCard';
import { AudioPlayer } from './components/AudioPlayer';
import { 
  Languages, 
  Sparkles, 
  BookOpen, 
  ArrowRight, 
  Eraser, 
  Search,
  MessageSquareQuote
} from 'lucide-react';
import { decodeBase64, decodeAudioData } from './utils/audioUtils';

// Declare chrome global for extension APIs
declare const chrome: any;

const App: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loadingState, setLoadingState] = useState<LoadingState>(LoadingState.IDLE);
  const [audioData, setAudioData] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  // Track which word is currently loading audio
  const [playingWord, setPlayingWord] = useState<string | null>(null);

  // Separate audio player for vocab words
  const vocabAudioContextRef = useRef<AudioContext | null>(null);

  // Function to run analysis (extracted for reuse)
  const runAnalysis = useCallback(async (text: string) => {
    if (!text.trim()) return;
    
    setInputText(text);
    setLoadingState(LoadingState.ANALYZING);
    setError(null);
    setResult(null);
    setAudioData(null);

    try {
      // Step 1: Translate and Extract Vocab
      const analysis = await analyzeText(text);
      setResult(analysis);
      
      // Step 2: Generate Audio
      setLoadingState(LoadingState.GENERATING_AUDIO);
      const audio = await generateSpeech(text);
      setAudioData(audio);

      setLoadingState(LoadingState.COMPLETED);
    } catch (err) {
      console.error(err);
      setError("An error occurred while processing your request. Please check your API key and try again.");
      setLoadingState(LoadingState.ERROR);
    }
  }, []);

  // Initialize: Check for pending text from Context Menu OR Active Tab selection
  useEffect(() => {
    const checkSelection = async () => {
      // 1. Check if we have text from Context Menu (stored in background.js)
      if (chrome?.storage?.local) {
        const data = await chrome.storage.local.get('pendingText');
        if (data.pendingText) {
          await chrome.storage.local.remove('pendingText'); // Clear it so we don't re-analyze on refresh
          runAnalysis(data.pendingText);
          return;
        }
      }

      // 2. If no context menu text, try to grab selection from the active tab directly
      // This handles the case where user selects text then clicks the extension icon
      if (chrome?.tabs && chrome?.scripting) {
        try {
          const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
          if (tab?.id) {
            const results = await chrome.scripting.executeScript({
              target: { tabId: tab.id },
              func: () => window.getSelection()?.toString() || ''
            });
            
            const selectedText = results[0]?.result;
            if (selectedText && selectedText.trim().length > 0) {
              runAnalysis(selectedText);
            }
          }
        } catch (e) {
          console.log("Could not access tab selection (restricted page or dev mode)", e);
        }
      }
    };

    checkSelection();
  }, [runAnalysis]);

  const playWordAudio = useCallback(async (word: string) => {
    if (playingWord) return; // Prevent multiple clicks

    try {
      setPlayingWord(word);
      
      if (!vocabAudioContextRef.current) {
        vocabAudioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      }

      if (vocabAudioContextRef.current.state === 'suspended') {
        await vocabAudioContextRef.current.resume();
      }

      // Find the specific vocabulary item to get the full context
      const vocabItem = result?.vocabulary.find(v => v.word === word);
      
      // Construct the full text to speak: Word -> Definition -> Example
      const textToSpeak = vocabItem 
        ? `${vocabItem.word}. ${vocabItem.definition}. Example: ${vocabItem.example}`
        : word;

      // We generate specific audio for this word on demand
      const wordAudioBase64 = await generateSpeech(textToSpeak);
      const rawBytes = decodeBase64(wordAudioBase64);
      const buffer = await decodeAudioData(rawBytes, vocabAudioContextRef.current);
      
      const source = vocabAudioContextRef.current.createBufferSource();
      source.buffer = buffer;
      source.connect(vocabAudioContextRef.current.destination);
      
      source.onended = () => {
        setPlayingWord(null);
      };

      source.start();

    } catch (e) {
      console.error("Failed to play word audio", e);
      setPlayingWord(null);
    }
  }, [playingWord, result]);

  // Handle memory aid generation request from VocabCard
  const handleGenerateMemory = useCallback(async (word: string): Promise<MemoryAid> => {
    return await generateMemoryAid(word);
  }, []);

  return (
    <div className="flex h-full w-full bg-slate-50 overflow-hidden">
      
      {/* Sidebar - Hidden in sidepanel/mobile view */}
      <div className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 h-full">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-indigo-600">
            <Languages className="w-8 h-8" />
            <span className="font-bold text-xl tracking-tight">LingoLens</span>
          </div>
          <p className="text-xs text-slate-400 mt-2">AI-Powered Language Assistant</p>
        </div>
        
        <div className="p-4 space-y-2">
          <div className="flex items-center gap-3 px-4 py-3 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium">
            <Search className="w-4 h-4" />
            Translator
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        
        {/* Header - Visible in popup/sidepanel */}
        <div className="p-3 bg-white border-b border-slate-200 flex items-center justify-between shadow-sm z-10 sticky top-0">
           <div className="flex items-center gap-2">
             <Languages className="w-5 h-5 text-indigo-600" />
             <span className="font-bold text-base text-slate-800">LingoLens</span>
           </div>
           {/* Mini indicator */}
           <div className="flex items-center gap-2">
             <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider">Side Panel</span>
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" title="System Ready"></div>
           </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* Input Section */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-1">
            <textarea 
              className="w-full h-24 p-3 resize-none outline-none text-slate-700 text-base placeholder:text-slate-300 bg-transparent rounded-lg"
              placeholder="Select text on any webpage and right-click to translate, or paste here..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            <div className="flex items-center justify-between px-3 pb-3">
               <button 
                  onClick={() => setInputText('')}
                  className="text-slate-400 hover:text-slate-600 text-xs flex items-center gap-1 transition-colors"
                  disabled={!inputText}
                >
                  <Eraser className="w-3 h-3" />
                  Clear
               </button>
               <button 
                onClick={() => runAnalysis(inputText)}
                disabled={!inputText || loadingState === LoadingState.ANALYZING || loadingState === LoadingState.GENERATING_AUDIO}
                className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-1.5 rounded-full text-sm font-medium shadow-md shadow-indigo-200 flex items-center gap-2 transition-all transform active:scale-95"
               >
                 {loadingState === LoadingState.ANALYZING || loadingState === LoadingState.GENERATING_AUDIO ? (
                   <>
                    <div className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Processing...
                   </>
                 ) : (
                   <>
                    <Sparkles className="w-3 h-3" />
                    Analyze
                   </>
                 )}
               </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg border border-red-100 flex items-center gap-2 text-sm">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full" />
              {error}
            </div>
          )}

          {/* Results Area */}
          {(result || loadingState !== LoadingState.IDLE) && !error && (
            <div className="space-y-4 pb-4">
              
              {/* Translation */}
              <div className="space-y-2">
                
                {/* Skeleton Loader */}
                {loadingState === LoadingState.ANALYZING && (
                   <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 animate-pulse space-y-2">
                      <div className="h-3 bg-slate-100 rounded w-3/4"></div>
                      <div className="h-3 bg-slate-100 rounded w-full"></div>
                      <div className="h-3 bg-slate-100 rounded w-5/6"></div>
                   </div>
                )}

                {/* Actual Result */}
                {result && (
                  <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="border-b border-slate-100 bg-slate-50/50 px-4 py-2 flex items-center justify-between">
                       <h2 className="font-semibold text-slate-700 text-sm flex items-center gap-2">
                         <MessageSquareQuote className="w-3 h-3 text-indigo-500" />
                         Translation
                       </h2>
                       <div className="scale-90 origin-right">
                         <AudioPlayer 
                            base64Audio={audioData} 
                            isLoading={loadingState === LoadingState.GENERATING_AUDIO} 
                          />
                       </div>
                    </div>
                    <div className="p-4">
                       <p className="text-base leading-relaxed text-slate-800 font-medium">
                         {result.translation}
                       </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Vocabulary */}
              <div>
                 <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                    <BookOpen className="w-3 h-3" />
                    Key Vocabulary
                 </h3>
                    
                 {loadingState === LoadingState.ANALYZING && (
                    <div className="space-y-3">
                      {[1, 2].map(i => (
                        <div key={i} className="bg-white rounded-xl p-3 border border-slate-200 h-24 animate-pulse">
                          <div className="h-3 bg-slate-100 rounded w-1/3 mb-2"></div>
                          <div className="h-2 bg-slate-100 rounded w-full"></div>
                        </div>
                      ))}
                    </div>
                 )}

                 {result && (
                    <div className="space-y-3">
                      {result.vocabulary.map((item, index) => (
                        <VocabCard 
                          key={index} 
                          item={item} 
                          onPlayWord={playWordAudio}
                          onGenerateMemory={handleGenerateMemory}
                          isPlaying={playingWord === item.word}
                        />
                      ))}
                      {result.vocabulary.length === 0 && (
                        <div className="text-slate-400 text-center py-4 bg-slate-50 rounded-lg border border-dashed border-slate-200 text-sm">
                          No complex vocabulary found.
                        </div>
                      )}
                    </div>
                 )}
              </div>
            </div>
          )}

          {loadingState === LoadingState.IDLE && !result && (
            <div className="flex flex-col items-center justify-center text-center py-12 opacity-50">
               <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                  <ArrowRight className="w-5 h-5 text-slate-400" />
               </div>
               <h3 className="text-sm font-medium text-slate-600">Ready to Translate</h3>
               <p className="text-xs text-slate-400 max-w-[200px] mx-auto mt-1">Select text on a webpage and right-click "Translate with LingoLens".</p>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default App;
