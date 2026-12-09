/**
 * WhatsApp Export Parser
 * Parses official WhatsApp .txt export format (Indonesian locale default)
 * Format: [DD/MM/YYYY, HH:MM:SS] Name: Message
 */

import type {
  ParsedMessage,
  ParseResult,
  ParseError,
  ParseFunctionOptions,
  MediaType,
} from '@whatsapp-wrapped/shared';
import { parse as parseDate, isValid, format } from 'date-fns';
import { id } from 'date-fns/locale';

// Indonesian month names for locale detection
const INDONESIAN_MONTHS = [
  'januari', 'februari', 'maret', 'april', 'mei', 'juni',
  'juli', 'agustus', 'september', 'oktober', 'november', 'desember'
];

const ENGLISH_MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december'
];

// Regex patterns for different WhatsApp export formats
// Indonesian: [DD/MM/YYYY, HH:MM:SS] Name: Message
// English: [MM/DD/YY, HH:MM:SS AM/PM] Name: Message
// Some versions: DD/MM/YYYY, HH:MM - Name: Message (no brackets)

const PATTERNS = {
  // Bracketed format with optional seconds and optional AM/PM (supports DD/MM/YY(YY) & MM/DD/YY(YY))
  bracketed_ampm: /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?\s*[AP]M)\]\s+([^:]+):\s*(.*)$/i,
  // Bracketed 24h format (Indonesian / 24h)
  id_bracketed: /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?)\]\s+([^:]+):\s*(.*)$/,
  // No brackets, dash separator (common in Android exports, optional AM/PM)
  no_brackets_dash: /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)\s*-\s*([^:]+):\s*(.*)$/i,
  // System messages (no sender)
  system: /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)\]\s+(.*)$/i,
  system_no_brackets: /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)\s*-\s*(.*)$/i,
};

// Media detection patterns
const MEDIA_PATTERNS: Record<MediaType, RegExp[]> = {
  image: [
    /<Media omitted>/i,
    /<Gambar tidak disertakan>/i,
    /image omitted/i,
    /photo omitted/i,
    /foto tidak disertakan/i,
  ],
  video: [
    /<Video tidak disertakan>/i,
    /video omitted/i,
  ],
  audio: [
    /<Voice note tidak disertakan>/i,
    /voice note omitted/i,
    /audio omitted/i,
    /suara tidak disertakan/i,
  ],
  document: [
    /<Dokumen tidak disertakan>/i,
    /document omitted/i,
    /file omitted/i,
  ],
  sticker: [
    /<Stiker tidak disertakan>/i,
    /sticker omitted/i,
  ],
  contact: [
    /<Kontak tidak disertakan>/i,
    /contact omitted/i,
  ],
  location: [
    /<Lokasi tidak disertakan>/i,
    /location omitted/i,
  ],
  link: [
    /https?:\/\/[^\s]+/,
  ],
  deleted: [
    /<Pesan ini dihapus>/i,
    /this message was deleted/i,
    /pesan ini dihapus/i,
  ],
  system: [
    /^.*(bergabung|left|ditambahkan|dihapus|mengubah|changed|created|encrypted).*$/i,
  ],
};

/**
 * Detect locale from first few lines
 */
function detectLocale(lines: string[]): 'id' | 'en' {
  const sampleLines = lines.slice(0, 100);
  const sample = sampleLines.join(' ').toLowerCase();
  let idScore = 0;
  let enScore = 0;

  // Check actual date parts: if part1 > 12 -> DD/MM (id), if part2 > 12 -> MM/DD (en)
  for (const raw of sampleLines) {
    const m = raw.match(/(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (m) {
      const p1 = Number(m[1]);
      const p2 = Number(m[2]);
      if (p1 > 12) idScore += 10;
      if (p2 > 12) enScore += 10;
    }
  }

  // AM/PM with 2-digit year is typically iOS/Android EN date order (M/D/YY)
  if (/\d{1,2}:\d{2}(?::\d{2})?\s*[ap]m/i.test(sample)) {
    enScore += 3;
  }

  for (const month of INDONESIAN_MONTHS) {
    if (sample.includes(month)) idScore++;
  }
  for (const month of ENGLISH_MONTHS) {
    if (sample.includes(month)) enScore++;
  }

  // Check for Indonesian keywords
  if (sample.includes('bergabung') || sample.includes('ditambahkan') || sample.includes('dihapus')) idScore += 2;
  if (sample.includes('joined') || sample.includes('added') || sample.includes('removed')) enScore += 2;

  return idScore >= enScore ? 'id' : 'en';
}

/**
 * Parse a single line into a ParsedMessage
 */
function parseLine(line: string, lineNum: number, locale: 'id' | 'en'): ParsedMessage | ParseError | null {
  const cleanLine = line.replace(/[\u200e\u200f\ufeff]/g, '');
  const patterns = [
    PATTERNS.bracketed_ampm,
    PATTERNS.id_bracketed,
    PATTERNS.no_brackets_dash,
    PATTERNS.system,
    PATTERNS.system_no_brackets,
  ];

  for (const pattern of patterns) {
    const match = cleanLine.match(pattern);
    if (!match) continue;

    // System message (no sender)
    if (pattern === PATTERNS.system || pattern === PATTERNS.system_no_brackets) {
      const [, dateStr, timeStr, content] = match;
      const timestamp = parseTimestamp(dateStr, timeStr, locale);
      if (!timestamp) {
        return { line: lineNum, content: line, reason: 'Invalid timestamp in system message' };
      }
      return {
        timestamp,
        sender: 'System',
        content: content.trim(),
        rawLine: line,
        isSystem: true,
        mediaType: 'system',
      };
    }

    // Regular message
    const [, dateStr, timeStr, sender, content] = match;
    const timestamp = parseTimestamp(dateStr, timeStr, locale);
    if (!timestamp) {
      return { line: lineNum, content: line, reason: 'Invalid timestamp' };
    }

    // Detect media type
    const mediaType = detectMediaType(content);

    return {
      timestamp,
      sender: sender.trim(),
      content: content.trim(),
      rawLine: line,
      isSystem: false,
      mediaType,
    };
  }

  // Continuation line (multi-line message)
  return null;
}

/**
 * Parse timestamp string to Date
 */
function parseTimestamp(dateStr: string, timeStr: string, locale: 'id' | 'en'): Date | null {
  try {
    // Clean up
    dateStr = dateStr.trim();
    const ampmMatch = timeStr.trim().match(/\s*([AP]M)$/i);
    const ampm = ampmMatch ? ampmMatch[1].toUpperCase() : null;
    timeStr = timeStr.trim().replace(/\s*[AP]M$/i, '');

    // Parse date: DD/MM/YYYY or MM/DD/YY
    const dateParts = dateStr.split('/').map(Number);
    if (dateParts.length !== 3) return null;

    let day: number, month: number, year: number;

    if (locale === 'en' || dateParts[1] > 12) {
      // MM/DD/YY(YY)
      [month, day, year] = dateParts;
    } else {
      // DD/MM/YY(YY)
      [day, month, year] = dateParts;
    }
    if (year < 100) year += 2000;

    // Parse time: HH:MM:SS or HH:MM
    const timeParts = timeStr.split(':').map(Number);
    let hours = timeParts[0] || 0;
    const minutes = timeParts[1] || 0;
    const seconds = timeParts[2] || 0;

    if (ampm === 'PM' && hours < 12) hours += 12;
    if (ampm === 'AM' && hours === 12) hours = 0;

    // Validate
    if (month < 1 || month > 12 || day < 1 || day > 31 || hours > 23 || minutes > 59) {
      return null;
    }

    return new Date(year, month - 1, day, hours, minutes, seconds);
  } catch {
    return null;
  }
}

/**
 * Detect media type from message content
 */
function detectMediaType(content: string): MediaType | undefined {
  for (const [type, patterns] of Object.entries(MEDIA_PATTERNS)) {
    for (const pattern of patterns) {
      if (pattern.test(content)) {
        return type as MediaType;
      }
    }
  }
  return undefined;
}

/**
 * Main parse function
 */
export function parseExport(content: string, options: ParseFunctionOptions = {}): ParseResult {
  const lines = content.replace(/\r\n?/g, '\n').split('\n');
  const locale = options.locale === 'auto' ? detectLocale(lines) : (options.locale || 'id');

  const messages: ParsedMessage[] = [];
  const errors: ParseError[] = [];
  const participants = new Set<string>();
  let currentMessage: ParsedMessage | null = null;
  let dateRange: { start: Date; end: Date } | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim()) continue;

    const parsed = parseLine(line, i + 1, locale);

    if (parsed === null) {
      // Continuation of previous message
      if (currentMessage && !currentMessage.isSystem) {
        currentMessage.content += '\n' + line.trim();
        currentMessage.rawLine += '\n' + line;
      }
      continue;
    }

    if ('reason' in parsed) {
      errors.push(parsed);
      continue;
    }

    // Filter by year if specified
    if (options.filterYear && parsed.timestamp.getFullYear() !== options.filterYear) {
      continue;
    }

    // Update date range
    if (!dateRange) {
      dateRange = { start: parsed.timestamp, end: parsed.timestamp };
    } else {
      if (parsed.timestamp < dateRange.start) dateRange.start = parsed.timestamp;
      if (parsed.timestamp > dateRange.end) dateRange.end = parsed.timestamp;
    }

    // Track participants (exclude system)
    if (!parsed.isSystem) {
      participants.add(parsed.sender);
    }

    messages.push(parsed);
    currentMessage = parsed;
  }

  // Detect user name (the one who exported - usually "You" or "Kamu")
  const userName = detectUserName(messages, locale);

  return {
    messages,
    participants: Array.from(participants).sort(),
    userName,
    dateRange: dateRange || { start: new Date(), end: new Date() },
    errors,
  };
}

/**
 * Detect the user's name from messages
 * Usually the one with most messages sent, or labeled "You"/"Kamu"
 */
function detectUserName(messages: ParsedMessage[], locale: 'id' | 'en'): string | undefined {
  const youLabels = locale === 'id' ? ['kamu', 'anda'] : ['you'];
  const senderCounts = new Map<string, number>();

  for (const msg of messages) {
    if (msg.isSystem) continue;
    const count = senderCounts.get(msg.sender) || 0;
    senderCounts.set(msg.sender, count + 1);
  }

  // Check for "You"/"Kamu" label
  for (const [sender] of senderCounts) {
    const lower = sender.toLowerCase();
    if (youLabels.some(l => lower === l || lower.includes(l))) {
      return sender;
    }
  }

  // Return most active sender as fallback
  let maxCount = 0;
  let topSender: string | undefined;
  for (const [sender, count] of senderCounts) {
    if (count > maxCount) {
      maxCount = count;
      topSender = sender;
    }
  }

  return topSender;
}

export { detectLocale, parseTimestamp, detectMediaType };