/**
 * WhatsApp Wrapped Analyzer
 * Computes all metrics from parsed messages
 */

import type {
  ParsedMessage,
  WrappedData,
  ContactStat,
  MessageRef,
  WordFreq,
  EmojiFreq,
} from '@whatsapp-wrapped/shared';
import { differenceInMinutes, differenceInDays, format, startOfDay, startOfWeek, startOfMonth, isSameDay, isSameWeek, isSameMonth } from 'date-fns';
import { id } from 'date-fns/locale';
import { franc } from 'franc';
import emojiRegex from 'emoji-regex';

// Indonesian stopwords for word cloud
const ID_STOPWORDS = new Set([
  'yang', 'dan', 'di', 'ke', 'dari', 'untuk', 'dengan', 'pada', 'adalah', 'ini', 'itu',
  'aku', 'kamu', 'dia', 'kami', 'kita', 'mereka', 'saya', 'anda', 'beliau',
  'akan', 'sudah', 'sedang', 'belum', 'telah', 'bisa', 'bisa', 'harus', 'harus',
  'ada', 'tidak', 'ada', 'juga', 'hanya', 'saja', 'sudah', 'masih', 'lagi',
  'karena', 'jika', 'kalau', 'bila', 'apabila', 'supaya', 'agar', 'untuk',
  'namun', 'tetapi', 'akan', 'atau', 'atau', 'lalu', 'kemudian', 'setelah',
  'sebelum', 'saat', 'waktu', 'hari', 'minggu', 'bulan', 'tahun', 'jam', 'menit',
  'ini', 'itu', 'nya', 'ku', 'mu', 'nya', 'kah', 'lah', 'pun', 'per',
  'ya', 'yuk', 'yuk', 'dah', 'sih', 'deh', 'kok', 'kan', 'banget', 'banget',
  'gak', 'ga', 'nggak', 'enggak', 'tdk', 'tdak', 'bkn', 'bukan', 'gk',
  'oke', 'ok', 'okee', 'sip', 'mantap', 'keren', 'wow', 'hehe', 'haha', 'hihi',
]);

const EN_STOPWORDS = new Set([
  'the', 'and', 'to', 'of', 'a', 'in', 'is', 'it', 'you', 'that', 'for', 'on', 'with',
  'as', 'i', 'this', 'be', 'are', 'at', 'or', 'an', 'was', 'have', 'has', 'had',
  'but', 'not', 'they', 'we', 'he', 'she', 'his', 'her', 'their', 'my', 'your',
  'our', 'me', 'him', 'them', 'us', 'so', 'if', 'then', 'than', 'when', 'where',
  'how', 'what', 'who', 'which', 'why', 'because', 'just', 'like', 'so', 'do',
  'does', 'did', 'will', 'would', 'could', 'should', 'can', 'may', 'might', 'must',
  'oh', 'yeah', 'yes', 'no', 'ok', 'okay', 'sure', 'cool', 'nice', 'good', 'great',
  'lol', 'haha', 'hehe', 'lmao', 'rofl', 'omg', 'wtf', 'tbh', 'imo', 'idk',
]);

const ALL_STOPWORDS = new Set([...ID_STOPWORDS, ...EN_STOPWORDS]);

// Sentiment keywords (simple approach)
const POSITIVE_WORDS = new Set([
  // Indonesian
  'bagus', 'baik', 'keren', 'mantap', 'suka', 'senang', 'bahagia', 'syukur', 'terima kasih',
  'makasih', 'love', 'cinta', 'sayang', 'hebat', 'luar biasa', 'amazing', 'awesome',
  'gembira', 'ceria', 'semangat', 'bangga', 'tenang', 'nyaman', 'enak', 'lezat',
  // English
  'good', 'great', 'awesome', 'amazing', 'love', 'like', 'happy', 'glad', 'thanks',
  'thank you', 'wonderful', 'fantastic', 'excellent', 'perfect', 'beautiful', 'cool',
  'nice', 'sweet', 'yay', 'woohoo', 'congrats', 'congratulations', 'proud',
]);

const NEGATIVE_WORDS = new Set([
  // Indonesian
  'jelek', 'buruk', 'kecewa', 'sedih', 'marah', 'kesal', 'jengkel', 'benci', 'sakit',
  'capek', 'lelah', 'stress', 'stres', 'gagal', 'gagal', 'salah', 'keliru', 'masalah',
  'masalah', 'sulit', 'susah', 'parah', 'bahaya', 'takut', 'cemas', 'khawatir',
  // English
  'bad', 'terrible', 'awful', 'horrible', 'hate', 'angry', 'sad', 'upset', 'disappointed',
  'frustrated', 'annoyed', 'stress', 'stressed', 'tired', 'exhausted', 'sick', 'ill',
  'wrong', 'mistake', 'problem', 'issue', 'difficult', 'hard', 'scary', 'worried',
]);

/**
 * Main analysis function
 */
export function analyzeMessages(messages: ParsedMessage[], userName?: string): WrappedData {
  // Filter out system messages for most metrics
  const userMessages = messages.filter(m => !m.isSystem);
  const allMessages = messages;

  // Basic meta
  const dateRange = {
    start: format(messages[0]?.timestamp || new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
    end: format(messages[messages.length - 1]?.timestamp || new Date(), "yyyy-MM-dd'T'HH:mm:ss"),
  };

  const participants = [...new Set(userMessages.map(m => m.sender))].sort();

  // Compute all metrics
  const volume = computeVolumeMetrics(userMessages);
  const people = computePeopleMetrics(userMessages, userName);
  const content = computeContentMetrics(userMessages);
  const media = computeMediaMetrics(allMessages);
  const dynamics = computeDynamicsMetrics(userMessages, userName);
  const moments = computeMomentsMetrics(userMessages);
  const sentiment = computeSentimentMetrics(userMessages);
  const style = computeStyleMetrics(userMessages);

  return {
    meta: {
      year: new Date().getFullYear(),
      exportDate: new Date().toISOString(),
      totalMessages: userMessages.length,
      participants,
      dateRange,
      userName,
    },
    volume,
    people,
    content,
    media,
    dynamics,
    moments,
    sentiment,
    style,
  };
}

function computeVolumeMetrics(messages: ParsedMessage[]) {
  const byMonth: Record<string, number> = {};
  const byWeek: Record<string, number> = {};
  const byDayOfWeek = new Array(7).fill(0);
  const byHour = new Array(24).fill(0);
  const heatmap = Array.from({ length: 7 }, () => new Array(24).fill(0));
  const dayCounts = new Map<string, number>();

  for (const msg of messages) {
    const date = msg.timestamp;
    const monthKey = format(date, 'yyyy-MM');
    const weekKey = format(date, "yyyy-'W'ww");
    const dayKey = format(date, 'yyyy-MM-dd');
    const dayOfWeek = date.getDay();
    const hour = date.getHours();

    byMonth[monthKey] = (byMonth[monthKey] || 0) + 1;
    byWeek[weekKey] = (byWeek[weekKey] || 0) + 1;
    byDayOfWeek[dayOfWeek]++;
    byHour[hour]++;
    heatmap[dayOfWeek][hour]++;

    dayCounts.set(dayKey, (dayCounts.get(dayKey) || 0) + 1);
  }

  // Find peak day and hour
  let peakDay = { date: '', count: 0 };
  let peakHour = { hour: 0, count: 0 };

  for (const [date, count] of dayCounts) {
    if (count > peakDay.count) {
      peakDay = { date, count };
    }
  }

  for (let h = 0; h < 24; h++) {
    if (byHour[h] > peakHour.count) {
      peakHour = { hour: h, count: byHour[h] };
    }
  }

  const totalDaysActive = dayCounts.size;
  const avgMessagesPerDay = totalDaysActive > 0 ? messages.length / totalDaysActive : 0;

  // Cast to tuple types
  const byDayOfWeekTuple = byDayOfWeek as [
    number, number, number, number, number, number, number
  ];
  const byHourTuple = byHour as [
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number
  ];
  const heatmapTuple = heatmap as [
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number],
    [number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number, number]
  ];

  return {
    byMonth,
    byWeek,
    byDayOfWeek: byDayOfWeekTuple,
    byHour: byHourTuple,
    heatmap: heatmapTuple,
    totalDaysActive,
    avgMessagesPerDay,
    peakDay,
    peakHour,
  };
}

function computePeopleMetrics(messages: ParsedMessage[], userName?: string): {
  topPersonal: ContactStat[];
  topGroups: ContactStat[];
  fastestReply: ContactStat | null;
  mostActiveDay: { contact: string; date: string; count: number } | null;
  totalUniqueContacts: number;
  totalGroups: number;
} {
  const contactStats = new Map<string, {
    count: number;
    wordCount: number;
    isGroup: boolean;
    replyTimes: number[];
    messages: ParsedMessage[];
  }>();

  // Group messages by contact (including userName so 1-on-1 Top Yapper comparison works)
  for (const msg of messages) {
    const existing = contactStats.get(msg.sender) || {
      count: 0,
      wordCount: 0,
      isGroup: msg.sender.includes('Grup') || msg.sender.includes('Group') || msg.sender.startsWith('👥'),
      replyTimes: [],
      messages: [],
    };

    existing.count++;
    const words = msg.content.trim() ? msg.content.trim().split(/\s+/).length : 0;
    existing.wordCount += words;
    existing.messages.push(msg);
    contactStats.set(msg.sender, existing);
  }

  // Calculate reply times (simplified: time between consecutive messages from different senders)
  const sortedMessages = [...messages].sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
  const replyTimesByContact = new Map<string, number[]>();

  for (let i = 1; i < sortedMessages.length; i++) {
    const prev = sortedMessages[i - 1];
    const curr = sortedMessages[i];

    if (prev.sender !== curr.sender && prev.sender !== userName && curr.sender !== userName) {
      const minutes = differenceInMinutes(curr.timestamp, prev.timestamp);
      if (minutes > 0 && minutes < 1440) { // Within 24 hours
        const times = replyTimesByContact.get(prev.sender) || [];
        times.push(minutes);
        replyTimesByContact.set(prev.sender, times);
      }
    }
  }

  // Build contact stats
  const contactStatsArray: ContactStat[] = [];
  for (const [name, data] of contactStats) {
    const replyTimes = replyTimesByContact.get(name) || [];
    const avgReply = replyTimes.length > 0
      ? replyTimes.reduce((a, b) => a + b, 0) / replyTimes.length
      : undefined;

    contactStatsArray.push({
      name,
      count: data.count,
      wordCount: data.wordCount,
      percentage: (data.count / messages.length) * 100,
      avgReplyTimeMin: avgReply,
      isGroup: data.isGroup,
      firstMessage: data.messages[0] ? {
        timestamp: format(data.messages[0].timestamp, "yyyy-MM-dd'T'HH:mm:ss"),
        content: data.messages[0].content.substring(0, 100),
      } : undefined,
      lastMessage: data.messages[data.messages.length - 1] ? {
        timestamp: format(data.messages[data.messages.length - 1].timestamp, "yyyy-MM-dd'T'HH:mm:ss"),
        content: data.messages[data.messages.length - 1].content.substring(0, 100),
      } : undefined,
    });
  }

  // Sort by count
  contactStatsArray.sort((a, b) => b.count - a.count);

  const topPersonal = contactStatsArray.filter(c => !c.isGroup).slice(0, 10);
  const topGroups = contactStatsArray.filter(c => c.isGroup).slice(0, 5);

  // Fastest reply
  const withReply = contactStatsArray.filter(c => c.avgReplyTimeMin !== undefined);
  withReply.sort((a, b) => (a.avgReplyTimeMin || 0) - (b.avgReplyTimeMin || 0));
  const fastestReply = withReply[0] || null;

  // Most active day per contact
  let mostActiveDay: { contact: string; date: string; count: number } | null = null;
  let maxDayCount = 0;

  for (const [name, data] of contactStats) {
    const dayCounts = new Map<string, number>();
    for (const msg of data.messages) {
      const dayKey = format(msg.timestamp, 'yyyy-MM-dd');
      dayCounts.set(dayKey, (dayCounts.get(dayKey) || 0) + 1);
    }
    for (const [date, count] of dayCounts) {
      if (count > maxDayCount) {
        maxDayCount = count;
        mostActiveDay = { contact: name, date, count };
      }
    }
  }

  return {
    topPersonal,
    topGroups,
    fastestReply,
    mostActiveDay,
    totalUniqueContacts: contactStatsArray.filter(c => !c.isGroup).length,
    totalGroups: contactStatsArray.filter(c => c.isGroup).length,
  };
}

function computeContentMetrics(messages: ParsedMessage[]) {
  const wordCounts = new Map<string, number>();
  const emojiCounts = new Map<string, number>();
  const languageCounts = new Map<string, number>();
  let totalWords = 0;
  let totalChars = 0;
  let questionCount = 0;
  let exclamationCount = 0;
  let urlCount = 0;
  let laughsCount = 0;
  let heartsCount = 0;
  let doubleTextCount = 0;

  for (let i = 1; i < messages.length; i++) {
    const prev = messages[i - 1];
    const curr = messages[i];
    if (
      prev.sender === curr.sender &&
      !prev.isSystem &&
      !curr.isSystem &&
      differenceInMinutes(curr.timestamp, prev.timestamp) <= 10
    ) {
      doubleTextCount++;
    }
  }

  let longestMsg: MessageRef | null = null;
  let shortestMsg: MessageRef | null = null;
  let maxLen = 0;
  let minLen = Infinity;

  const emojiRegexPattern = emojiRegex();
  const emojiRegexGlobal = new RegExp(emojiRegexPattern, 'g');

  for (const msg of messages) {
    if (msg.isSystem || msg.mediaType) continue;

    const content = msg.content;
    const len = content.length;
    totalChars += len;

    if (len > maxLen) {
      maxLen = len;
      longestMsg = {
        timestamp: format(msg.timestamp, "yyyy-MM-dd'T'HH:mm:ss"),
        content,
      };
    }
    if (len < minLen && len > 0) {
      minLen = len;
      shortestMsg = {
        timestamp: format(msg.timestamp, "yyyy-MM-dd'T'HH:mm:ss"),
        content,
      };
    }

    // Count words
    const words = content.toLowerCase().match(/\b\w+\b/g) || [];
    totalWords += words.length;

    for (const word of words) {
      if (word.length >= 3 && !ALL_STOPWORDS.has(word)) {
        wordCounts.set(word, (wordCounts.get(word) || 0) + 1);
      }
    }

    // Count emojis
    const emojis = content.match(emojiRegexGlobal) || [];
    for (const emoji of emojis) {
      emojiCounts.set(emoji, (emojiCounts.get(emoji) || 0) + 1);
    }

    // Detect language (sample first 100 chars)
    const sample = content.substring(0, 200);
    if (sample.trim().length > 20) {
      try {
        const lang = franc(sample);
        if (lang !== 'und') {
          languageCounts.set(lang, (languageCounts.get(lang) || 0) + 1);
        }
      } catch {
        // Ignore
      }
    }

    // Punctuation counts
    if (content.includes('?')) questionCount++;
    if (content.includes('!')) exclamationCount++;

    // Laughs & hearts
    if (/(haha|hehe|hihi|wkwk|kwkw|lol|lmao|😂|🤣)/i.test(content)) laughsCount++;
    if (/(❤️|♥️|💕|💖|💗|😍|🥰|🫶|\blove\b|\bsayang\b)/i.test(content)) heartsCount++;

    // URL count
    const urls = content.match(/https?:\/\/[^\s]+/g) || [];
    urlCount += urls.length;
  }

  // Top words
  const wordCloud: WordFreq[] = Array.from(wordCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 100)
    .map(([word, count]) => ({ word, count }));

  // Top emojis
  const topEmojis: EmojiFreq[] = Array.from(emojiCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([emoji, count]) => ({
      emoji,
      count,
      unicode: 'U+' + emoji.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0'),
    }));

  const avgMessageLength = messages.length > 0 ? totalChars / messages.length : 0;
  const avgWordsPerMessage = messages.length > 0 ? totalWords / messages.length : 0;
  const doubleTextRatio = messages.length > 1 ? doubleTextCount / (messages.length - 1) : 0;

  return {
    wordCloud,
    topEmojis,
    languages: Object.fromEntries(languageCounts),
    avgMessageLength,
    avgWordsPerMessage,
    doubleTextRatio,
    laughsCount,
    heartsCount,
    longestMessage: longestMsg || { timestamp: '', content: '' },
    shortestMessage: shortestMsg || { timestamp: '', content: '' },
    totalWords,
    totalCharacters: totalChars,
    questionCount,
    exclamationCount,
    urlCount,
  };
}

function computeMediaMetrics(messages: ParsedMessage[]) {
  const byType: Record<string, number> = {};
  let photos = 0, videos = 0, voiceNotes = 0, documents = 0, links = 0, stickers = 0, contacts = 0, locations = 0;

  for (const msg of messages) {
    if (msg.mediaType) {
      byType[msg.mediaType] = (byType[msg.mediaType] || 0) + 1;
      switch (msg.mediaType) {
        case 'image': photos++; break;
        case 'video': videos++; break;
        case 'audio': voiceNotes++; break;
        case 'document': documents++; break;
        case 'link': links++; break;
        case 'sticker': stickers++; break;
        case 'contact': contacts++; break;
        case 'location': locations++; break;
      }
    }
    // Also count links in text
    const urls = msg.content.match(/https?:\/\/[^\s]+/g) || [];
    links += urls.length;
    if (urls.length > 0) {
      byType.link = (byType.link || 0) + urls.length;
    }
  }

  const totalMedia = photos + videos + voiceNotes + documents + stickers + contacts + locations;
  const mediaPerMessageRatio = messages.length > 0 ? totalMedia / messages.length : 0;

  return {
    photos,
    videos,
    voiceNotes,
    documents,
    links,
    stickers,
    contacts,
    locations,
    byType,
    totalMedia,
    mediaPerMessageRatio,
  };
}

function computeDynamicsMetrics(messages: ParsedMessage[], userName?: string) {
  // Reply times: time between user's message and next message from different sender
  const replyTimes: number[] = [];
  const replyTimesByHour = new Array(24).fill(0);
  const replyTimesByHourCount = new Array(24).fill(0);
  const replyTimesByContact = new Map<string, number[]>();

  for (let i = 1; i < messages.length; i++) {
    const prev = messages[i - 1];
    const curr = messages[i];

    // If previous was from user (or not from current sender), and current is from someone else
    const isUserMessage = userName && prev.sender === userName;
    const isReply = prev.sender !== curr.sender;

    if (isReply && !prev.isSystem && !curr.isSystem) {
      const minutes = differenceInMinutes(curr.timestamp, prev.timestamp);
      if (minutes > 0 && minutes < 1440) { // Within 24 hours
        replyTimes.push(minutes);
        const hour = prev.timestamp.getHours();
        replyTimesByHour[hour] += minutes;
        replyTimesByHourCount[hour]++;

        // By contact
        const times = replyTimesByContact.get(curr.sender) || [];
        times.push(minutes);
        replyTimesByContact.set(curr.sender, times);
      }
    }
  }

  const avgReplyTimeMinutes = replyTimes.length > 0
    ? replyTimes.reduce((a, b) => a + b, 0) / replyTimes.length
    : 0;

  const sortedReplies = [...replyTimes].sort((a, b) => a - b);
  const medianReplyTimeMinutes = sortedReplies.length > 0
    ? sortedReplies[Math.floor(sortedReplies.length / 2)]
    : 0;

  const replyTimeByHourArr = replyTimesByHour.map((sum, i) =>
    replyTimesByHourCount[i] > 0 ? sum / replyTimesByHourCount[i] : 0
  );

  const replyTimeByHourTuple = replyTimeByHourArr as [
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number,
    number, number, number, number, number, number, number, number
  ];

  const replyTimeByContact: Record<string, number> = {};
  for (const [contact, times] of replyTimesByContact) {
    replyTimeByContact[contact] = times.reduce((a, b) => a + b, 0) / times.length;
  }

  // Streak calculation
  const streak = computeStreak(messages);

  // Response rate: percentage of messages that got a reply within 24h
  let responseRate = 0;
  if (messages.length > 1) {
    let replied = 0;
    for (let i = 0; i < messages.length - 1; i++) {
      const minutes = differenceInMinutes(messages[i + 1].timestamp, messages[i].timestamp);
      if (minutes > 0 && minutes < 1440 && messages[i].sender !== messages[i + 1].sender) {
        replied++;
      }
    }
    responseRate = (replied / (messages.length - 1)) * 100;
  }

  // First response time
  const firstUserMsg = messages.find(m => userName && m.sender === userName);
  let firstResponseTimeMinutes = 0;
  if (firstUserMsg) {
    const idx = messages.indexOf(firstUserMsg);
    if (idx < messages.length - 1) {
      firstResponseTimeMinutes = differenceInMinutes(messages[idx + 1].timestamp, firstUserMsg.timestamp);
    }
  }

  return {
    avgReplyTimeMinutes,
    medianReplyTimeMinutes,
    replyTimeByHour: replyTimeByHourTuple,
    replyTimeByContact,
    streak,
    responseRate,
    firstResponseTimeMinutes,
  };
}

function computeStreak(messages: ParsedMessage[]) {
  // Get unique active days
  const activeDays = new Set<string>();
  for (const msg of messages) {
    if (!msg.isSystem) {
      activeDays.add(format(startOfDay(msg.timestamp), 'yyyy-MM-dd'));
    }
  }

  const sortedDays = Array.from(activeDays).sort();
  if (sortedDays.length === 0) {
    return { current: 0, longest: 0, dates: [], longestStreakDates: [] };
  }

  let currentStreak = 1;
  let longestStreak = 1;
  let currentStreakDates = [sortedDays[0]];
  let longestStreakDates = [sortedDays[0]];

  for (let i = 1; i < sortedDays.length; i++) {
    const prev = new Date(sortedDays[i - 1]);
    const curr = new Date(sortedDays[i]);
    const diffDays = differenceInDays(curr, prev);

    if (diffDays === 1) {
      currentStreak++;
      currentStreakDates.push(sortedDays[i]);
    } else {
      if (currentStreak > longestStreak) {
        longestStreak = currentStreak;
        longestStreakDates = [...currentStreakDates];
      }
      currentStreak = 1;
      currentStreakDates = [sortedDays[i]];
    }
  }

  // Check final streak
  if (currentStreak > longestStreak) {
    longestStreak = currentStreak;
    longestStreakDates = [...currentStreakDates];
  }

  // Current streak (from today backwards)
  const today = format(startOfDay(new Date()), 'yyyy-MM-dd');
  let current = 0;
  let currentDates: string[] = [];

  if (activeDays.has(today)) {
    current = 1;
    currentDates = [today];
    for (let i = sortedDays.length - 2; i >= 0; i--) {
      const prev = new Date(sortedDays[i + 1]);
      const curr = new Date(sortedDays[i]);
      if (differenceInDays(prev, curr) === 1) {
        current++;
        currentDates.unshift(sortedDays[i]);
      } else {
        break;
      }
    }
  }

  return {
    current,
    longest: longestStreak,
    dates: currentDates,
    longestStreakDates,
  };
}

function computeMomentsMetrics(messages: ParsedMessage[]) {
  const userMessages = messages.filter(m => !m.isSystem);
  const milestones: { messageNumber: number; message: MessageRef; label: string }[] = [];
  const milestoneNumbers = [1, 100, 500, 1000, 5000, 10000, 25000, 50000, 100000];

  for (let i = 0; i < userMessages.length; i++) {
    const msgNum = i + 1;
    if (milestoneNumbers.includes(msgNum)) {
      milestones.push({
        messageNumber: msgNum,
        message: {
          timestamp: format(userMessages[i].timestamp, "yyyy-MM-dd'T'HH:mm:ss"),
          content: userMessages[i].content.substring(0, 200),
        },
        label: `Pesan ke-${msgNum.toLocaleString('id-ID')}`,
      });
    }
  }

  // Anniversaries
  const firstMsg = userMessages[0];
  const anniversaries: { date: string; label: string; daysSince: number }[] = [];

  if (firstMsg) {
    const firstDate = startOfDay(firstMsg.timestamp);
    const today = startOfDay(new Date());
    const daysSince = differenceInDays(today, firstDate);

    for (let year = 1; year <= daysSince / 365; year++) {
      const anniversaryDate = new Date(firstDate);
      anniversaryDate.setFullYear(firstDate.getFullYear() + year);
      if (anniversaryDate <= today) {
        anniversaries.push({
          date: format(anniversaryDate, "yyyy-MM-dd"),
          label: `${year} tahun sejak pesan pertama`,
          daysSince: differenceInDays(today, anniversaryDate),
        });
      }
    }

    // Monthly anniversaries for first year
    for (let month = 1; month <= 12; month++) {
      const monthlyDate = new Date(firstDate);
      monthlyDate.setMonth(firstDate.getMonth() + month);
      if (monthlyDate <= today && daysSince < 365) {
        anniversaries.push({
          date: format(monthlyDate, "yyyy-MM-dd"),
          label: `${month} bulan sejak pesan pertama`,
          daysSince: differenceInDays(today, monthlyDate),
        });
      }
    }
  }

  return {
    firstMessage: firstMsg ? {
      timestamp: format(firstMsg.timestamp, "yyyy-MM-dd'T'HH:mm:ss"),
      content: firstMsg.content.substring(0, 200),
    } : null,
    message1000: milestones.find(m => m.messageNumber === 1000)?.message || null,
    message5000: milestones.find(m => m.messageNumber === 5000)?.message || null,
    message10000: milestones.find(m => m.messageNumber === 10000)?.message || null,
    anniversaries,
    milestones,
  };
}

function computeSentimentMetrics(messages: ParsedMessage[]) {
  let positive = 0, neutral = 0, negative = 0;
  const monthlySentiment: Record<string, { pos: number; neg: number; total: number }> = {};
  const byContact: Record<string, { positive: number; neutral: number; negative: number }> = {};

  for (const msg of messages) {
    if (msg.isSystem || msg.mediaType) continue;

    const content = msg.content.toLowerCase();
    let score = 0;

    for (const word of POSITIVE_WORDS) {
      if (content.includes(word)) score++;
    }
    for (const word of NEGATIVE_WORDS) {
      if (content.includes(word)) score--;
    }

    let sentiment: 'positive' | 'neutral' | 'negative' = 'neutral';
    if (score > 0) { sentiment = 'positive'; positive++; }
    else if (score < 0) { sentiment = 'negative'; negative++; }
    else { neutral++; }

    // Monthly
    const monthKey = format(msg.timestamp, 'yyyy-MM');
    if (!monthlySentiment[monthKey]) monthlySentiment[monthKey] = { pos: 0, neg: 0, total: 0 };
    monthlySentiment[monthKey].total++;
    if (sentiment === 'positive') monthlySentiment[monthKey].pos++;
    if (sentiment === 'negative') monthlySentiment[monthKey].neg++;

    // By contact
    if (!byContact[msg.sender]) byContact[msg.sender] = { positive: 0, neutral: 0, negative: 0 };
    byContact[msg.sender][sentiment]++;
  }

  // Trend: monthly sentiment score (-1 to 1)
  const trend = Object.entries(monthlySentiment)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([, v]) => v.total > 0 ? (v.pos - v.neg) / v.total : 0);

  return {
    positive,
    neutral,
    negative,
    trend,
    byContact,
  };
}

function computeStyleMetrics(messages: ParsedMessage[]) {
  const userMessages = messages.filter(m => !m.isSystem && !m.mediaType);
  if (userMessages.length === 0) {
    return {
      avgWordsPerMessage: 0,
      punctuationStyle: 'minimal' as const,
      capitalizationRatio: 0,
      emojiPerMessage: 0,
      avgMessageLength: 0,
      usesFormalLanguage: false,
      commonPhrases: [],
    };
  }

  let totalWords = 0;
  let capitalizedStart = 0;
  let totalEmojis = 0;
  let totalLength = 0;
  const emojiRegexPattern2 = emojiRegex();
  const emojiRegexGlobal2 = new RegExp(emojiRegexPattern2, 'g');
  const phraseCounts = new Map<string, number>();

  for (const msg of userMessages) {
    const content = msg.content.trim();
    totalLength += content.length;

    // Words
    const words = content.match(/\b\w+\b/g) || [];
    totalWords += words.length;

    // Capitalization
    if (content && content[0] === content[0].toUpperCase() && content[0] !== content[0].toLowerCase()) {
      capitalizedStart++;
    }

    // Emojis
    const emojis = content.match(emojiRegexGlobal2) || [];
    totalEmojis += emojis.length;

    // Common phrases (2-3 word sequences)
    for (let i = 0; i < words.length - 1; i++) {
      const phrase = words.slice(i, i + 2).join(' ');
      if (phrase.length > 5) {
        phraseCounts.set(phrase, (phraseCounts.get(phrase) || 0) + 1);
      }
    }
  }

  const avgWordsPerMessage = totalWords / userMessages.length;
  const capitalizationRatio = capitalizedStart / userMessages.length;
  const emojiPerMessage = totalEmojis / userMessages.length;
  const avgMessageLength = totalLength / userMessages.length;

  // Punctuation style
  let punctuationStyle: 'minimal' | 'standard' | 'expressive' | 'mixed' = 'standard';
  const puncCounts = userMessages.reduce((acc, msg) => {
    const content = msg.content;
    if (content.includes('!') || content.includes('?')) acc.expressive++;
    if (content.match(/[.!?]{2,}/)) acc.expressive += 2;
    if (!content.match(/[.!?]/)) acc.minimal++;
    else acc.standard++;
    return acc;
  }, { minimal: 0, standard: 0, expressive: 0 });

  if (puncCounts.expressive > puncCounts.standard && puncCounts.expressive > puncCounts.minimal) {
    punctuationStyle = 'expressive';
  } else if (puncCounts.minimal > puncCounts.standard) {
    punctuationStyle = 'minimal';
  } else {
    punctuationStyle = 'standard';
  }

  // Formal language detection (Indonesian formal markers)
  const formalMarkers = ['saya', 'anda', 'bersama', 'menggunakan', 'melakukan', 'terima kasih', 'mohon', 'silakan'];
  const informalMarkers = ['gue', 'lu', 'gw', 'elo', 'ga', 'gak', 'nggak', 'udah', 'udh', 'dah', 'sih', 'deh', 'kok'];
  let formalScore = 0, informalScore = 0;
  const allText = userMessages.map(m => m.content.toLowerCase()).join(' ');
  for (const w of formalMarkers) if (allText.includes(w)) formalScore++;
  for (const w of informalMarkers) if (allText.includes(w)) informalScore++;

  const commonPhrases = Array.from(phraseCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([phrase]) => phrase);

  return {
    avgWordsPerMessage,
    punctuationStyle,
    capitalizationRatio,
    emojiPerMessage,
    avgMessageLength,
    usesFormalLanguage: formalScore > informalScore,
    commonPhrases,
  };
}