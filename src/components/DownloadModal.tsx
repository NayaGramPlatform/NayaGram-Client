import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Monitor,
  Smartphone,
  TabletSmartphone,
  X,
} from 'lucide-react';

interface DownloadModalProps {
  isOpen: boolean;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstallPWA: () => Promise<boolean>;
  onClose: () => void;
}

type PlatformTab = 'android' | 'desktop' | 'ios' | 'web';

const PAYAGRAM_REPO_URL = 'https://github.com/rabbinfo/PayaGramAndroid-';
const UPSTREAM_APK_URL =
  'https://github.com/NayaGramPlatform/NayaGram-Client/releases/download/v4.26.91-NG/NayaGram-Release.apk';
const UPSTREAM_AAB_URL =
  'https://github.com/NayaGramPlatform/NayaGram-Client/releases/download/v4.26.91-NG/NayaGram-Release.aab';
const UPSTREAM_RELEASE_URL =
  'https://github.com/NayaGramPlatform/NayaGram-Client/releases/tag/v4.26.91-NG';

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  isInstallable,
  isInstalled,
  isIOS,
  onInstallPWA,
  onClose,
}) => {
  const [tab, setTab] = useState<PlatformTab>(() => {
    if (isIOS) return 'ios';
    if (typeof navigator !== 'undefined' && /android/i.test(navigator.userAgent)) {
      return 'android';
    }
    return 'desktop';
  });
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (!isOpen) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : '';

  const handleCopyUrl = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1600);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Header with PayaGram App Identity */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="PayaGram Messenger Icon"
              className="w-11 h-11 rounded-xl shrink-0 border border-slate-200 dark:border-slate-700"
            />
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
                Download PayaGram Messenger
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Package: <span className="font-mono-tabular">org.payagram.platform</span> · MD
                RABBI MIA (@rabbinfo) · Credits: NayaGram Platform
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Download Window"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Platform Switcher */}
        <div className="px-5 pt-4">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto custom-scrollbar">
            <button
              type="button"
              onClick={() => setTab('android')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'android'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
              Android (APK / Web)
            </button>
            <button
              type="button"
              onClick={() => setTab('desktop')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'desktop'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Monitor className="w-3.5 h-3.5" />
              Windows / macOS / Linux
            </button>
            <button
              type="button"
              onClick={() => setTab('ios')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'ios'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <TabletSmartphone className="w-3.5 h-3.5" />
              iPhone & iPad (iOS)
            </button>
            <button
              type="button"
              onClick={() => setTab('web')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                tab === 'web'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              Web App (PWA)
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-4">
          {tab === 'android' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    PayaGram Android (org.payagram.platform)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    v4.26.91 · Android 7.0+ (SDK 24+) · Source: rabbinfo/PayaGramAndroid- · Upstream
                    base by NayaGram Platform
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={PAYAGRAM_REPO_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 whitespace-nowrap shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                    PayaGramAndroid GitHub
                  </a>

                  <a
                    href={UPSTREAM_APK_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Base APK (NayaGram v4.26.91-NG)
                  </a>

                  <a
                    href={UPSTREAM_AAB_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                  >
                    Base AAB (120.7 MB)
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-2.5">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Install PayaGram App on Android Browser
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Open this app in Chrome or Edge on Android to install <strong>PayaGram</strong>{' '}
                  (<span className="font-mono-tabular">org.payagram.platform</span>) directly to
                  your home screen with offline caching and standalone window mode.
                </p>
                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={onInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 dark:bg-sky-600 text-white text-xs font-medium hover:opacity-90"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Install PayaGram Now
                  </button>
                )}
              </div>
            </div>
          )}

          {tab === 'desktop' && (
            <div className="space-y-4">
              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Install PayaGram on Windows, macOS, Linux & ChromeOS
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Standalone desktop app (<span className="font-mono-tabular">payagram-web</span>)
                    with offline support, custom icon, and app name &ldquo;PayaGram Messenger&rdquo;.
                  </p>
                </div>

                {isInstalled ? (
                  <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                    PayaGram is already installed and running in standalone mode.
                  </p>
                ) : isInstallable ? (
                  <button
                    type="button"
                    onClick={onInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
                  >
                    <Download className="w-4 h-4" />
                    Install PayaGram Desktop App
                  </button>
                ) : (
                  <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-1.5 list-decimal list-inside leading-relaxed">
                    <li>
                      Open the standalone PayaGram URL in Chrome, Edge, or Brave (outside embedded
                      preview frames).
                    </li>
                    <li>
                      Click the <strong>Install PayaGram</strong> icon in the browser address bar
                      or open the browser menu and choose <strong>Install PayaGram Messenger</strong>.
                    </li>
                    <li>
                      Launch <strong>PayaGram</strong> from your Windows Start Menu, macOS
                      Applications, or Linux app launcher.
                    </li>
                  </ol>
                )}
              </div>

              <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                    Standalone App URL
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular truncate max-w-md">
                    {appUrl}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copy Link
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {tab === 'ios' && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Install PayaGram on iPhone & iPad (Safari)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Adds PayaGram Messenger directly to your iOS Home Screen with full-screen launch.
                </p>
              </div>
              <ol className="text-xs text-slate-600 dark:text-slate-300 space-y-2 list-decimal list-inside leading-relaxed">
                <li>
                  Open this page in <strong>Safari</strong> on your iPhone or iPad.
                </li>
                <li>
                  Tap the <strong>Share</strong> icon in the Safari toolbar.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Confirm the app name <strong>PayaGram</strong> and tap <strong>Add</strong>.
                </li>
              </ol>
            </div>
          )}

          {tab === 'web' && (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 space-y-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Cross-Platform Progressive Web App (PWA)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Works offline with Service Worker caching, Voice Studio Pro DSP, and PayaGram
                  Guard 2FA across Android, iOS, Windows, macOS, and Linux.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                {isInstallable && !isInstalled && (
                  <button
                    type="button"
                    onClick={onInstallPWA}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700"
                  >
                    <Download className="w-4 h-4" />
                    Install PayaGram PWA
                  </button>
                )}
                <a
                  href={UPSTREAM_RELEASE_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Upstream Releases (NayaGram v4.26.91-NG)
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}

          {/* Attribution Strip */}
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>
              PayaGram (org.payagram.platform) · MD RABBI MIA (@rabbinfo) · Credits: NayaGram
              Platform
            </span>
            <span>GNU GPL v2.0+</span>
          </div>
        </div>
      </div>
    </div>
  );
};
