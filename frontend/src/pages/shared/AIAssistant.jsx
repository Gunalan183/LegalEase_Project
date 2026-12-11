import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Bot, User, AlertCircle, Loader2, Sparkles, Mic, MicOff } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { askLegalAssistant } from '../../services/aiService';

function AIAssistant() {
  const { t, i18n } = useTranslation();
  const suggestedQuestions = t('assistant.suggestions', { returnObjects: true });
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const question = (text ?? input).trim();
    if (!question || loading) return;

    const userMessage = { role: 'user', content: question };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    try {
      const { reply } = await askLegalAssistant(question, updatedMessages.slice(0, -1));
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
    } catch (error) {
      toast.error(error.message || t('assistant.errorResponse'));
      setMessages(prev => prev.filter(m => m !== userMessage));
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([]);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const toggleVoiceInput = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (listening) {
      recognitionRef.current?.stop();
      return;
    }

    if (!SpeechRecognition) {
      toast.error(t('assistant.voiceUnsupported'));
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = i18n.language?.startsWith('ta') ? 'ta-IN' : 'en-IN';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      let transcript = '';
      for (let i = 0; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      setInput(transcript);
    };

    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error !== 'aborted') {
        toast.error(t('assistant.voiceFailed'));
      }
    };

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  // Stop recognition on unmount
  useEffect(() => {
    return () => recognitionRef.current?.stop();
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-900 px-6 py-6 sm:px-8 flex items-center justify-between gap-4">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-500 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('assistant.title')}</h1>
            <p className="text-navy-200 text-sm mt-1">{t('assistant.subtitle')}</p>
          </div>
        </div>
        {messages.length > 0 && (
          <button
            onClick={clearChat}
            className="relative inline-flex items-center gap-2 px-4 py-2 bg-white/10 border border-white/20 text-white hover:bg-white/20 rounded-xl font-semibold text-sm transition"
          >
            <Trash2 className="w-4 h-4" />
            {t('assistant.clearChat')}
          </button>
        )}
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3">
        <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
        <p className="text-sm text-amber-800">
          {t('assistant.disclaimer')}
        </p>
      </div>

      {/* Chat */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col h-[55vh] min-h-[380px] overflow-hidden">
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-gradient-to-b from-gray-50/60 to-white">
          {messages.length === 0 && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-navy-50 border border-navy-100 flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-navy-700" />
              </div>
              <h3 className="text-lg font-semibold text-navy-900 mb-1">{t('assistant.emptyTitle')}</h3>
              <p className="text-sm text-gray-500 mb-6 max-w-md">
                {t('assistant.emptySubtitle')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-2xl px-2">
                {suggestedQuestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => sendMessage(q)}
                    className="text-left px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-gray-700 hover:border-gold-400 hover:shadow-sm transition"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, index) => (
            <div key={index} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-lg bg-navy-100 border border-navy-200 flex items-center justify-center flex-shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-navy-700" />
                </div>
              )}
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-navy-800 text-white rounded-br-md'
                    : 'bg-white border border-gray-200 text-gray-800 rounded-bl-md shadow-sm'
                }`}
              >
                {msg.content}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-gold-100 border border-gold-300 flex items-center justify-center flex-shrink-0 mt-1">
                  <User className="w-4 h-4 text-gold-600" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex gap-3 justify-start">
              <div className="w-8 h-8 rounded-lg bg-navy-100 border border-navy-200 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4 text-navy-700" />
              </div>
              <div className="bg-white border border-gray-200 rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-2 shadow-sm">
                <Loader2 className="w-4 h-4 text-navy-600 animate-spin" />
                <span className="text-sm text-gray-500">{t('assistant.thinking')}</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-gray-200 p-4 bg-white">
          <div className="flex items-end gap-3">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={t('assistant.placeholder')}
              className="flex-1 resize-none max-h-32 px-4 py-3 bg-gray-50 border border-gray-300 rounded-xl text-sm text-gray-800 placeholder-gray-400 transition focus:outline-none focus:ring-2 focus:ring-gold-500/40 focus:border-gold-500"
            />
            <button
              onClick={toggleVoiceInput}
              className={`p-3 rounded-xl transition-all ${
                listening
                  ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse shadow-lg shadow-red-500/30'
                  : 'bg-white border border-gray-300 text-navy-700 hover:bg-navy-50'
              }`}
              title={listening ? t('assistant.micStop') : t('assistant.micStart')}
            >
              {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="p-3 bg-navy-800 hover:bg-navy-900 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-md"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
          <p className="text-xs text-gray-400 mt-2">
            {t('assistant.hintSend')}
            {listening ? ` · ${t('assistant.hintListening')}` : ` · ${t('assistant.hintMic')}`}
            {' · '}{t('assistant.hintAi')}
          </p>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
