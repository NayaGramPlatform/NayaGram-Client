import React, { useEffect, useState } from 'react';
import { ExternalLink, Lock, Moon, RotateCcw, Sun, X } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  settings: AppSettings;
  onUpdate: (next: AppSettings) => void;
  onLockNow: () => void;
  onResetWorkspace: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onUpdate,
  onLockNow,
  onResetWorkspace,
  onClose,
}) => {
  const [draft, setDraft] = useState<AppSettings>(settings);

  useEffect(() => {
    if (isOpen) {
      setDraft(settings);
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate(draft);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            PayaGram Settings
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Settings"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto custom-scrollbar">
          <div className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Display Name
              </span>
              <input
                type="text"
                value={draft.displayName}
                onChange={(e) => setDraft({ ...draft, displayName: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Username
              </span>
              <input
                type="text"
                value={draft.username}
                onChange={(e) => setDraft({ ...draft, username: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                Bio
              </span>
              <input
                type="text"
                value={draft.bio}
                onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </label>
          </div>

          {/* Appearance */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Appearance
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Switch between light and dark surface contrast
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setDraft({ ...draft, theme: 'light' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                  draft.theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setDraft({ ...draft, theme: 'dark' })}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md ${
                  draft.theme === 'dark'
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                Dark
              </button>
            </div>
          </div>

          {/* Passcode Lock */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  Local Passcode Lock
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Require 4-digit PIN to unlock PayaGram Web
                </p>
              </div>
              <input
                type="checkbox"
                checked={draft.passcodeEnabled}
                onChange={(e) => setDraft({ ...draft, passcodeEnabled: e.target.checked })}
                className="w-4 h-4 accent-sky-600"
              />
            </div>
            {draft.passcodeEnabled && (
              <div className="flex items-center justify-between gap-3">
                <input
                  type="password"
                  maxLength={6}
                  value={draft.passcode}
                  onChange={(e) => setDraft({ ...draft, passcode: e.target.value })}
                  placeholder="Passcode (default 2026)"
                  className="px-3 py-1.5 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => {
                    onUpdate(draft);
                    onClose();
                    onLockNow();
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  <Lock className="w-3.5 h-3.5" />
                  Lock Now
                </button>
              </div>
            )}
          </div>

          {/* Enter to Send */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                Enter to Send
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Press Shift+Enter for a newline
              </p>
            </div>
            <input
              type="checkbox"
              checked={draft.enterToSend}
              onChange={(e) => setDraft({ ...draft, enterToSend: e.target.checked })}
              className="w-4 h-4 accent-sky-600"
            />
          </div>

          {/* Credits & Open-Source Attribution */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Credits & Open-Source Attribution
            </p>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
              <p>
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  PayaGram Messenger
                </span>{' '}
                (<span className="font-mono-tabular">org.payagram.platform</span>) · Maintained by{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  MD RABBI MIA
                </span>{' '}
                (@rabbinfo) ·{' '}
                <a
                  href="https://github.com/rabbinfo/PayaGramAndroid-"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-sky-600 dark:text-sky-400 hover:underline"
                >
                  PayaGramAndroid
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
              <p>
                Credits to{' '}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  NayaGram Platform
                </span>{' '}
                (Rangpur / Dhaka, Bangladesh) ·{' '}
                <a
                  href="https://github.com/NayaGramPlatform/NayaGram-Client"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-0.5 text-sky-600 dark:text-sky-400 hover:underline"
                >
                  NayaGram-Client
                  <ExternalLink className="w-3 h-3" />
                </a>
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Built on Telegram Open-Source Architecture · Licensed under GNU GPL v2.0+
              </p>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onResetWorkspace();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 hover:underline whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Data
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
