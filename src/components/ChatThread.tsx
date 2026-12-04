import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bell,
  BellOff,
  Bookmark,
  Check,
  CheckCheck,
  CheckCircle2,
  Edit3,
  Mic,
  Pause,
  Pin,
  Play,
  Reply,
  Search,
  Send,
  Smile,
  Trash2,
  X,
} from 'lucide-react';
import { ChatConversation, ChatMessage } from '../types';
import { playVoiceWithDsp, stopActiveVoicePlayback } from '../utils/voiceDsp';

interface ChatThreadProps {
  chat: ChatConversation;
  enterToSend: boolean;
  onBackMobile: () => void;
  onSendMessage: (text: string, replyToId?: string) => void;
  onEditMessage: (messageId: string, newText: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onTogglePinMessage: (messageId: string) => void;
  onToggleReaction: (messageId: string, emoji: string) => void;
  onToggleMuteChat: () => void;
  onTogglePinChat: () => void;
  onOpenVoiceStudio: () => void;
}

const QUICK_EMOJIS = ['👍', '❤️', '🔥', '👏', '💎', '😊', '🎉', '🚀', '✨', '😂'];

export const ChatThread: React.FC<ChatThreadProps> = ({
  chat,
  enterToSend,
  onBackMobile,
  onSendMessage,
  onEditMessage,
  onDeleteMessage,
  onTogglePinMessage,
  onToggleReaction,
  onToggleMuteChat,
  onTogglePinChat,
  onOpenVoiceStudio,
}) => {
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState<ChatMessage | null>(null);
  const [editingMsg, setEditingMsg] = useState<ChatMessage | null>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showInChatSearch, setShowInChatSearch] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');

  // Voice playback state
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null);
  const [voiceProgress, setVoiceProgress] = useState(0);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setReplyTo(null);
    setEditingMsg(null);
    setShowEmojiPicker(false);
    setShowInChatSearch(false);
    setInChatQuery('');
    stopActiveVoicePlayback();
    setPlayingVoiceId(null);
    setVoiceProgress(0);
  }, [chat.id]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat.messages.length, chat.id]);

  const pinnedMessage = useMemo(
    () => chat.messages.find((m) => m.id === chat.pinnedMessageId),
    [chat.messages, chat.pinnedMessageId]
  );

  const visibleMessages = useMemo(() => {
    const q = inChatQuery.trim().toLowerCase();
    if (!q) return chat.messages;
    return chat.messages.filter(
      (m) =>
        m.text.toLowerCase().includes(q) ||
        m.senderName.toLowerCase().includes(q) ||
        (m.voice?.modelName.toLowerCase().includes(q) ?? false)
    );
  }, [chat.messages, inChatQuery]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;

    if (editingMsg) {
      onEditMessage(editingMsg.id, trimmed);
      setEditingMsg(null);
      setDraft('');
      return;
    }

    onSendMessage(trimmed, replyTo?.id);
    setDraft('');
    setReplyTo(null);
    setShowEmojiPicker(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (enterToSend && e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const toggleVoicePlayback = (msg: ChatMessage) => {
    const voice = msg.voice;
    if (!voice) return;

    if (playingVoiceId === voice.id) {
      stopActiveVoicePlayback();
      setPlayingVoiceId(null);
      setVoiceProgress(0);
      return;
    }

    setPlayingVoiceId(voice.id);
    setVoiceProgress(0);

    playVoiceWithDsp({
      modelId: voice.modelId,
      tuning: voice.tuning,
      audioUrl: voice.audioUrl,
      transcript: voice.transcript ?? msg.text,
      durationSec: voice.durationSec,
      onProgress: (p) => setVoiceProgress(p),
      onEnded: () => {
        setPlayingVoiceId(null);
        setVoiceProgress(0);
      },
    });
  };

  const formatDuration = (sec: number) => {
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${String(rem).padStart(2, '0')}`;
  };

  return (
    <section className="flex-1 flex flex-col h-full min-w-0 bg-slate-50 dark:bg-slate-950">
      {/* Chat Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            aria-label="Back to chat list"
            className="md:hidden p-1.5 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div
            className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-semibold shrink-0"
            style={{ backgroundColor: chat.avatarColor }}
          >
            {chat.kind === 'saved' ? <Bookmark className="w-4 h-4" /> : chat.initials}
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {chat.title}
              </h2>
              {chat.verified && (
                <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {chat.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setShowInChatSearch((p) => !p)}
            title="Search in chat"
            aria-label="Search in chat"
            className={`p-2 rounded-lg transition-colors ${
              showInChatSearch
                ? 'bg-sky-50 dark:bg-sky-950/60 text-sky-600 dark:text-sky-400'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePinChat}
            title={chat.pinned ? 'Unpin chat' : 'Pin chat'}
            aria-label={chat.pinned ? 'Unpin chat' : 'Pin chat'}
            className={`p-2 rounded-lg transition-colors ${
              chat.pinned
                ? 'text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50'
                : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Pin className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleMuteChat}
            title={chat.muted ? 'Unmute notifications' : 'Mute notifications'}
            aria-label={chat.muted ? 'Unmute notifications' : 'Mute notifications'}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {chat.muted ? <BellOff className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* In-chat Search Bar */}
      {showInChatSearch && (
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center gap-2">
          <Search className="w-4 h-4 text-slate-400 shrink-0" />
          <input
            type="text"
            value={inChatQuery}
            onChange={(e) => setInChatQuery(e.target.value)}
            placeholder="Filter messages in this conversation..."
            className="flex-1 text-sm bg-transparent text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none"
          />
          {inChatQuery && (
            <span className="text-xs text-slate-400 tabular-nums">
              {visibleMessages.length} found
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setInChatQuery('');
              setShowInChatSearch(false);
            }}
            className="p-1 text-slate-400 hover:text-slate-600"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pinned Message Banner */}
      {pinnedMessage && (
        <div className="px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 flex items-center justify-between gap-3">
          <div className="min-w-0 flex items-center gap-2">
            <Pin className="w-3.5 h-3.5 text-sky-600 shrink-0" />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-sky-600 dark:text-sky-400">
                Pinned Message
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {pinnedMessage.text || `Voice message (${pinnedMessage.voice?.modelName})`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onTogglePinMessage(pinnedMessage.id)}
            aria-label="Unpin message"
            className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Message List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar px-4 py-5 space-y-4">
        {visibleMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              {inChatQuery ? 'No messages match your search' : 'No messages yet'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {inChatQuery
                ? 'Clear the filter to view the full conversation.'
                : 'Send a text message or open Voice Studio Pro below.'}
            </p>
          </div>
        ) : (
          visibleMessages.map((msg, idx) => {
            const prevMsg = idx > 0 ? visibleMessages[idx - 1] : null;
            const showDateHeader = !prevMsg || prevMsg.dateGroup !== msg.dateGroup;
            const quotedMsg = msg.replyToId
              ? chat.messages.find((m) => m.id === msg.replyToId)
              : undefined;
            const isPlayingThisVoice = msg.voice && playingVoiceId === msg.voice.id;

            return (
              <React.Fragment key={msg.id}>
                {showDateHeader && (
                  <div className="flex justify-center my-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      {msg.dateGroup}
                    </span>
                  </div>
                )}

                <div
                  className={`group flex flex-col ${
                    msg.isOutgoing ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`relative max-w-[85%] sm:max-w-[70%] rounded-xl px-3.5 py-2.5 border transition-colors ${
                      msg.isOutgoing
                        ? 'bg-sky-600 text-white border-sky-600'
                        : 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {/* Sender name for incoming group/channel messages */}
                    {!msg.isOutgoing && chat.kind !== 'personal' && (
                      <p className="text-xs font-semibold text-sky-600 dark:text-sky-400 mb-1">
                        {msg.senderName}
                      </p>
                    )}

                    {/* Quoted Reply */}
                    {quotedMsg && (
                      <div
                        className={`mb-2 px-2.5 py-1.5 rounded-md text-xs border ${
                          msg.isOutgoing
                            ? 'bg-sky-700/60 border-sky-400/40 text-sky-50'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        <p className="font-semibold truncate">{quotedMsg.senderName}</p>
                        <p className="truncate opacity-90">
                          {quotedMsg.text || `Voice · ${quotedMsg.voice?.modelName}`}
                        </p>
                      </div>
                    )}

                    {/* Voice Attachment */}
                    {msg.voice && (
                      <div className="mb-1.5 flex items-center gap-3 min-w-[230px] sm:min-w-[260px]">
                        <button
                          type="button"
                          onClick={() => toggleVoicePlayback(msg)}
                          aria-label={isPlayingThisVoice ? 'Pause voice message' : 'Play voice message'}
                          className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            msg.isOutgoing
                              ? 'bg-white text-sky-600 hover:bg-sky-50'
                              : 'bg-sky-600 text-white hover:bg-sky-700'
                          }`}
                        >
                          {isPlayingThisVoice ? (
                            <Pause className="w-4 h-4" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" />
                          )}
                        </button>

                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-end gap-[2px] h-6">
                            {msg.voice.waveform.map((heightPct, barIdx) => {
                              const barThreshold = barIdx / msg.voice!.waveform.length;
                              const activeBar = isPlayingThisVoice && voiceProgress >= barThreshold;
                              return (
                                <span
                                  key={barIdx}
                                  className={`flex-1 rounded-full transition-colors ${
                                    msg.isOutgoing
                                      ? activeBar
                                        ? 'bg-white'
                                        : 'bg-white/45'
                                      : activeBar
                                        ? 'bg-sky-600'
                                        : 'bg-slate-300 dark:bg-slate-700'
                                  }`}
                                  style={{ height: `${Math.max(18, heightPct)}%` }}
                                />
                              );
                            })}
                          </div>
                          <div
                            className={`flex items-center justify-between text-[11px] tabular-nums ${
                              msg.isOutgoing
                                ? 'text-sky-100'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            <span>
                              {msg.voice.modelName} · {formatDuration(msg.voice.durationSec)}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Message Text */}
                    {msg.text && (
                      <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                        {msg.text}
                      </p>
                    )}

                    {/* Reactions Row */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {msg.reactions.map((r) => (
                          <button
                            key={r.emoji}
                            type="button"
                            onClick={() => onToggleReaction(msg.id, r.emoji)}
                            className={`px-2 py-0.5 rounded-md text-xs font-medium tabular-nums transition-colors ${
                              msg.isOutgoing
                                ? r.reactedByMe
                                  ? 'bg-white text-sky-700'
                                  : 'bg-sky-700/70 text-white hover:bg-sky-700'
                                : r.reactedByMe
                                  ? 'bg-sky-100 dark:bg-sky-900/60 text-sky-700 dark:text-sky-200'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
                            }`}
                          >
                            {r.emoji} {r.count}
                          </button>
                        ))}
                      </div>
                    )}

                    {/* Timestamp & Status */}
                    <div
                      className={`mt-1 flex items-center justify-end gap-1.5 text-[11px] tabular-nums ${
                        msg.isOutgoing
                          ? 'text-sky-100'
                          : 'text-slate-400 dark:text-slate-500'
                      }`}
                    >
                      {msg.edited && <span>edited</span>}
                      <span>{msg.timestamp}</span>
                      {msg.isOutgoing &&
                        (msg.status === 'read' ? (
                          <CheckCheck className="w-3.5 h-3.5" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        ))}
                    </div>
                  </div>

                  {/* Quick Hover Actions */}
                  <div className="mt-1 opacity-0 group-hover:opacity-100 focus-within:opacity-100 transition-opacity flex items-center gap-1 px-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMsg(null);
                        setReplyTo(msg);
                      }}
                      title="Reply"
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <Reply className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleReaction(msg.id, '👍')}
                      title="React with 👍"
                      className="px-1 text-xs text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      👍
                    </button>
                    <button
                      type="button"
                      onClick={() => onTogglePinMessage(msg.id)}
                      title={chat.pinnedMessageId === msg.id ? 'Unpin' : 'Pin message'}
                      className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    >
                      <Pin className="w-3.5 h-3.5" />
                    </button>
                    {msg.isOutgoing && msg.text && (
                      <button
                        type="button"
                        onClick={() => {
                          setReplyTo(null);
                          setEditingMsg(msg);
                          setDraft(msg.text);
                        }}
                        title="Edit message"
                        className="p-1 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteMessage(msg.id)}
                      title="Delete message"
                      className="p-1 rounded text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </React.Fragment>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Composer */}
      <div className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 space-y-2 relative">
        {/* Reply / Edit Context Bar */}
        {(replyTo || editingMsg) && (
          <div className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                {editingMsg ? 'Editing message' : `Replying to ${replyTo?.senderName}`}
              </p>
              <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                {(editingMsg ?? replyTo)?.text || 'Voice message'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setReplyTo(null);
                setEditingMsg(null);
                if (editingMsg) setDraft('');
              }}
              className="p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Emoji Picker Popover */}
        {showEmojiPicker && (
          <div className="absolute bottom-20 left-3 z-20 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-lg flex items-center gap-1.5">
            {QUICK_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setDraft((prev) => `${prev}${em}`)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-lg"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-end gap-2">
          <button
            type="button"
            onClick={() => setShowEmojiPicker((p) => !p)}
            title="Emoji picker"
            aria-label="Emoji picker"
            className="p-2.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <Smile className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={onOpenVoiceStudio}
            title="Open Voice Studio Pro"
            aria-label="Open Voice Studio Pro"
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Mic className="w-4 h-4 text-sky-600" />
            <span className="hidden sm:inline">Voice Studio</span>
          </button>

          <textarea
            rows={1}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a message..."
            aria-label="Write a message"
            className="flex-1 resize-none max-h-32 px-3.5 py-2.5 text-sm rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />

          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="p-2.5 rounded-lg bg-sky-600 text-white hover:bg-sky-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </section>
  );
};
