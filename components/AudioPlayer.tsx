
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { decode, decodeAudioData, encodeWAV } from '../utils/audioUtils';
import PlayIcon from './icons/PlayIcon';
import PauseIcon from './icons/PauseIcon';

interface AudioPlayerProps {
  audioData: string;
}

const AudioPlayer: React.FC<AudioPlayerProps> = ({ audioData }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioBufferRef = useRef<AudioBuffer | null>(null);
  const sourceRef = useRef<AudioBufferSourceNode | null>(null);

  useEffect(() => {
    // Initialize AudioContext on first render
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    }

    // Decode audio data when the prop changes
    const decodeAndSetup = async () => {
      if (audioData && audioContextRef.current) {
        setIsReady(false);
        setIsPlaying(false);
        // Stop any currently playing audio
        if (sourceRef.current) {
          sourceRef.current.stop();
          sourceRef.current.disconnect();
          sourceRef.current = null;
        }

        try {
          const decodedBytes = decode(audioData);
          const buffer = await decodeAudioData(decodedBytes, audioContextRef.current, 24000, 1);
          audioBufferRef.current = buffer;
          setIsReady(true);
        } catch (error) {
          console.error('Failed to decode audio data:', error);
          setIsReady(false);
        }
      }
    };

    decodeAndSetup();

  }, [audioData]);
  
  const handlePlayPause = useCallback(() => {
    if (!audioContextRef.current || !audioBufferRef.current) return;

    // Resume context if it was suspended
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume();
    }
    
    if (isPlaying) {
      // Stop playing
      if (sourceRef.current) {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
        sourceRef.current = null;
      }
      setIsPlaying(false);
    } else {
      // Start playing
      const source = audioContextRef.current.createBufferSource();
      source.buffer = audioBufferRef.current;
      source.connect(audioContextRef.current.destination);
      source.onended = () => {
        setIsPlaying(false);
        sourceRef.current = null;
      };
      source.start(0);
      sourceRef.current = source;
      setIsPlaying(true);
    }
  }, [isPlaying]);
  
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (sourceRef.current) {
        sourceRef.current.stop();
        sourceRef.current.disconnect();
      }
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        // Don't close context on every re-render, but you might want to on full unmount
        // audioContextRef.current.close();
      }
    };
  }, []);

  const handleDownload = useCallback(() => {
    const pcmBytes = decode(audioData);
    const wavBlob = encodeWAV(pcmBytes, 24000, 1);
    const url = URL.createObjectURL(wavBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gemini-speech.wav';
    a.click();
    URL.revokeObjectURL(url);
  }, [audioData]);

  return (
    <div className="bg-gray-700 rounded-lg p-4 flex items-center justify-center space-x-4 border border-gray-600">
      <button
        onClick={handlePlayPause}
        disabled={!isReady}
        className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-wait text-white p-3 rounded-full transition-transform duration-200 transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-purple-500"
        aria-label={isPlaying ? 'Pause audio' : 'Play audio'}
      >
        {isPlaying ? <PauseIcon /> : <PlayIcon />}
      </button>
      <p className="text-gray-300 font-medium">
        {isReady ? 'Audio ready' : 'Preparing audio...'}
      </p>
      <button
        onClick={handleDownload}
        disabled={!isReady}
        className="bg-gray-600 hover:bg-gray-500 disabled:bg-gray-500 disabled:cursor-wait text-white px-4 py-2 rounded-lg text-sm font-medium transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-700 focus:ring-gray-400"
        aria-label="Download audio"
      >
        Download WAV
      </button>
    </div>
  );
};

export default AudioPlayer;
