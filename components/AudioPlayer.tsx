import React, { useEffect, useRef, useState } from 'react';
import { Play, Square, Volume2, Loader2 } from 'lucide-react';
import { decodeBase64, decodeAudioData } from '../utils/audioUtils';

interface AudioPlayerProps {
  base64Audio: string | null;
  isLoading: boolean;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export const AudioPlayer: React.FC<AudioPlayerProps> = ({ base64Audio, isLoading, onPlayStateChange }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);
  const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);

  useEffect(() => {
    // Process audio when base64Audio changes
    const processAudio = async () => {
      if (!base64Audio) {
        setAudioBuffer(null);
        return;
      }

      try {
        if (!audioContextRef.current) {
          audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
        }

        const rawBytes = decodeBase64(base64Audio);
        const buffer = await decodeAudioData(rawBytes, audioContextRef.current);
        setAudioBuffer(buffer);
      } catch (err) {
        console.error("Failed to decode audio", err);
      }
    };

    processAudio();
  }, [base64Audio]);

  const handlePlay = async () => {
    if (!audioBuffer || !audioContextRef.current) return;

    // Resume context if suspended (browser policy)
    if (audioContextRef.current.state === 'suspended') {
      await audioContextRef.current.resume();
    }

    // Stop if currently playing
    if (isPlaying && sourceRef.current) {
      handleStop();
      return;
    }

    const source = audioContextRef.current.createBufferSource();
    source.buffer = audioBuffer;
    source.connect(audioContextRef.current.destination);
    
    source.onended = () => {
      setIsPlaying(false);
      onPlayStateChange?.(false);
    };

    source.start();
    sourceRef.current = source;
    setIsPlaying(true);
    onPlayStateChange?.(true);
  };

  const handleStop = () => {
    if (sourceRef.current) {
      sourceRef.current.stop();
      sourceRef.current = null;
    }
    setIsPlaying(false);
    onPlayStateChange?.(false);
  };

  const isDisabled = !audioBuffer || isLoading;

  return (
    <button
      onClick={handlePlay}
      disabled={isDisabled}
      className={`
        flex items-center gap-2 px-4 py-2 rounded-full font-medium transition-all
        ${isDisabled 
          ? 'bg-slate-100 text-slate-400 cursor-not-allowed' 
          : isPlaying 
            ? 'bg-rose-100 text-rose-600 hover:bg-rose-200'
            : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'
        }
      `}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : isPlaying ? (
        <Square className="w-4 h-4 fill-current" />
      ) : (
        <Volume2 className="w-4 h-4" />
      )}
      <span className="text-sm">
        {isLoading ? 'Generating Audio...' : isPlaying ? 'Stop Reading' : 'Read Aloud'}
      </span>
    </button>
  );
};
