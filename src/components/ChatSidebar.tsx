import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  MessageSquarePlus,
  Pin,
  Search,
  VolumeX,
  X,
} from 'lucide-react';
import { ChatConversation, ChatFolder, ChatKind } from '../types';

interface ChatSidebarProps {
  chats: ChatConversation[];
  activeChatId: string;
  onSelectChat: (chatId: string) => void;
  onCreateChat: (title: string, kind: ChatKind) => void;
  onOpenGuard: () => void;
  onOpenSettings: () => void;
  onOpenDownload: () => void;
}

const FOLDERS: { id: ChatFolder; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'personal', label: 'Personal' },
  { id: 'groups', label: 'Groups' },
  { id: 'channels', label: 'Channels' },
  { id: 'unread', label: 'Unread' },
];

export const ChatSidebar: React.FC<ChatSidebarProps> = ({
  chats,
  activeChatId,
  onSelectChat,
  onCreateChat,
  onOpenGuard,
  onOpenSettings,
  onOpenDownload,
}) => {
  const [search, setSearch] = useState('');
  const [folder, setFolder] = useState<ChatFolder>('all');
  const [showNewChat, setShowNewChat] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newKind, setNewKind] = useState<ChatKind>('personal');

  const filteredChats = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...chats]
      .filter((chat) => {
        if (folder === 'personal' && chat.kind !== 'personal' && chat.kind !== 'saved') {
          return false;
        }
        if (folder === 'groups' && chat.kind !== 'group') return false;
        if (folder === 'channels' && chat.kind !== 'channel') return false;
        if (folder === 'unread' && chat.unreadCount === 0) return false;
        if (!q) return true;
        if (chat.title.toLowerCase().includes(q)) return true;
        return chat.messages.some((m) => m.text.toLowerCase().includes(q));
      })
      .sort((a, b) => {
        if (a.pinned && !b.pinned) return -1;
        if (!a.pinned && b.pinned) return 1;
        return 0;
      });
  }, [chats, folder, search]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) return;
    onCreateChat(trimmed, newKind);
    setNewTitle('');
    setShowNewChat(false);
  };

  return (
    <aside className="flex flex-col h-full w-full md:w-[320px] lg:w-[340px] shrink-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
      {/* Search & New Chat Header */}
      <div className="p-3 border-b border-slate-200 dark:border-slate-800 space-y-2.5">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats or messages"
              aria-label="Search chats or messages"
              className="w-full pl-9 pr-8 py-2 text-sm rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowNewChat((prev) => !prev)}
            title="New conversation"
            aria-label="New conversation"
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
        </div>

        {/* Folder Filter Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto custom-scrollbar pb-0.5">
          {FOLDERS.map((tab) => {
            const active = folder === tab.id;
            const unreadTotal =
              tab.id === 'unread'
                ? chats.reduce((sum, c) => sum + (c.unreadCount > 0 ? 1 : 0), 0)
                : 0;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFolder(tab.id)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-600 text-white'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
                {unreadTotal > 0 ? ` (${unreadTotal})` : ''}
              </button>
            );
          })}
        </div>
      </div>

      {/* Inline New Chat Drawer */}
      {showNewChat && (
        <form
          onSubmit={handleCreate}
          className="p-3 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-2.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Start New Conversation
            </span>
            <button
              type="button"
              onClick={() => setShowNewChat(false)}
              className="text-xs text-slate-500 hover:text-slate-700 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Contact, group, or channel name"
            className="w-full px-3 py-1.5 text-sm rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
          <div className="flex items-center justify-between gap-2">
            <select
              value={newKind}
              onChange={(e) => setNewKind(e.target.value as ChatKind)}
              aria-label="Conversation type"
              className="px-2.5 py-1.5 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200"
            >
              <option value="personal">Personal Chat</option>
              <option value="group">Group</option>
              <option value="channel">Channel</option>
            </select>
            <button
              type="submit"
              className="px-3 py-1.5 text-xs font-medium rounded-md bg-sky-600 text-white hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
            >
              Create
            </button>
          </div>
        </form>
      )}

      {/* Conversation List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-100 dark:divide-slate-800/60">
        {filteredChats.length === 0 ? (
          <div className="px-4 py-12 text-center space-y-2">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
              No matching conversations
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try another folder filter or start a new chat.
            </p>
          </div>
        ) : (
          filteredChats.map((chat) => {
            const isSelected = chat.id === activeChatId;
            const lastMsg = chat.messages[chat.messages.length - 1];
            const previewText = lastMsg
              ? lastMsg.voice
                ? `Voice message · ${lastMsg.voice.modelName}${lastMsg.text ? ` — ${lastMsg.text}` : ''}`
                : lastMsg.text
              : 'No messages yet';

            return (
              <button
                key={chat.id}
                type="button"
                onClick={() => onSelectChat(chat.id)}
                className={`w-full text-left px-3.5 py-3 flex items-center gap-3 transition-colors ${
                  isSelected
                    ? 'bg-sky-50 dark:bg-sky-950/50'
                    : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                }`}
              >
                {/* Avatar */}
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center text-white font-semibold text-sm shrink-0 relative"
                  style={{ backgroundColor: chat.avatarColor }}
                >
                  {chat.kind === 'saved' ? (
                    <Bookmark className="w-5 h-5" />
                  ) : (
                    chat.initials
                  )}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1 min-w-0">
                      <span
                        className={`text-sm font-semibold truncate ${
                          isSelected
                            ? 'text-sky-900 dark:text-sky-100'
                            : 'text-slate-900 dark:text-slate-100'
                        }`}
                      >
                        {chat.title}
                      </span>
                      {chat.verified && (
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />
                      )}
                      {chat.muted && (
                        <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      {lastMsg?.timestamp ?? ''}
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {lastMsg?.isOutgoing && chat.kind !== 'saved' ? 'You: ' : ''}
                      {previewText}
                    </p>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {chat.pinned && (
                        <Pin className="w-3 h-3 text-slate-400 rotate-45" />
                      )}
                      {chat.unreadCount > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-sky-600 text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                          {chat.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
      {/* Mobile Quick Actions */}
      <div className="sm:hidden px-3 py-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-around gap-2 bg-slate-50 dark:bg-slate-900">
        <button
          type="button"
          onClick={onOpenDownload}
          className="px-2.5 py-1.5 text-xs font-medium text-sky-600 dark:text-sky-400 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Download
        </button>
        <button
          type="button"
          onClick={onOpenGuard}
          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Guard 2FA
        </button>
        <button
          type="button"
          onClick={onOpenSettings}
          className="px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 rounded-md hover:bg-slate-200/70 dark:hover:bg-slate-800 whitespace-nowrap"
        >
          Settings
        </button>
      </div>
    </aside>
  );
};
