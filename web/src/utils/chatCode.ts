import type { WrappedData } from '@whatsapp-wrapped/shared';

export interface ChatTrait {
  letter: string;
  label: string;
}

export interface ChatCodeResult {
  code: string;
  letters: [string, string, string, string];
  archetype: string;
  tagline: string;
  rarityLabel: string;
  traits: [ChatTrait, ChatTrait, ChatTrait, ChatTrait];
}

export function computeChatCode(data: WrappedData): ChatCodeResult {
  // 1. Time of day: Daylight (06-18) vs Night (19-05)
  const dayMsgs = data.volume.byHour.slice(6, 19).reduce((a, b) => a + b, 0);
  const nightMsgs = data.meta.totalMessages - dayMsgs;
  const isNight = nightMsgs > dayMsgs * 0.9;
  const t1: ChatTrait = isNight
    ? { letter: 'N', label: 'Night Owls' }
    : { letter: 'D', label: 'Daylight Chat' };

  // 2. Cadence: Burst/Double-Texters vs Steady
  const doubleRatio = data.content.doubleTextRatio ?? 0.35;
  const isBurst = doubleRatio >= 0.32;
  const t2: ChatTrait = isBurst
    ? { letter: 'B', label: 'Double-Texters' }
    : { letter: 'S', label: 'Single-Shot' };

  // 3. Medium: Text-Heavy vs Media-Rich
  const mediaRatio = data.media.mediaPerMessageRatio ?? 0;
  const isMedia = mediaRatio >= 0.22;
  const t3: ChatTrait = isMedia
    ? { letter: 'M', label: 'Media-Rich' }
    : { letter: 'T', label: 'Text-Heavy' };

  // 4. Reply Speed: Fast Replies vs Chill Pace
  const avgReply = data.dynamics.avgReplyTimeMinutes || 15;
  const isFast = avgReply <= 15;
  const t4: ChatTrait = isFast
    ? { letter: 'F', label: 'Fast Replies' }
    : { letter: 'C', label: 'Chill Pace' };

  const letters: [string, string, string, string] = [
    t1.letter,
    t2.letter,
    t3.letter,
    t4.letter,
  ];
  const code = letters.join(' · ');

  let archetype = 'The Walkie-Talkie Duo';
  let tagline = 'Every thought typed immediately, one line at a time.';
  let rarityLabel = '6.2% OF CHATS · INSTANT TELEPATHY';

  if (isNight && isBurst && isFast) {
    archetype = 'The Midnight Syndicate';
    tagline = 'Peak brainwaves activate after sunset, zero filter.';
    rarityLabel = '4.8% OF CHATS · LATE-NIGHT ENERGY';
  } else if (!isNight && !isBurst && !isFast) {
    archetype = 'The Thoughtful Letters';
    tagline = 'Unrushed replies, deliberate paragraphs, zero spam.';
    rarityLabel = '9.1% OF CHATS · CALM & STEADY';
  } else if (isMedia && isFast) {
    archetype = 'The Meme Dispatch';
    tagline = 'Why type ten words when one sticker says it all?';
    rarityLabel = '7.4% OF CHATS · VISUAL STORYTELLERS';
  } else if (!isFast && isBurst) {
    archetype = 'The Cliffhanger Drop';
    tagline = 'Five messages in a row, then radio silence until tomorrow.';
    rarityLabel = '8.3% OF CHATS · CHAOTIC RHYTHM';
  } else if (isNight && !isFast) {
    archetype = 'The After-Hours Journal';
    tagline = 'Deep evening catch-ups when the world finally quiets down.';
    rarityLabel = '5.9% OF CHATS · NOCTURNAL';
  }

  return {
    code,
    letters,
    archetype,
    tagline,
    rarityLabel,
    traits: [t1, t2, t3, t4],
  };
}

export function getBookComparison(totalWords: number): string {
  // The Hobbit is ~95,000 words
  const ratio = totalWords / 95000;
  if (ratio >= 0.25) {
    return `${ratio.toFixed(1)}× The Hobbit`;
  }
  const essayPages = Math.max(1, Math.round(totalWords / 300));
  return `${essayPages} halaman novel`;
}

export function getPeakHourPersona(hour: number): { title: string; subtitle: string } {
  if (hour >= 5 && hour < 9) {
    return {
      title: 'Early Bird Sync.',
      subtitle: 'Morning check-ins before the day even starts.',
    };
  }
  if (hour >= 9 && hour < 12) {
    return {
      title: 'Morning Grind.',
      subtitle: 'Prime focus hours filled with rapid-fire updates.',
    };
  }
  if (hour >= 12 && hour < 15) {
    return {
      title: 'Midday Rush.',
      subtitle: 'Lunch-break debates and afternoon momentum.',
    };
  }
  if (hour >= 15 && hour < 18) {
    return {
      title: 'Golden Hour Flow.',
      subtitle: 'Wrapping up the day with nonstop threads.',
    };
  }
  if (hour >= 18 && hour < 22) {
    return {
      title: 'Post-Dinner Buzz.',
      subtitle: 'Evening debriefs are your daily main event.',
    };
  }
  return {
    title: 'Midnight Confessions.',
    subtitle: 'Everyone else is asleep; your chat is wide awake.',
  };
}

export function formatHour12(hour: number): string {
  if (hour === 0) return '12 AM';
  if (hour < 12) return `${hour} AM`;
  if (hour === 12) return '12 PM';
  return `${hour - 12} PM`;
}
