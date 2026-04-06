import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import { DisabilityType } from '../types';

interface VoiceAssistantProps {
  onCommand: (command: string) => void;
  disabilityType: DisabilityType;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onCommand, disabilityType }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState({ speech: false, synthesis: false });

  useEffect(() => {
    setSupported({
      speech: 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window,
      synthesis: 'speechSynthesis' in window
    });
  }, []);

  const speak = (text: string) => {
    if (!supported.synthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  };

  const startListening = () => {
    if (!supported.speech) return;
    
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const command = event.results[0][0].transcript.toLowerCase();
      onCommand(command);
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
    };

    recognition.start();
  };

  // Expose speak function to parent via ref or context if needed, 
  // but for now we'll just use it internally or trigger via props if we had them.
  // Actually, let's expose it globally for simplicity in this prototype
  (window as any).speakAccessibility = speak;

  if (!supported.speech && !supported.synthesis) return null;

  return (
    <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-50">
      {supported.synthesis && (
        <button
          onClick={() => isSpeaking ? window.speechSynthesis.cancel() : speak("Voice assistance is active.")}
          className={`p-4 rounded-full shadow-2xl transition-all ${isSpeaking ? 'bg-blue-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'}`}
          title="Voice Feedback"
        >
          {isSpeaking ? <Volume2 size={24} /> : <VolumeX size={24} />}
        </button>
      )}
      
      {supported.speech && (
        <button
          onClick={startListening}
          className={`p-4 rounded-full shadow-2xl transition-all ${isListening ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'}`}
          title="Voice Command"
        >
          {isListening ? <Mic size={24} /> : <MicOff size={24} />}
        </button>
      )}
    </div>
  );
};

export default VoiceAssistant;
