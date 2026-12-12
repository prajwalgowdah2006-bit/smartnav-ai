import React, { useState, useRef, useEffect } from 'react';
import {
  Bot,
  User,
  Send,
  Mic,
  MicOff,
  Volume2,
  Sparkles,
  Navigation,
  Globe,
  CornerDownRight,
  HelpCircle,
  Compass
} from 'lucide-react';
import { sendAIChatMessage } from '../services/api';
import { useNavigation } from '../context/NavigationContext';

export default function AIAssistantView() {
  const {
    currentLocation,
    navigateToDestination,
    locations,
    speakText,
    showToast
  } = useNavigation();

  const [language, setLanguage] = useState('en'); // 'en' | 'kn'
  const [inputMessage, setInputMessage] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'assistant',
      text: 'Hello! I am SmartNav AI. Ask me where any classroom, laboratory, library, department, or washroom is located in English or Kannada (ಕನ್ನಡ).',
      textKannada: 'ನಮಸ್ಕಾರ! ನಾನು ಸ್ಮಾರ್ಟ್‌ನ್ಯಾವ್ AI ಸಹಾಯಕ. ಯಾವುದೇ ಲ್ಯಾಬ್, ತರಗತಿ, ಲೈಬ್ರರಿ ಅಥವಾ ಶೌಚಾಲಯದ ಬಗ್ಗೆ ಕನ್ನಡ ಅಥವಾ ಇಂಗ್ಲಿಷ್‌ನಲ್ಲಿ ಕೇಳಿ.',
      suggestions: [
        { en: 'Where is the physics laboratory?', kn: 'ಫಿಸಿಕ್ಸ್ ಲ್ಯಾಬ್ ಎಲ್ಲಿದೆ?' },
        { en: 'How do I reach the library?', kn: 'ಲೈಬ್ರರಿಗೆ ಹೇಗೆ ಹೋಗುವುದು?' },
        { en: 'Where is the nearest washroom?', kn: 'ಹತ್ತಿರದ ಶೌಚಾಲಯ ಎಲ್ಲಿದೆ?' },
        { en: 'Which floor is CSE department on?', kn: 'CSE ವಿಭಾಗ ಯಾವ ಮಹಡಿಯಲ್ಲಿದೆ?' },
        { en: 'Shortest route to the auditorium?', kn: 'ಆಡಿಟೋರಿಯಂಗೆ ಹೋಗುವ ದಾರಿ ಯಾವುದು?' }
      ]
    }
  ]);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatBottomRef = useRef(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (textToSend) => {
    const text = (textToSend || inputMessage).trim();
    if (!text || loading) return;

    const userMsg = {
      id: Date.now(),
      sender: 'user',
      text
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const currentLocId = currentLocation ? currentLocation.id : 'MAIN_GATE_GROUND';
      const res = await sendAIChatMessage(text, currentLocId, language);

      const botReplyText = language === 'kn' ? res.replyKannada || res.reply : res.replyEnglish || res.reply;

      const botMsg = {
        id: Date.now() + 1,
        sender: 'assistant',
        text: botReplyText,
        textKannada: res.replyKannada,
        textEnglish: res.replyEnglish,
        targetLocation: res.targetLocation,
        action: res.action,
        suggestions: res.suggestions || []
      };

      setMessages(prev => [...prev, botMsg]);

      // Automatically speak the reply
      speakText(botReplyText);
    } catch (err) {
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'assistant',
          text: 'I apologize, I could not process your query at this moment. Please try asking again.',
          textKannada: 'ಕ್ಷಮಿಸಿ, ಈ ಸಮಯದಲ್ಲಿ ಮಾಹಿತಿಯನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Voice Search / Dictation
  const startVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      showToast('Speech recognition is not available on this browser.', 'error');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = language === 'kn' ? 'kn-IN' : 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        showToast(language === 'kn' ? 'ಮಾತನಾಡಿ... (Listening)' : 'Listening... Speak your query', 'info');
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputMessage(transcript);
        setIsListening(false);
        handleSendMessage(transcript);
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognition.start();
    } catch (e) {
      setIsListening(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto flex flex-col h-[750px] rounded-2xl bg-navy-850 border border-navy-700/80 shadow-2xl overflow-hidden">
      {/* Assistant Header */}
      <div className="p-4 bg-navy-900/90 border-b border-navy-700/80 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 p-0.5 shadow-md shadow-purple-500/20">
            <div className="w-full h-full bg-navy-900 rounded-[10px] flex items-center justify-center">
              <Bot className="w-5 h-5 text-purple-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-extrabold text-white text-base">SmartNav AI Assistant</h2>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                Ground-Truth AI
              </span>
            </div>
            <p className="text-xs text-slate-400">
              {language === 'kn'
                ? 'ಕಟ್ಟಡದ ಅಧಿಕೃತ ನಕ್ಷೆಯೊಂದಿಗೆ ಸಂಪರ್ಕ ಹೊಂದಿರುವ AI'
                : 'Directly grounded in official building navigation database'}
            </p>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-navy-950 rounded-xl border border-navy-700">
          <button
            onClick={() => setLanguage('en')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'en'
                ? 'bg-brand-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            English
          </button>
          <button
            onClick={() => setLanguage('kn')}
            className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
              language === 'kn'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            ಕನ್ನಡ (Kannada)
          </button>
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => {
          const isUser = msg.sender === 'user';
          const displayedText = language === 'kn' && msg.textKannada ? msg.textKannada : msg.text;

          return (
            <div
              key={msg.id}
              className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div
                className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                  isUser
                    ? 'bg-brand-600 text-white shadow-md'
                    : 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white shadow-md'
                }`}
              >
                {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </div>

              {/* Message Bubble */}
              <div className={`max-w-[85%] md:max-w-[75%] flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                <div
                  className={`p-4 rounded-2xl text-xs md:text-sm leading-relaxed shadow-lg ${
                    isUser
                      ? 'bg-brand-600 text-white rounded-tr-none'
                      : 'bg-navy-800/95 text-slate-100 border border-navy-700/80 rounded-tl-none'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{displayedText}</p>

                  {/* Audio Speaker Pill for Bot Responses */}
                  {!isUser && (
                    <div className="mt-2.5 pt-2 border-t border-navy-700/60 flex items-center justify-between gap-3 text-xs">
                      <button
                        onClick={() => speakText(displayedText)}
                        className="flex items-center gap-1 text-[11px] font-semibold text-purple-300 hover:text-white transition-colors"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        <span>{language === 'kn' ? 'ಆಡಿಯೋ ಕೇಳಿ' : 'Listen'}</span>
                      </button>

                      {msg.targetLocation && (
                        <span className="text-[10px] font-mono text-slate-400">
                          {msg.targetLocation.roomNumber} • Floor {msg.targetLocation.floor === 0 ? 'G' : msg.targetLocation.floor}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Action Button: Navigate Directly */}
                {msg.targetLocation && (
                  <div className="mt-2">
                    <button
                      onClick={() => navigateToDestination(msg.targetLocation)}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/30 transition-all"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      <span>
                        {language === 'kn'
                          ? `${msg.targetLocation.name} ಗೆ ದಾರಿ ತೋರಿಸಿ`
                          : `Navigate to ${msg.targetLocation.name}`}
                      </span>
                    </button>
                  </div>
                )}

                {/* Suggestions Prompt Pills */}
                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {msg.suggestions.map((s, idx) => {
                      const promptText = language === 'kn' ? s.kn : s.en;
                      return (
                        <button
                          key={idx}
                          onClick={() => handleSendMessage(promptText)}
                          className="px-2.5 py-1 rounded-lg bg-navy-900/90 hover:bg-navy-700 text-slate-300 hover:text-white border border-navy-700/80 text-[11px] font-medium transition-colors"
                        >
                          {promptText}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-xl bg-purple-600 flex items-center justify-center text-white">
              <Bot className="w-4 h-4 animate-spin" />
            </div>
            <div className="p-3.5 rounded-2xl bg-navy-800 text-xs text-slate-400 border border-navy-700 animate-pulse">
              {language === 'kn' ? 'ಉತ್ತರಿಸಲಾಗುತ್ತಿದೆ...' : 'Analyzing building database & calculating directions...'}
            </div>
          </div>
        )}

        <div ref={chatBottomRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3.5 bg-navy-900 border-t border-navy-700/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="flex items-center gap-2"
        >
          {/* Voice Input Button */}
          <button
            type="button"
            onClick={startVoiceInput}
            className={`p-3 rounded-xl border transition-all ${
              isListening
                ? 'bg-red-600 text-white border-red-500 animate-pulse'
                : 'bg-navy-800 hover:bg-navy-750 text-purple-400 border-navy-700'
            }`}
            title={language === 'kn' ? 'ಧ್ವನಿ ಮೂಲಕ ಕೇಳಿ' : 'Speak via microphone'}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
          </button>

          <input
            type="text"
      
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={
              language === 'kn'
                ? 'ಪ್ರಶ್ನೆ ಕೇಳಿ (ಉದಾ: ಫಿಸಿಕ್ಸ್ ಲ್ಯಾಬ್ ಎಲ್ಲಿದೆ?)...'
                : 'Ask a question (e.g. "Where is Computer Lab 301?", "Which floor is CSE?")...'
            }
            className="flex-1 py-3 px-4 rounded-xl bg-navy-950 border border-navy-700 text-black text-xs md:text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500 shadow-inner"
          />

          <button
            type="submit"
            disabled={!inputMessage.trim() || loading}
            className="p-3 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-40 disabled:cursor-not-allowed text-white shadow-md shadow-purple-600/30 transition-all"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
