
import React from 'react';
import { PrebuiltVoice, femaleVoices, maleVoices } from '../types';

interface VoiceSelectorProps {
  selectedVoice: PrebuiltVoice;
  onVoiceChange: (voice: PrebuiltVoice) => void;
  disabled: boolean;
}

const VoiceSelector: React.FC<VoiceSelectorProps> = ({ selectedVoice, onVoiceChange, disabled }) => {
  return (
    <div className="space-y-2">
      <label htmlFor="voice-select" className="block text-lg font-medium text-gray-300">
        Select a Voice
      </label>
      <div className="relative">
        <select
          id="voice-select"
          value={selectedVoice}
          onChange={(e) => onVoiceChange(e.target.value as PrebuiltVoice)}
          disabled={disabled}
          className="w-full appearance-none bg-gray-900 border border-gray-600 text-white py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-gray-800 focus:border-purple-500 focus:ring-2 focus:ring-purple-500"
        >
          <optgroup label="Cewe">
            {femaleVoices.map((voice) => (
              <option key={voice} value={voice}>
                {voice}
              </option>
            ))}
          </optgroup>
          <optgroup label="Cowo">
            {maleVoices.map((voice) => (
              <option key={voice} value={voice}>
                {voice}
              </option>
            ))}
          </optgroup>
        </select>
        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
          <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
            <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
          </svg>
        </div>
      </div>
    </div>
  );
};

export default VoiceSelector;
