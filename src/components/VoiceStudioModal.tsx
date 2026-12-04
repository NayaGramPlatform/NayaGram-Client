import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Play,
  RotateCcw,
  Send,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { VoiceAttachment, VoiceModelId, VoiceTuning } from '../types';
import {
  VOICE_MODELS,
  generateWaveform,
  getVoiceModel,
  playVoiceWithDsp,
  stopActiveVoicePlayback,
} from '../utils/voiceDsp';

interface VoiceStudioModalProps {
  isOpen: boolean;
  activeChatTitle: string;
  onClose: () => void;
  onSendVoice: (attachment: VoiceAttachment, captionText: string) => void;
}

export const VoiceStudioModal: React.FC<VoiceStudioModalProps> = ({
  isOpen,
  activeChatTitle,
  onClose,
  onSendVoice,
}) => {
  const [mode, setMode] = useState<'tts' | 'mic'>('tts');
  const [selectedModelId, setSelectedModelId] = useState<VoiceModelId>('real');
  const [tuning, setTuning] = useState<VoiceTuning>(getVoiceModel('real').defaultTuning);
  const [ttsText, setTtsText] = useState(
    'Hello from PayaGram Voice Studio Pro! Testing clean 95 Hz noise-gated vocal DSP.'
  );
  const [isPlayingPreview, setIsPlayingPreview] = useState(false);
  const [previewProgress, setPreviewProgress] = useState(0);

  // Microphone recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [recordedAudioUrl, setRecordedAudioUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      stopActiveVoicePlayback();
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
    };
  }, [recordedAudioUrl]);

  if (!isOpen) return null;

  const selectedModel = getVoiceModel(selectedModelId);

  const handleSelectModel = (id: VoiceModelId) => {
    setSelectedModelId(id);
    setTuning({ ...getVoiceModel(id).defaultTuning });
  };

  const handleResetTuning = () => {
    setTuning({ ...selectedModel.defaultTuning });
  };

  const handlePreview = () => {
    if (isPlayingPreview) {
      stopActiveVoicePlayback();
      setIsPlayingPreview(false);
      setPreviewProgress(0);
      return;
    }

    setIsPlayingPreview(true);
    setPreviewProgress(0);

    playVoiceWithDsp({
      modelId: selectedModelId,
      tuning,
      audioUrl: mode === 'mic' && recordedAudioUrl ? recordedAudioUrl : undefined,
      transcript:
        mode === 'tts'
          ? ttsText.trim() || 'PayaGram Voice Studio Pro audio preview.'
          : 'PayaGram Voice Studio Pro live English voice character demo.',
      durationSec: mode === 'mic' && recordSeconds > 0 ? recordSeconds : 3.2,
      onProgress: (p) => setPreviewProgress(p),
      onEnded: () => {
        setIsPlayingPreview(false);
        setPreviewProgress(0);
      },
    });
  };

  const startMicRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone API unavailable in this browser. You can still use Instant Demo or Text-to-Voice.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        if (recordedAudioUrl) URL.revokeObjectURL(recordedAudioUrl);
        setRecordedAudioUrl(url);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setRecordSeconds(0);
      if (timerRef.current) window.clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        setRecordSeconds((s) => s + 1);
      }, 1000);
    } catch {
      setMicError('Microphone permission denied. Use Text-to-Voice or Demo Preview instead.');
    }
  };

  const stopMicRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  };

  const handleSend = () => {
    stopActiveVoicePlayback();
    setIsPlayingPreview(false);

    const text = ttsText.trim();
    const duration =
      mode === 'mic' && recordSeconds > 0
        ? recordSeconds
        : Math.max(2, Math.min(18, Math.round((text.length || 30) / 14)));

    const attachment: VoiceAttachment = {
      id: `voice-${Date.now()}`,
      durationSec: duration,
      waveform: generateWaveform(`${selectedModelId}-${text}-${Date.now()}`),
      modelId: selectedModelId,
      modelName: selectedModel.name,
      tuning: { ...tuning },
      transcript: mode === 'tts' ? text : undefined,
      audioUrl: mode === 'mic' && recordedAudioUrl ? recordedAudioUrl : undefined,
      isDemoSynth: !(mode === 'mic' && recordedAudioUrl),
    };

    onSendVoice(attachment, mode === 'tts' ? text : '');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Voice Studio Pro
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              17 vocal DSP models · 95 Hz high-pass gate · Target: {activeChatTitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              stopActiveVoicePlayback();
              onClose();
            }}
            aria-label="Close Voice Studio"
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5 space-y-5">
          {/* Studio Mode Switch */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-fit">
            <button
              type="button"
              onClick={() => setMode('tts')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'tts'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Text-to-Voice (EN / বাংলা)
            </button>
            <button
              type="button"
              onClick={() => setMode('mic')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'mic'
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              Microphone Recorder
            </button>
          </div>

          {/* 17 Voice Models Grid */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Voice Character ({VOICE_MODELS.length} models)
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {selectedModel.description}
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {VOICE_MODELS.map((model) => {
                const active = model.id === selectedModelId;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => handleSelectModel(model.id)}
                    className={`px-3 py-2 text-left rounded-lg border text-xs font-medium transition-colors whitespace-nowrap truncate ${
                      active
                        ? 'bg-sky-600 border-sky-600 text-white'
                        : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                    }`}
                  >
                    {model.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Per-Voice Custom Tuning */}
          <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Custom DSP Tuning — {selectedModel.name}
              </span>
              <button
                type="button"
                onClick={handleResetTuning}
                className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Pitch</span>
                  <span className="font-mono-tabular">{tuning.pitch.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.55}
                  max={1.9}
                  step={0.01}
                  value={tuning.pitch}
                  onChange={(e) => setTuning({ ...tuning, pitch: Number(e.target.value) })}
                  className="w-full accent-sky-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Speed</span>
                  <span className="font-mono-tabular">{tuning.speed.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.5}
                  step={0.01}
                  value={tuning.speed}
                  onChange={(e) => setTuning({ ...tuning, speed: Number(e.target.value) })}
                  className="w-full accent-sky-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Effect Intensity</span>
                  <span className="font-mono-tabular">{tuning.effectIntensity}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={tuning.effectIntensity}
                  onChange={(e) =>
                    setTuning({ ...tuning, effectIntensity: Number(e.target.value) })
                  }
                  className="w-full accent-sky-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                  <span>Noise Gate (95 Hz HPF)</span>
                  <span className="font-mono-tabular">{tuning.noiseGate}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={1}
                  value={tuning.noiseGate}
                  onChange={(e) => setTuning({ ...tuning, noiseGate: Number(e.target.value) })}
                  className="w-full accent-sky-600"
                />
              </label>
            </div>
          </div>

          {/* Input Mode Section */}
          {mode === 'tts' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="tts-input"
                  className="text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  Text-to-Voice Script (English or বাংলা)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTtsText('কেমন আছেন? পেয়াগ্রাম ভয়েস স্টুডিও থেকে শুভেচ্ছা।')
                    }
                    className="text-xs text-sky-600 dark:text-sky-400 hover:underline whitespace-nowrap shrink-0"
                  >
                    Insert বাংলা sample
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTtsText(
                        'Hello from PayaGram Voice Studio Pro! Testing clean 95 Hz noise-gated vocal DSP.'
                      )
                    }
                    className="text-xs text-slate-500 hover:underline whitespace-nowrap shrink-0"
                  >
                    English sample
                  </button>
                </div>
              </div>
              <textarea
                id="tts-input"
                rows={3}
                value={ttsText}
                onChange={(e) => setTtsText(e.target.value)}
                placeholder="Type in English or বাংলা to preview and send as a voice message..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500/40"
              />
            </div>
          ) : (
            <div className="p-4 rounded-lg border border-slate-200 dark:border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                    {isRecording
                      ? 'Recording from microphone…'
                      : recordedAudioUrl
                        ? 'Recording ready for DSP playback'
                        : 'Record live voice message'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
                    Duration: {recordSeconds}s
                  </p>
                </div>

                {isRecording ? (
                  <button
                    type="button"
                    onClick={stopMicRecording}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 text-white text-xs font-medium hover:bg-rose-700 whitespace-nowrap shrink-0"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Stop Recording
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={startMicRecording}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 whitespace-nowrap shrink-0"
                  >
                    <Mic className="w-3.5 h-3.5" />
                    Start Recording
                  </button>
                )}
              </div>
              {micError && (
                <p className="text-xs text-amber-600 dark:text-amber-400">{micError}</p>
              )}
            </div>
          )}

          {/* Playback Progress Bar */}
          {isPlayingPreview && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-sky-600" />
                  Playing {selectedModel.name} DSP preview
                </span>
                <span className="font-mono-tabular">{Math.round(previewProgress * 100)}%</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-600 transition-all duration-75"
                  style={{ width: `${Math.round(previewProgress * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-3.5 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/80 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={handlePreview}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            {isPlayingPreview ? (
              <>
                <Square className="w-3.5 h-3.5" />
                Stop Preview
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                {mode === 'mic' && recordedAudioUrl ? 'Preview Recording' : 'Demo Preview'}
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSend}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-sky-600 text-white text-xs font-medium hover:bg-sky-700 whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            Send Voice to Chat
          </button>
        </div>
      </div>
    </div>
  );
};
