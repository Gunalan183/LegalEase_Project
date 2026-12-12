import { useState, useRef, useEffect } from 'react';
import { Send, Trash2, Bot, User, Loader2, Sparkles, Mic, MicOff, Scale, ShieldCheck, BookOpen, Landmark } from 'lucide-react';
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
      {/* Chat */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col h-[75vh] min-h-[500px] overflow-hidden">
        {/* Chat toolbar */}
        {messages.length > 0 && (
          <div className="flex items-center justify-end px-4 sm:px-6 py-2.5 border-b border-gray-100">
            <button
              onClick={clearChat}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t('assistant.clearChat')}
            </button>
          </div>
        )}
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-gradient-to-b from-gray-50/60 to-white">
          {messages.length === 0 && !loading && (
            <div className="h-full flex flex-col items-center justify-center text-center px-6">
              <div className="relative mb-6">
                <div className="w-24 h-24 rounded-3xl bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center shadow-xl shadow-navy-900/30">
                  <Bot className="w-12 h-12 text-gold-400" />
                </div>
                <div className="absolute -bottom-2 -right-2 w-9 h-9 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/40 border-4 border-white">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-navy-900 mb-2">{t('assistant.emptyTitle')}</h3>
              <p className="text-base text-gray-500 mb-10 max-w-2xl leading-relaxed">
                {t('assistant.emptySubtitle')}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-3xl px-4">
                {suggestedQuestions.map((q, i) => {
                  const TopicIcon = [Scale, ShieldCheck, BookOpen, Landmark][i % 4];
                  return (
                    <button
                      key={q}
                      onClick={() => sendMessage(q)}
                      className="group flex items-center gap-4 text-left px-5 py-4 bg-gradient-to-br from-white to-slate-50 border border-slate-200 rounded-2xl hover:border-gold-400 hover:shadow-lg hover:-translate-y-0.5 transition-all"
                    >
                      <div className="w-11 h-11 rounded-xl bg-navy-50 border border-navy-100 flex items-center justify-center flex-shrink-0 group-hover:bg-navy-800 group-hover:border-navy-800 transition-colors">
                        <TopicIcon className="w-5 h-5 text-navy-700 group-hover:text-gold-400 transition-colors" />
                      </div>
                      <span className="text-[15px] font-medium text-gray-700 leading-snug">{q}</span>
                    </button>
                  );
                })}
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
          <div className="relative">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={1}
              placeholder={t('assistant.placeholder')}
              className="w-full resize-none max-h-32 pl-4 pr-24 py-3.5 bg-white border-2 border-navy-200 rounded-2xl text-[15px] text-navy-900 placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-4 focus:ring-gold-500/30 focus:border-gold-500"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
              <button
                onClick={toggleVoiceInput}
                className={`p-2 rounded-xl transition-all ${
                  listening
                    ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse shadow-lg shadow-red-500/30'
                    : 'bg-navy-50 border border-navy-200 text-navy-700 hover:bg-navy-100'
                }`}
                title={listening ? t('assistant.micStop') : t('assistant.micStart')}
              >
                {listening ? <MicOff className="w-4.5 h-4.5" /> : <Mic className="w-4.5 h-4.5" />}
              </button>
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || loading}
                className="p-2 bg-navy-800 hover:bg-navy-900 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-md"
              >
                <Send className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 mt-2">
            <span>{t('assistant.hintSend')}</span>
            <span className={listening ? 'text-red-500 font-medium' : ''}>
              {listening ? `● ${t('assistant.hintListening')}` : `🎙 ${t('assistant.hintMic')}`}
            </span>
            <span>{t('assistant.hintAi')}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AIAssistant;
