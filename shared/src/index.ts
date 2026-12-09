/**
 * WhatsApp Wrapped - Shared Type Definitions
 * Single source of truth for data schema between parser and web app
 */

export interface WrappedData {
  meta: Meta;
  volume: VolumeMetrics;
  people: PeopleMetrics;
  content: ContentMetrics;
  media: MediaMetrics;
  dynamics: DynamicsMetrics;
  moments: MomentsMetrics;
  sentiment: SentimentMetrics;
  style: StyleMetrics;
}

export interface Meta {
  year: number;
  exportDate: string; // ISO 8601
  totalMessages: number;
  participants: string[];
  dateRange: { start: string; end: string }; // ISO 8601
  userName?: string; // detected from export (the "you" in chat)
}

export interface VolumeMetrics {
  byMonth: Record<string, number>; // "2026-01": count
  byWeek: Record<string, number>; // "2026-W01": count
  byDayOfWeek: [number, number, number, number, number, number, number]; // 0=Sun ... 6=Sat
  byHour: [
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number
  ]; // 0-23
  heatmap: [
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]
  ]; // [dayOfWeek][hour]
  totalDaysActive: number;
  avgMessagesPerDay: number;
  peakDay: { date: string; count: number };
  peakHour: { hour: number; count: number };
}

export interface PeopleMetrics {
  topPersonal: ContactStat[];
  topGroups: ContactStat[];
  fastestReply: ContactStat | null;
  mostActiveDay: { contact: string; date: string; count: number } | null;
  totalUniqueContacts: number;
  totalGroups: number;
}

export interface ContactStat {
  name: string;
  count: number;
  wordCount?: number;
  percentage: number; // of total messages
  avgReplyTimeMin?: number;
  isGroup: boolean;
  firstMessage?: MessageRef;
  lastMessage?: MessageRef;
}

export interface MessageRef {
  timestamp: string; // ISO 8601
  content: string;
}

export interface ContentMetrics {
  wordCloud: WordFreq[];
  topEmojis: EmojiFreq[];
  languages: Record<string, number>; // lang code -> count
  avgMessageLength: number; // characters
  avgWordsPerMessage: number;
  doubleTextRatio?: number; // 0-1, ratio of consecutive messages by same sender
  laughsCount?: number;
  heartsCount?: number;
  longestMessage: MessageRef;
  shortestMessage: MessageRef;
  totalWords: number;
  totalCharacters: number;
  questionCount: number;
  exclamationCount: number;
  urlCount: number;
}

export interface WordFreq {
  word: string;
  count: number;
  // tf-idf style score could be added
}

export interface EmojiFreq {
  emoji: string;
  count: number;
  unicode: string; // e.g. "U+1F600"
}

export interface MediaMetrics {
  photos: number;
  videos: number;
  voiceNotes: number;
  documents: number;
  links: number;
  stickers: number;
  contacts: number;
  locations: number;
  byType: Record<string, number>;
  totalMedia: number;
  mediaPerMessageRatio: number;
}

export interface DynamicsMetrics {
  avgReplyTimeMinutes: number;
  medianReplyTimeMinutes: number;
  replyTimeByHour: [
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number
  ]; // avg minutes per hour 0-23
  replyTimeByContact: Record<string, number>; // contact -> avg minutes
  streak: StreakMetrics;
  responseRate: number; // percentage of messages replied to
  firstResponseTimeMinutes: number;
}

export interface StreakMetrics {
  current: number;
  longest: number;
  dates: string[]; // ISO dates of streak days
  longestStreakDates: string[];
}

export interface MomentsMetrics {
  firstMessage: MessageRef | null;
  message1000: MessageRef | null;
  message5000: MessageRef | null;
  message10000: MessageRef | null;
  anniversaries: Anniversary[];
  milestones: Milestone[];
}

export interface Anniversary {
  date: string; // ISO
  label: string; // "1 year since first message"
  daysSince: number;
}

export interface Milestone {
  messageNumber: number;
  message: MessageRef;
  label: string;
}

export interface SentimentMetrics {
  positive: number;
  neutral: number;
  negative: number;
  trend: number[]; // monthly sentiment score (-1 to 1)
  byContact: Record<string, { positive: number; neutral: number; negative: number }>;
}

export interface StyleMetrics {
  avgWordsPerMessage: number;
  punctuationStyle: PunctuationStyle;
  capitalizationRatio: number; // 0-1, ratio of messages starting with uppercase
  emojiPerMessage: number;
  avgMessageLength: number;
  usesFormalLanguage: boolean;
  commonPhrases: string[];
}

export type PunctuationStyle = 'minimal' | 'standard' | 'expressive' | 'mixed';

// Parser types
export interface ParsedMessage {
  timestamp: Date;
  sender: string;
  content: string;
  rawLine: string;
  isSystem: boolean;
  mediaType?: MediaType;
  replyTo?: string; // timestamp of replied message
}

export type MediaType =
  | 'image'
  | 'video'
  | 'audio'
  | 'document'
  | 'sticker'
  | 'contact'
  | 'location'
  | 'link'
  | 'deleted'
  | 'system';

export interface ParseResult {
  messages: ParsedMessage[];
  participants: string[];
  userName?: string;
  dateRange: { start: Date; end: Date };
  errors: ParseError[];
}

export interface ParseError {
  line: number;
  content: string;
  reason: string;
}

// Parser function options (internal)
export interface ParseFunctionOptions {
  locale?: 'id' | 'en' | 'auto';
  timezone?: string;
  filterYear?: number;
  verbose?: boolean;
}

// CLI types
export interface ParseOptions {
  input: string;
  output: string;
  locale?: 'id' | 'en' | 'auto';
  timezone?: string;
  filterYear?: number;
  verbose?: boolean;
}