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
  // 1. Waktu aktif: Siang (06-18) vs Malam (19-05)
  const dayMsgs = data.volume.byHour.slice(6, 19).reduce((a, b) => a + b, 0);
  const nightMsgs = data.meta.totalMessages - dayMsgs;
  const isNight = nightMsgs > dayMsgs * 0.9;
  const t1: ChatTrait = isNight
    ? { letter: 'M', label: 'Kalong Malam' }
    : { letter: 'S', label: 'Anak Siang' };

  // 2. Pola kirim: Spam bertubi-tubi vs Satu tarikan
  const doubleRatio = data.content.doubleTextRatio ?? 0.35;
  const isBurst = doubleRatio >= 0.32;
  const t2: ChatTrait = isBurst
    ? { letter: 'B', label: 'Kirim Bertubi' }
    : { letter: 'T', label: 'Satu Tarikan' };

  // 3. Isi pesan: Dominan Teks vs Kaya Media/Stiker
  const mediaRatio = data.media.mediaPerMessageRatio ?? 0;
  const isMedia = mediaRatio >= 0.22;
  const t3: ChatTrait = isMedia
    ? { letter: 'V', label: 'Kaya Stiker & Media' }
    : { letter: 'K', label: 'Dominan Teks' };

  // 4. Kecepatan balas: Gerak Cepat vs Santai
  const avgReply = data.dynamics.avgReplyTimeMinutes || 15;
  const isFast = avgReply <= 15;
  const t4: ChatTrait = isFast
    ? { letter: 'G', label: 'Gerak Cepat' }
    : { letter: 'A', label: 'Santai Aja' };

  const letters: [string, string, string, string] = [
    t1.letter,
    t2.letter,
    t3.letter,
    t4.letter,
  ];
  const code = letters.join(' · ');

  let archetype = 'Duo Walkie-Talkie';
  let tagline = 'Setiap isi kepala langsung diketik, satu baris demi satu baris.';
  let rarityLabel = '6,2% CHAT · TELEPATI INSTAN';

  if (isNight && isBurst && isFast) {
    archetype = 'Sindikat Tengah Malam';
    tagline = 'Otak baru aktif maksimal setelah matahari terbenam, tanpa filter.';
    rarityLabel = '4,8% CHAT · ENERGI MALAM';
  } else if (!isNight && !isBurst && !isFast) {
    archetype = 'Penulis Surat Kalem';
    tagline = 'Balasnya tenang, paragrafnya rapi, anti spam bertubi-tubi.';
    rarityLabel = '9,1% CHAT · TENANG & KONSISTEN';
  } else if (isMedia && isFast) {
    archetype = 'Pasukan Meme & Stiker';
    tagline = 'Ngapain ngetik panjang kalau satu stiker sudah mewakili?';
    rarityLabel = '7,4% CHAT · GAYA VISUAL';
  } else if (!isFast && isBurst) {
    archetype = 'Penebar Cliffhanger';
    tagline = 'Lima chat beruntun, lalu menghilang sampai besok.';
    rarityLabel = '8,3% CHAT · RITME ACAK';
  } else if (isNight && !isFast) {
    archetype = 'Catatan Harian Malam';
    tagline = 'Obrolan mendalam pas dunia sudah mulai sepi.';
    rarityLabel = '5,9% CHAT · NOKTURNAL';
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
  // Novel Laskar Pelangi sekitar ~85.000 kata
  const ratio = totalWords / 85000;
  if (ratio >= 0.25) {
    return `${ratio.toFixed(1).replace('.', ',')}× novel Laskar Pelangi`;
  }
  const pages = Math.max(1, Math.round(totalWords / 300));
  return `setara ${pages} halaman buku`;
}

export function getPeakHourPersona(hour: number): { title: string; subtitle: string } {
  if (hour >= 5 && hour < 9) {
    return {
      title: 'Sapaan Pagi.',
      subtitle: 'Cek ombak dan mulai hari sebelum aktivitas padat.',
    };
  }
  if (hour >= 9 && hour < 12) {
    return {
      title: 'Mode Produktif.',
      subtitle: 'Jam sibuk penuh update cepat dan koordinasi.',
    };
  }
  if (hour >= 12 && hour < 15) {
    return {
      title: 'Ramai Jam Istirahat.',
      subtitle: 'Obrolan santai dan diskusi di sela makan siang.',
    };
  }
  if (hour >= 15 && hour < 18) {
    return {
      title: 'Arus Sore Hari.',
      subtitle: 'Menutup hari dengan obrolan yang terus mengalir.',
    };
  }
  if (hour >= 18 && hour < 22) {
    return {
      title: 'Puncak Malam Hari.',
      subtitle: 'Rekap seharian dan cerita santai jadi acara utama.',
    };
  }
  return {
    title: 'Sesi Tengah Malam.',
    subtitle: 'Yang lain sudah tidur, ruang chat ini masih menyala.',
  };
}

export function formatHour24(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}
