
import React, { useState, useCallback } from 'react';
import { generateSpeech } from './services/geminiService';
import { PrebuiltVoice } from './types';
import VoiceSelector from './components/VoiceSelector';
import AudioPlayer from './components/AudioPlayer';
import SpinnerIcon from './components/icons/SpinnerIcon';

const App: React.FC = () => {
  const [text, setText] = useState<string>('Hello! I am a friendly AI assistant. You can generate speech from any text you provide.');
  const [selectedVoice, setSelectedVoice] = useState<PrebuiltVoice>(PrebuiltVoice.Kore);
  const [audioData, setAudioData] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateSpeech = useCallback(async () => {
    if (!text.trim()) {
      setError('Please enter some text to generate speech.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setAudioData(null);

    try {
      const data = await generateSpeech(text, selectedVoice);
      if (data) {
        setAudioData(data);
      } else {
        setError('Failed to generate audio. The response was empty.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [text, selectedVoice]);

  return (
    <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-600">
            Gemini Text-to-Speech
          </h1>
          <p className="text-gray-400 mt-2">
            Bring your text to life with generative AI voices.
          </p>
        </header>

        <main className="bg-gray-800 rounded-xl shadow-2xl p-6 md:p-8 space-y-6 border border-gray-700">
          <div className="space-y-4">
            <label htmlFor="text-input" className="block text-lg font-medium text-gray-300">
              Your Text
            </label>
            <textarea
              id="text-input"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text here..."
              className="w-full h-40 p-4 bg-gray-900 border border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition duration-200 text-gray-200 resize-none"
              disabled={isLoading}
            />
          </div>

          <VoiceSelector
            selectedVoice={selectedVoice}
            onVoiceChange={setSelectedVoice}
            disabled={isLoading}
          />

          <div className="pt-2">
            <button
              onClick={handleGenerateSpeech}
              disabled={isLoading || !text.trim()}
              className="w-full flex items-center justify-center bg-purple-600 hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition duration-300 transform hover:scale-105 disabled:scale-100"
            >
              {isLoading ? (
                <>
                  <SpinnerIcon />
                  Generating...
                </>
              ) : (
                'Generate Speech'
              )}
            </button>
          </div>
          
          {error && <p className="text-red-400 text-center mt-4">{error}</p>}
          
          {audioData && !isLoading && (
            <div className="mt-6">
              <AudioPlayer audioData={audioData} />
            </div>
          )}
        </main>
        <footer className="text-center mt-8 text-gray-500 text-sm">
            <p>Powered by Google Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
