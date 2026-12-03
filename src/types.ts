export type ChatFolder = 'all' | 'personal' | 'groups' | 'channels' | 'unread';

export type ChatKind = 'personal' | 'group' | 'channel' | 'saved';

export interface VoiceTuning {
  pitch: number; // 0.5 to 2.0
  speed: number; // 0.6 to 1.6
  effectIntensity: number; // 0 to 100
  noiseGate: number; // 0 to 100 (95Hz HPF + soft-knee gate)
}

export type VoiceModelId =
  | 'real'
  | 'man'
  | 'woman'
  | 'deep_bass'
  | 'helium'
  | 'chipmunk'
  | 'robot'
  | 'cave'
  | 'telephone'
  | 'child'
  | 'mouse'
  | 'monster'
  | 'alien'
  | 'hoarseness'
  | 'echo'
  | 'record_speed'
  | 'modulation';

export interface VoiceModelPreset {
  id: VoiceModelId;
  name: string;
  description: string;
  defaultTuning: VoiceTuning;
  filterMode: 'bypass' | 'bandpass' | 'lowpass' | 'highpass' | 'ringmod' | 'echo' | 'cave' | 'hoarse';
}

export interface VoiceAttachment {
  id: string;
  durationSec: number;
  waveform: number[];
  modelId: VoiceModelId;
  modelName: string;
  tuning: VoiceTuning;
  transcript?: string;
  audioUrl?: string;
  isDemoSynth?: boolean;
}

export interface MessageReaction {
  emoji: string;
  count: number;
  reactedByMe: boolean;
}

export interface ChatMessage {
  id: string;
  senderName: string;
  isOutgoing: boolean;
  text: string;
  timestamp: string;
  dateGroup: string;
  status?: 'sent' | 'read';
  replyToId?: string;
  edited?: boolean;
  voice?: VoiceAttachment;
  reactions?: MessageReaction[];
}

export interface ChatConversation {
  id: string;
  title: string;
  subtitle: string;
  kind: ChatKind;
  initials: string;
  avatarColor: string;
  pinned?: boolean;
  muted?: boolean;
  unreadCount: number;
  online?: boolean;
  verified?: boolean;
  pinnedMessageId?: string;
  messages: ChatMessage[];
}

export interface TotpAccount {
  id: string;
  issuer: string;
  accountName: string;
  secret: string;
  digits: 6 | 8;
  period: number;
  createdAt: string;
}

export interface AppSettings {
  displayName: string;
  username: string;
  bio: string;
  theme: 'light' | 'dark';
  passcodeEnabled: boolean;
  passcode: string;
  noiseGateDefault: boolean;
  enterToSend: boolean;
}
