import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MessageSquare,
  Send,
  Loader2,
  ArrowLeft,
  User,
  BadgeCheck
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getConversations, getThread, sendMessage } from '../../services/messageService';
import { connectSocket } from '../../services/socket';

function Messages() {
  const { t } = useTranslation();
  const { user } = useAuth();

  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingList, setLoadingList] = useState(true);
  const [loadingThread, setLoadingThread] = useState(false);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = async () => {
    try {
      const res = await getConversations();
      setConversations(res.data || []);
    } catch (error) {
      toast.error(error.message || 'Failed to load conversations');
    } finally {
      setLoadingList(false);
    }
  };

  const openThread = async (conv) => {
    setActiveUser(conv.user);
    setLoadingThread(true);
    try {
      const res = await getThread(conv.user._id);
      setMessages(res.data || []);
      loadConversations(); // refresh unread counts
    } catch (error) {
      toast.error(error.message || 'Failed to load messages');
    } finally {
      setLoadingThread(false);
    }
  };

  const handleSend = async () => {
    const content = input.trim();
    if (!content || !activeUser || sending) return;
    setSending(true);
    try {
      const res = await sendMessage(activeUser._id, content);
      setMessages((prev) => [...prev, res.data]);
      setInput('');
      loadConversations();
    } catch (error) {
      toast.error(error.message || 'Failed to send message');
    } finally {
      setSending(false);
    }
  };

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadConversations();
    }, 0);
    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loadingThread]);

  // Real-time incoming messages
  useEffect(() => {
    const socket = connectSocket();
    if (!socket) return;

    const onNewMessage = (data) => {
      loadConversations();
      if (activeUser && data?.from?._id === activeUser._id && data?.message) {
        setMessages((prev) =>
          prev.some((m) => m._id === data.message._id) ? prev : [...prev, data.message]
        );
      }
    };

    socket.on('new-message', onNewMessage);
    return () => socket.off('new-message', onNewMessage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeUser]);

  const formatTime = (date) => {
    const d = new Date(date);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-5 sm:px-8">
        <div className="absolute -top-16 -right-16 w-56 h-56 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('nav.messages')}</h1>
            <p className="text-navy-100/80 text-sm mt-1">{t('messages.subtitle')}</p>
          </div>
        </div>
      </div>

      {/* Chat card */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden flex flex-col md:h-[65vh] md:min-h-[480px]">
        <div className="flex flex-1 min-h-[60vh] md:min-h-0">
          {/* Conversation list */}
          <div className={`${activeUser ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 flex-col border-r border-slate-100 bg-slate-50/50`}>
            <div className="px-4 py-3 border-b border-slate-100">
              <h2 className="font-bold text-navy-900 text-sm">{t('messages.conversations')}</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingList ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-navy-600" />
                </div>
              ) : conversations.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm text-slate-500">{t('messages.emptyList')}</p>
                </div>
              ) : (
                conversations.map((conv) => (
                  <button
                    key={conv.user._id}
                    onClick={() => openThread(conv)}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-white transition border-b border-slate-100 ${
                      activeUser?._id === conv.user._id ? 'bg-white border-l-4 border-l-gold-500' : ''
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full bg-navy-800 flex items-center justify-center text-white font-bold flex-shrink-0">
                      {conv.user.fullName?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-navy-900 text-sm truncate flex items-center gap-1">
                          {conv.user.fullName || 'User'}
                          {conv.user.role === 'lawyer' && <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                        </p>
                        <span className="text-[10px] text-slate-400 flex-shrink-0">{formatTime(conv.lastMessageAt)}</span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{conv.lastMessage}</p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>

          {/* Thread */}
          <div className={`${activeUser ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
            {!activeUser ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
                <div className="w-16 h-16 rounded-2xl bg-navy-50 border border-navy-100 flex items-center justify-center mb-4">
                  <MessageSquare className="w-8 h-8 text-navy-700" />
                </div>
                <h3 className="text-lg font-semibold text-navy-900 mb-1">{t('messages.selectChat')}</h3>
                <p className="text-sm text-slate-500 max-w-xs">{t('messages.selectChatHint')}</p>
              </div>
            ) : (
              <>
                {/* Thread header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 bg-white">
                  <button
                    onClick={() => { setActiveUser(null); setMessages([]); }}
                    className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 text-navy-800"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-9 h-9 rounded-full bg-navy-800 flex items-center justify-center text-white font-bold text-sm">
                    {activeUser.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-navy-900 text-sm truncate">{activeUser.fullName}</p>
                    <p className="text-[11px] text-slate-400 capitalize">{activeUser.role}</p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-slate-50/60 to-white">
                  {loadingThread ? (
                    <div className="flex justify-center py-10">
                      <Loader2 className="w-6 h-6 animate-spin text-navy-600" />
                    </div>
                  ) : messages.length === 0 ? (
                    <p className="text-center text-sm text-slate-400 py-10">{t('messages.noMessages')}</p>
                  ) : (
                    messages.map((msg) => {
                      const mine = msg.senderId?._id === user?._id;
                      return (
                        <div key={msg._id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div
                            className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                              mine
                                ? 'bg-navy-800 text-white rounded-br-md'
                                : 'bg-white border border-slate-200 text-gray-800 rounded-bl-md shadow-sm'
                            }`}
                          >
                            {msg.content}
                            <span className={`block text-[10px] mt-1 ${mine ? 'text-navy-300' : 'text-slate-400'}`}>
                              {formatTime(msg.createdAt)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Input */}
                <div className="border-t border-slate-100 p-3 bg-white">
                  <div className="flex items-end gap-2">
                    <textarea
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      rows={1}
                      placeholder={t('messages.placeholder')}
                      className="flex-1 resize-none max-h-28 px-4 py-2.5 bg-white border-2 border-navy-200 rounded-xl text-sm text-navy-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() || sending}
                      className="p-2.5 bg-navy-800 hover:bg-navy-900 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-md flex-shrink-0"
                    >
                      {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Messages;
