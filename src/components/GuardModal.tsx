import React, { useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Plus, ShieldCheck, Trash2, X } from 'lucide-react';
import { TotpAccount } from '../types';
import {
  generateRandomBase32Secret,
  generateTotpCode,
  getRemainingSeconds,
  isValidBase32,
  normalizeBase32,
} from '../utils/totp';

interface GuardModalProps {
  isOpen: boolean;
  accounts: TotpAccount[];
  onAddAccount: (account: TotpAccount) => void;
  onDeleteAccount: (id: string) => void;
  onClose: () => void;
}

export const GuardModal: React.FC<GuardModalProps> = ({
  isOpen,
  accounts,
  onAddAccount,
  onDeleteAccount,
  onClose,
}) => {
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [remaining, setRemaining] = useState<number>(getRemainingSeconds(30));
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [issuer, setIssuer] = useState('');
  const [accountName, setAccountName] = useState('');
  const [secret, setSecret] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const [verifyAccountId, setVerifyAccountId] = useState<string>(accounts[0]?.id ?? '');
  const [verifyInput, setVerifyInput] = useState('');
  const [verifyStatus, setVerifyStatus] = useState<'idle' | 'valid' | 'invalid'>('idle');

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;
    const refreshCodes = async () => {
      const next: Record<string, string> = {};
      for (const acc of accounts) {
        next[acc.id] = await generateTotpCode(acc.secret, {
          digits: acc.digits,
          period: acc.period,
        });
      }
      if (!cancelled) {
        setCodes(next);
        setRemaining(getRemainingSeconds(30));
      }
    };

    refreshCodes();
    const interval = window.setInterval(refreshCodes, 1000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [isOpen, accounts]);

  if (!isOpen) return null;

  const handleCopy = async (id: string, code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!issuer.trim() || !accountName.trim()) {
      setFormError('Issuer and account name are required.');
      return;
    }
    const cleanSecret = normalizeBase32(secret);
    if (!isValidBase32(cleanSecret)) {
      setFormError('Enter a valid Base32 secret (at least 8 characters A–Z, 2–7).');
      return;
    }
    const newAcc: TotpAccount = {
      id: `totp-${Date.now()}`,
      issuer: issuer.trim(),
      accountName: accountName.trim(),
      secret: cleanSecret,
      digits: 6,
      period: 30,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    onAddAccount(newAcc);
    setIssuer('');
    setAccountName('');
    setSecret('');
    setShowAdd(false);
    setVerifyAccountId(newAcc.id);
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    const target = accounts.find((a) => a.id === verifyAccountId) ?? accounts[0];
    if (!target) return;
    const expected = await generateTotpCode(target.secret, {
      digits: target.digits,
      period: target.period,
    });
    setVerifyStatus(verifyInput.trim() === expected ? 'valid' : 'invalid');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                PayaGram Guard
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                RFC 6238 HMAC-SHA1 2FA Vault · Next rotation in{' '}
                <span className="font-mono-tabular font-semibold">{remaining}s</span>
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowAdd((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Token
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close PayaGram Guard"
              className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Countdown progress */}
        <div className="h-1 bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full bg-sky-600 transition-all duration-500"
            style={{ width: `${(remaining / 30) * 100}%` }}
          />
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
          {showAdd && (
            <form
              onSubmit={handleCreate}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
                  Register TOTP Secret
                </span>
                <button
                  type="button"
                  onClick={() => setSecret(generateRandomBase32Secret(16))}
                  className="text-xs text-sky-600 dark:text-sky-400 hover:underline"
                >
                  Generate Base32 secret
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={issuer}
                  onChange={(e) => setIssuer(e.target.value)}
                  placeholder="Issuer (e.g. PayaGram Cloud)"
                  className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
                <input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  placeholder="Account / Phone"
                  className="px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
              </div>
              <input
                type="text"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                placeholder="Base32 Secret Key (e.g. JBSWY3DPEHPK3PXP)"
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
              />
              {formError && <p className="text-xs text-rose-600">{formError}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdd(false)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3 py-1.5 text-xs font-medium rounded-lg bg-sky-600 text-white hover:bg-sky-700"
                >
                  Save Account
                </button>
              </div>
            </form>
          )}

          {/* Token List */}
          <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
            {accounts.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No authenticator accounts saved. Click Add Token to add one.
              </div>
            ) : (
              accounts.map((acc) => {
                const code = codes[acc.id] ?? '------';
                const formatted = `${code.slice(0, 3)} ${code.slice(3)}`;
                return (
                  <div
                    key={acc.id}
                    className="px-4 py-3.5 flex items-center justify-between gap-4 bg-white dark:bg-slate-900"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {acc.issuer}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {acc.accountName} · Added {acc.createdAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xl font-semibold tracking-wider font-mono-tabular text-sky-600 dark:text-sky-400">
                        {formatted}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(acc.id, code)}
                        title="Copy 6-digit code"
                        aria-label={`Copy code for ${acc.issuer}`}
                        className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                      >
                        {copiedId === acc.id ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteAccount(acc.id)}
                        title="Remove token"
                        aria-label={`Remove ${acc.issuer}`}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* RFC 6238 Code Verifier */}
          {accounts.length > 0 && (
            <form
              onSubmit={handleVerify}
              className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
            >
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                <KeyRound className="w-4 h-4 text-sky-600" />
                <span>Verify 6-Digit TOTP Code</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={verifyAccountId}
                  onChange={(e) => {
                    setVerifyAccountId(e.target.value);
                    setVerifyStatus('idle');
                  }}
                  aria-label="Select account to verify"
                  className="px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100"
                >
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.issuer} ({a.accountName})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  maxLength={8}
                  value={verifyInput}
                  onChange={(e) => {
                    setVerifyInput(e.target.value);
                    setVerifyStatus('idle');
                  }}
                  placeholder="Enter 6-digit code"
                  className="w-36 px-3 py-2 text-sm font-mono-tabular rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-sky-600 text-white hover:opacity-90 whitespace-nowrap shrink-0"
                >
                  Verify
                </button>
              </div>
              {verifyStatus === 'valid' && (
                <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  Verified: Code matches current RFC 6238 window.
                </p>
              )}
              {verifyStatus === 'invalid' && (
                <p className="text-xs font-medium text-rose-600 dark:text-rose-400">
                  Code does not match the active 30-second window.
                </p>
              )}
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
