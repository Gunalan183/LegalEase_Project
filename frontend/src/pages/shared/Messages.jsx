import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  MessageSquare,
  Send,
  Loader2,
  ArrowLeft,
  User,
  BadgeCheck,
  Search,
  CircleDot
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
  const [search, setSearch] = useState('');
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

  const filteredConversations = conversations.filter((conv) =>
    (conv.user?.fullName || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 px-6 py-6 sm:px-10 sm:py-8 shadow-xl shadow-navy-900/20">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '28px 28px' }} />
        <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full bg-gold-500/15 blur-3xl" />
        <div className="absolute -bottom-20 left-1/4 w-56 h-56 rounded-full bg-white/5 blur-3xl" />
        <div className="relative flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30 flex-shrink-0">
            <MessageSquare className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">{t('nav.messages')}</h1>
            <p className="text-navy-100/80 text-sm mt-1 flex items-center gap-2">
              <CircleDot className="w-3 h-3 text-emerald-400" />
              {t('messages.subtitle')}
            </p>
          </div>
        </div>
      </div>

      {/* Chat card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xl shadow-navy-900/5 overflow-hidden flex flex-col md:h-[72vh] md:min-h-[520px]">
        <div className="flex flex-1 min-h-[60vh] md:min-h-0">
          {/* ===== Conversation list ===== */}
          <div className={`${activeUser ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-96 flex-col border-r border-slate-100 bg-slate-50/60`}>
            {/* Search */}
            <div className="px-4 py-3 border-b border-slate-100 bg-white">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={t('messages.searchPlaceholder')}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-navy-900 placeholder-slate-400 transition focus:outline-none focus:ring-2 focus:ring-gold-500/30 focus:border-gold-500 focus:bg-white"
                />
              </div>
            </div>
            <div className="px-4 py-2.5 border-b border-slate-100">
              <h2 className="font-bold text-navy-900 text-sm">{t('messages.conversations')}</h2>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loadingList ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-navy-600" />
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="text-center py-12 px-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                    <MessageSquare className="w-7 h-7 text-slate-400" />
                  </div>
                  <p className="text-sm text-slate-500">{t('messages.emptyList')}</p>
                </div>
              ) : (
                filteredConversations.map((conv) => (
                  <button
                    key={conv.user._id}
                    onClick={() => openThread(conv)}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-white transition border-b border-slate-100 ${
                      activeUser?._id === conv.user._id ? 'bg-white border-l-4 border-l-gold-500' : ''
                    }`}
                  >
                    <div className="relative flex-shrink-0">
                      <div className="w-11 h-11 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                        {conv.user.fullName?.charAt(0)?.toUpperCase() || <User className="w-4 h-4" />}
                      </div>
                      {conv.unreadCount > 0 && (
                        <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-navy-900 text-sm truncate flex items-center gap-1">
                          {conv.user.fullName || 'User'}
                          {conv.user.role === 'lawyer' && <BadgeCheck className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0" />}
                        </p>
                        <span className="text-[10px] text-slate-400 flex-shrink-0">{formatTime(conv.lastMessageAt)}</span>
                      </div>
                      <p className={`text-xs truncate mt-0.5 ${conv.unreadCount > 0 ? 'text-slate-700 font-medium' : 'text-slate-500'}`}>
                        {conv.lastMessage}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* ===== Thread ===== */}
          <div className={`${activeUser ? 'flex' : 'hidden md:flex'} flex-1 flex-col min-w-0`}>
            {!activeUser ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-slate-50/60 to-white">
                <div className="relative mb-5">
                  <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center shadow-xl shadow-navy-900/20">
                    <MessageSquare className="w-9 h-9 text-gold-400" />
                  </div>
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-gold-500 flex items-center justify-center shadow-lg border-4 border-white">
                    <Send className="w-3.5 h-3.5 text-white -rotate-12" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-navy-900 mb-1.5">{t('messages.selectChat')}</h3>
                <p className="text-sm text-slate-500 max-w-xs leading-relaxed">{t('messages.selectChatHint')}</p>
              </div>
            ) : (
              <>
                {/* Thread header */}
                <div className="flex items-center gap-3 px-5 py-3.5 border-b border-slate-100 bg-white flex-shrink-0">
                  <button
                    onClick={() => { setActiveUser(null); setMessages([]); }}
                    className="md:hidden p-2 -ml-1 rounded-lg hover:bg-slate-100 text-navy-800"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {activeUser.fullName?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-bold text-navy-900 text-sm truncate flex items-center gap-1.5">
                      {activeUser.fullName}
                      {activeUser.role === 'lawyer' && <BadgeCheck className="w-4 h-4 text-emerald-500" />}
                    </p>
                    <p className="text-[11px] text-emerald-600 font-medium flex items-center gap-1">
                      <CircleDot className="w-2.5 h-2.5" />
                      {t('messages.online')}
                    </p>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-gradient-to-b from-slate-50/70 to-white">
                  {loadingThread ? (
                    <div className="flex justify-center py-10">
                      <Loader2 className="w-6 h-6 animate-spin text-navy-600" />
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="text-center py-10">
                      <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                      <p className="text-sm text-slate-400">{t('messages.noMessages')}</p>
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const mine = msg.senderId?._id === user?._id;
                      return (
                        <div key={msg._id} className={`flex gap-2.5 ${mine ? 'justify-end' : 'justify-start'}`}>
                          {!mine && (
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-navy-700 to-navy-900 flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0 mt-0.5">
                              {msg.senderId?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                          )}
                          <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${
                            mine
                              ? 'bg-gradient-to-br from-navy-800 to-navy-900 text-white rounded-br-md shadow-navy-900/20'
                              : 'bg-white border border-slate-200/80 text-slate-800 rounded-bl-md'
                          }`}>
                            {msg.content}
                            <span className={`block text-[10px] mt-1 text-right ${mine ? 'text-navy-300' : 'text-slate-400'}`}>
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
                <div className="border-t border-slate-200 p-3.5 sm:p-4 bg-white flex-shrink-0">
                  <div className="relative">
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
                      className="w-full resize-none max-h-28 pl-4 pr-14 py-3 bg-white border-2 border-navy-200 rounded-2xl text-sm text-navy-900 placeholder-slate-400 transition focus:outline-none focus:ring-4 focus:ring-gold-500/25 focus:border-gold-500"
                    />
                    <button
                      onClick={handleSend}
                      disabled={!input.trim() || sending}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-navy-800 hover:bg-navy-900 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all shadow-md"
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
