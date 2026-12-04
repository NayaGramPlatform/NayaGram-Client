import React, { useEffect, useMemo, useState } from 'react';
import { Download, Lock, Mic, Moon, Settings, ShieldCheck, Sun } from 'lucide-react';
import { ChatSidebar } from './components/ChatSidebar';
import { ChatThread } from './components/ChatThread';
import { VoiceStudioModal } from './components/VoiceStudioModal';
import { GuardModal } from './components/GuardModal';
import { SettingsModal } from './components/SettingsModal';
import { DownloadModal } from './components/DownloadModal';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import {
  INITIAL_CHATS,
  INITIAL_SETTINGS,
  INITIAL_TOTP_ACCOUNTS,
} from './data/initialData';
import {
  AppSettings,
  ChatConversation,
  ChatKind,
  ChatMessage,
  TotpAccount,
  VoiceAttachment,
} from './types';

const STORAGE_KEYS = {
  chats: 'payagram_web_chats_v3',
  totp: 'payagram_web_totp_v3',
  settings: 'payagram_web_settings_v3',
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function nowTimeString(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

const AVATAR_COLORS = ['#0284c7', '#0d9488', '#4f46e5', '#2563eb', '#7c3aed', '#059669'];

export function App() {
  const [chats, setChats] = useState<ChatConversation[]>(() =>
    loadJson(STORAGE_KEYS.chats, INITIAL_CHATS)
  );
  const [totpAccounts, setTotpAccounts] = useState<TotpAccount[]>(() =>
    loadJson(STORAGE_KEYS.totp, INITIAL_TOTP_ACCOUNTS)
  );
  const [settings, setSettings] = useState<AppSettings>(() =>
    loadJson(STORAGE_KEYS.settings, INITIAL_SETTINGS)
  );

  const [activeChatId, setActiveChatId] = useState<string>(
    () => INITIAL_CHATS[0].id
  );
  const [mobileShowThread, setMobileShowThread] = useState(false);

  const [voiceStudioOpen, setVoiceStudioOpen] = useState(false);
  const [guardOpen, setGuardOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [downloadOpen, setDownloadOpen] = useState(false);

  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const [isLocked, setIsLocked] = useState<boolean>(
    () => loadJson(STORAGE_KEYS.settings, INITIAL_SETTINGS).passcodeEnabled
  );
  const [unlockInput, setUnlockInput] = useState('');
  const [unlockError, setUnlockError] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.chats, JSON.stringify(chats));
  }, [chats]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.totp, JSON.stringify(totpAccounts));
  }, [totpAccounts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  }, [settings]);

  const activeChat = useMemo(
    () => chats.find((c) => c.id === activeChatId) ?? chats[0],
    [chats, activeChatId]
  );

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId);
    setMobileShowThread(true);
    setChats((prev) =>
      prev.map((c) => (c.id === chatId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const handleCreateChat = (title: string, kind: ChatKind) => {
    const initials = title
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? '')
      .join('');
    const color = AVATAR_COLORS[chats.length % AVATAR_COLORS.length];
    const newChat: ChatConversation = {
      id: `chat-${Date.now()}`,
      title,
      subtitle:
        kind === 'channel'
          ? '1 subscriber'
          : kind === 'group'
            ? '2 members'
            : 'last seen recently',
      kind,
      initials: initials || 'PG',
      avatarColor: color,
      unreadCount: 0,
      messages: [
        {
          id: `msg-${Date.now()}`,
          senderName: settings.displayName,
          isOutgoing: true,
          text: `Created ${kind} "${title}"`,
          timestamp: nowTimeString(),
          dateGroup: 'Today',
          status: 'read',
        },
      ],
    };
    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setMobileShowThread(true);
  };

  const appendOutgoingMessage = (
    chatId: string,
    text: string,
    replyToId?: string,
    voice?: VoiceAttachment
  ) => {
    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderName: settings.displayName,
      isOutgoing: true,
      text,
      timestamp: nowTimeString(),
      dateGroup: 'Today',
      status: 'read',
      replyToId,
      voice,
    };

    setChats((prev) =>
      prev.map((c) =>
        c.id === chatId ? { ...c, messages: [...c.messages, newMsg] } : c
      )
    );
  };

  const handleEditMessage = (messageId: string, newText: string) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              messages: c.messages.map((m) =>
                m.id === messageId ? { ...m, text: newText, edited: true } : m
              ),
            }
          : c
      )
    );
  };

  const handleDeleteMessage = (messageId: string) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              pinnedMessageId:
                c.pinnedMessageId === messageId ? undefined : c.pinnedMessageId,
              messages: c.messages.filter((m) => m.id !== messageId),
            }
          : c
      )
    );
  };

  const handleTogglePinMessage = (messageId: string) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) =>
        c.id === activeChat.id
          ? {
              ...c,
              pinnedMessageId:
                c.pinnedMessageId === messageId ? undefined : messageId,
            }
          : c
      )
    );
  };

  const handleToggleReaction = (messageId: string, emoji: string) => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) => {
        if (c.id !== activeChat.id) return c;
        return {
          ...c,
          messages: c.messages.map((m) => {
            if (m.id !== messageId) return m;
            const existing = m.reactions ?? [];
            const found = existing.find((r) => r.emoji === emoji);
            let nextReactions;
            if (!found) {
              nextReactions = [...existing, { emoji, count: 1, reactedByMe: true }];
            } else if (found.reactedByMe) {
              nextReactions = existing
                .map((r) =>
                  r.emoji === emoji
                    ? { ...r, count: r.count - 1, reactedByMe: false }
                    : r
                )
                .filter((r) => r.count > 0);
            } else {
              nextReactions = existing.map((r) =>
                r.emoji === emoji
                  ? { ...r, count: r.count + 1, reactedByMe: true }
                  : r
              );
            }
            return { ...m, reactions: nextReactions };
          }),
        };
      })
    );
  };

  const handleToggleMuteChat = () => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) => (c.id === activeChat.id ? { ...c, muted: !c.muted } : c))
    );
  };

  const handleTogglePinChat = () => {
    if (!activeChat) return;
    setChats((prev) =>
      prev.map((c) => (c.id === activeChat.id ? { ...c, pinned: !c.pinned } : c))
    );
  };

  const handleResetWorkspace = () => {
    setChats(INITIAL_CHATS);
    setTotpAccounts(INITIAL_TOTP_ACCOUNTS);
    setSettings(INITIAL_SETTINGS);
    setActiveChatId(INITIAL_CHATS[0].id);
  };

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockInput === settings.passcode) {
      setIsLocked(false);
      setUnlockInput('');
      setUnlockError(false);
    } else {
      setUnlockError(true);
    }
  };

  if (isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
        <form
          onSubmit={handleUnlock}
          className="w-full max-w-sm rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-sky-600 text-white flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                PayaGram Locked
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Enter your passcode to unlock messages
              </p>
            </div>
          </div>
          <input
            type="password"
            autoFocus
            value={unlockInput}
            onChange={(e) => {
              setUnlockInput(e.target.value);
              setUnlockError(false);
            }}
            placeholder="Passcode"
            className="w-full px-3.5 py-2.5 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
          />
          {unlockError && (
            <p className="text-xs text-rose-600">Incorrect passcode. Please try again.</p>
          )}
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-sky-600 text-white text-sm font-medium hover:bg-sky-700"
          >
            Unlock
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 overflow-hidden">
      {/* Top Bar (3-zone contract) */}
      <header className="h-14 px-4 sm:px-6 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Wordmark */}
        <div className="flex items-center gap-2.5 whitespace-nowrap shrink-0">
          <svg
            viewBox="0 0 28 28"
            className="w-6 h-6 text-sky-600 shrink-0"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M14 2L25 10.5L14 26L3 10.5L14 2Z"
              fill="currentColor"
              fillOpacity="0.14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M3 10.5H25M14 2L10 10.5L14 26L18 10.5L14 2Z"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0">
            PayaGram
          </span>
        </div>

        {/* Zone 2: Concise Navigation Links */}
        <nav className="hidden sm:flex items-center gap-6 text-sm font-medium text-slate-600 dark:text-slate-300">
          <button
            type="button"
            onClick={() => setVoiceStudioOpen(true)}
            className="inline-flex items-center gap-1.5 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Mic className="w-4 h-4" />
            Voice Studio
          </button>
          <button
            type="button"
            onClick={() => setGuardOpen(true)}
            className="inline-flex items-center gap-1.5 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            PayaGram Guard
          </button>
          <button
            type="button"
            onClick={() =>
              setSettings((s) => ({
                ...s,
                theme: s.theme === 'dark' ? 'light' : 'dark',
              }))
            }
            className="inline-flex items-center gap-1.5 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            {settings.theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4" />
                Light Mode
              </>
            ) : (
              <>
                <Moon className="w-4 h-4" />
                Dark Mode
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="inline-flex items-center gap-1.5 hover:text-sky-600 dark:hover:text-sky-400 transition-colors whitespace-nowrap shrink-0"
          >
            <Settings className="w-4 h-4" />
            Settings
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setDownloadOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Download PayaGram
          </button>
        </div>
      </header>

      {/* Main Messenger Workspace */}
      <main className="flex-1 flex min-h-0 overflow-hidden">
        <div
          className={`${
            mobileShowThread ? 'hidden md:flex' : 'flex'
          } w-full md:w-auto h-full`}
        >
          <ChatSidebar
            chats={chats}
            activeChatId={activeChat?.id ?? ''}
            onSelectChat={handleSelectChat}
            onCreateChat={handleCreateChat}
            onOpenGuard={() => setGuardOpen(true)}
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenDownload={() => setDownloadOpen(true)}
          />
        </div>

        <div
          className={`${
            mobileShowThread ? 'flex' : 'hidden md:flex'
          } flex-1 min-w-0 h-full`}
        >
          {activeChat && (
            <ChatThread
              chat={activeChat}
              enterToSend={settings.enterToSend}
              onBackMobile={() => setMobileShowThread(false)}
              onSendMessage={(text, replyToId) =>
                appendOutgoingMessage(activeChat.id, text, replyToId)
              }
              onEditMessage={handleEditMessage}
              onDeleteMessage={handleDeleteMessage}
              onTogglePinMessage={handleTogglePinMessage}
              onToggleReaction={handleToggleReaction}
              onToggleMuteChat={handleToggleMuteChat}
              onTogglePinChat={handleTogglePinChat}
              onOpenVoiceStudio={() => setVoiceStudioOpen(true)}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      <VoiceStudioModal
        isOpen={voiceStudioOpen}
        activeChatTitle={activeChat?.title ?? 'Chat'}
        onClose={() => setVoiceStudioOpen(false)}
        onSendVoice={(attachment, captionText) => {
          if (activeChat) {
            appendOutgoingMessage(activeChat.id, captionText, undefined, attachment);
          }
        }}
      />

      <GuardModal
        isOpen={guardOpen}
        accounts={totpAccounts}
        onAddAccount={(acc) => setTotpAccounts((prev) => [acc, ...prev])}
        onDeleteAccount={(id) =>
          setTotpAccounts((prev) => prev.filter((a) => a.id !== id))
        }
        onClose={() => setGuardOpen(false)}
      />

      <SettingsModal
        isOpen={settingsOpen}
        settings={settings}
        onUpdate={setSettings}
        onLockNow={() => setIsLocked(true)}
        onResetWorkspace={handleResetWorkspace}
        onClose={() => setSettingsOpen(false)}
      />

      <DownloadModal
        isOpen={downloadOpen}
        isInstallable={isInstallable}
        isInstalled={isInstalled}
        isIOS={isIOS}
        onInstallPWA={install}
        onClose={() => setDownloadOpen(false)}
      />

      {!isOnline && (
        <div className="fixed bottom-4 left-4 z-50 px-3 py-1.5 rounded-lg bg-amber-600 text-white text-xs font-medium shadow-lg">
          Offline Mode — Cached PayaGram data active
        </div>
      )}
    </div>
  );
}

export default App;
