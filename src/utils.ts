/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Calculates the cooperative internship week number based on the start date.
 * Week 1 represents Day 1 to Day 7 of the internship.
 */
export function calculateInternshipWeek(startDateStr: string, currentDateStr: string): number {
  if (!startDateStr || !currentDateStr) return 1;
  
  const start = new Date(startDateStr);
  const current = new Date(currentDateStr);
  
  // Reset hours to avoid DST anomalies
  start.setHours(0, 0, 0, 0);
  current.setHours(0, 0, 0, 0);
  
  const diffTime = current.getTime() - start.getTime();
  if (diffTime < 0) return 1; // Prior to start date is counted as week 1
  
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
  return Math.floor(diffDays / 7) + 1;
}

/**
 * Formats a date string in typical Thai format (e.g. 10 มิ.ย. 2569)
 */
export function formatThaiDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const thMonths = [
    'ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.',
    'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'
  ];
  
  const day = date.getDate();
  const month = thMonths[date.getMonth()];
  const year = date.getFullYear() + 543; // convert to Buddhist Era (B.E.)
  
  return `${day} ${month} ${year}`;
}

/**
 * Formats full Thai date version for reports
 */
export function formatFullThaiDate(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return dateStr;
  
  const thFullMonths = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];
  
  const day = date.getDate();
  const month = thFullMonths[date.getMonth()];
  const year = date.getFullYear() + 543;
  
  return `วันที ${day} เดือน ${month} พ.ศ. ${year}`;
}

/**
 * Retro game audio synthesizer using Web Audio API.
 * High versatility, 100% offline-compatible, does not block on load.
 */
class GameSoundSynth {
  private ctx: AudioContext | null = null;

  private initCtx() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
    return this.ctx;
  }

  playCoinSound() {
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.type = 'sine'; // metallic-ish sweet note
      osc.frequency.setValueAtTime(587.33, now); // D5
      osc.frequency.setValueAtTime(880, now + 0.08); // A5

      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {
      console.warn('Audio synthesis not supported or blocked by permissions', e);
    }
  }

  playLevelUpSound() {
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      const freqs = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99, 1046.50]; // Beautiful C major arpeggio
      const noteDuration = 0.07;
      
      freqs.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle'; // warm retro chiptune vibe
        osc.frequency.setValueAtTime(freq, now + idx * noteDuration);
        
        gain.gain.setValueAtTime(0, now);
        gain.gain.linearRampToValueAtTime(0.07, now + idx * noteDuration + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + (idx + 1) * noteDuration + 0.1);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(now + idx * noteDuration);
        osc.stop(now + (idx + 1) * noteDuration + 0.2);
      });
    } catch (e) {
      console.warn('Audio synthesis failed', e);
    }
  }

  playQuestSuccessSound() {
    try {
      const ctx = this.initCtx();
      const now = ctx.currentTime;
      
      const o1 = ctx.createOscillator();
      const o2 = ctx.createOscillator();
      const gain = ctx.createGain();
      
      o1.type = 'triangle';
      o1.frequency.setValueAtTime(392.00, now); // G4
      o1.frequency.setValueAtTime(523.25, now + 0.1); // C5
      o1.frequency.setValueAtTime(659.25, now + 0.2); // E5
      
      o2.type = 'sine';
      o2.frequency.setValueAtTime(196.00, now); // G3
      o2.frequency.setValueAtTime(261.63, now + 0.1); // C4
      o2.frequency.setValueAtTime(329.63, now + 0.2); // E4

      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      
      o1.connect(gain);
      o2.connect(gain);
      gain.connect(ctx.destination);
      
      o1.start(now);
      o2.start(now);
      o1.stop(now + 0.5);
      o2.stop(now + 0.5);
    } catch (e) {
      console.warn('Audio synthesis failed', e);
    }
  }
}

export const soundSynth = new GameSoundSynth();

/**
 * Calculates the level-up XP threshold dynamically or statically.
 * Under student prompt's exact criteria: "XP ที่ต้องการเพื่อเลเวลถัดไป = Level * 500"
 */
export function getXpRequiredForNextLevel(currentLevel: number): number {
  return currentLevel * 500;
}

/**
 * Clean HTML helper to map level colors and badges.
 */
export function getLevelRankTitle(level: number): { title: string; color: string } {
  if (level < 2) return { title: 'นักศึกษาฝึกงานขี้อาย (Novice Intern)', color: 'text-gray-400 bg-gray-100 dark:bg-gray-800' };
  if (level < 5) return { title: 'บั๊กคิลเลอร์ผู้ปราดเปรียว (Bug Slayer)', color: 'text-blue-500 bg-blue-50 dark:bg-blue-900/30' };
  if (level < 10) return { title: 'จอมเวทย์ประสานสิบทิศ (Team Conjurer)', color: 'text-purple-500 bg-purple-50 dark:bg-purple-900/30' };
  if (level < 15) return { title: 'อาจารย์น้อยวิจิตรศิลป์ (UI Sorcerer)', color: 'text-pink-500 bg-pink-50 dark:bg-pink-900/30' };
  return { title: 'เทพาผู้เสร็จสิ้นสหกิจกรรม (Co-op Legend)', color: 'text-amber-500 bg-amber-50 dark:bg-amber-900/30 font-bold border border-amber-300 animate-pulse' };
}
