/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface StudentProfile {
  studentName: string;
  studentId: string;
  university: string;
  companyName: string;
  position: string;
  advisorName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
}

export type SkillCategory = 
  | 'technical' 
  | 'problem_solving' 
  | 'communication' 
  | 'responsibility' 
  | 'creativity' 
  | 'adaptability';

export interface SkillDetails {
  key: SkillCategory;
  label: string; // Thai label
  enLabel: string; // English label
  color: string; // hex or tailwind class
  icon: string; // lucide icon name
  description: string; // short explaining Thai text
}

export interface QuestLog {
  id: string;
  title: string;
  description: string;
  category: SkillCategory;
  difficulty: 'easy' | 'medium' | 'hard';
  date: string; // YYYY-MM-DD
  xpAwarded: number;
  goldAwarded: number;
  weekNumber: number; // 1-indexed week calculated from startDate
  createdAt: string; // Iso Stirng
}

export interface UserStats {
  level: number;
  xp: number; // current level XP accumulation
  totalXp: number; // all-time accumulated XP
  gold: number;
  totalGoldEarned: number;
  questCount: number;
  streakDays: number;
}

export const SKILL_METRICS: Record<SkillCategory, SkillDetails> = {
  technical: {
    key: 'technical',
    label: 'งานด้านเทคนิคและเครื่องมือ',
    enLabel: 'Technical & Tools',
    color: '#3b82f6', // blue
    icon: 'Terminal',
    description: 'ทักษะที่เกี่ยวข้องกับการเขียนโปรแกรม ระบบไอที การใช้เครื่องมืออุปกรณ์ เละองค์ความรู้เฉพาะทางชั้นสูง'
  },
  problem_solving: {
    key: 'problem_solving',
    label: 'การคิดวิเคราะห์และแก้ปัญหา',
    enLabel: 'Problem Analyzing',
    color: '#10b981', // emerald
    icon: 'Brain',
    description: 'ทักษะการค้นหารากของปัญหา ค้นคว้าหาข้อมูล พัฒนาอัลกอริทึม ตลอดจนฝ่าฟันอุปสรรคเชิงเทคนิคที่ซับซ้อน'
  },
  communication: {
    key: 'communication',
    label: 'การสื่อสารและการประสานงาน',
    enLabel: 'Communication/Team',
    color: '#ec4899', // pink
    icon: 'MessageSquareShare',
    description: 'การนำเสนอผลงาน การประสานงานกับทีมงานและต่างแผนก การถามคำถามที่ดี และการเขียนบันทึกหรือคู่มือ'
  },
  responsibility: {
    key: 'responsibility',
    label: 'ความรับผิดชอบและระเบียบวินัย',
    enLabel: 'Discipline & Logic',
    color: '#f59e0b', // amber
    icon: 'ShieldCheck',
    description: 'การตรงต่อเวลา ส่งงานตามกำหนด ปฏิบัติติตามกฎระเบียบขององค์กร และความเพียรพยายามต่องานที่ได้รับมอบหมาย'
  },
  creativity: {
    key: 'creativity',
    label: 'ความคิดริเริ่มและออกแบบ',
    enLabel: 'Design & Creative',
    color: '#8b5cf6', // violet
    icon: 'Palette',
    description: 'ทักษะด้านการออกแบบหน้าจอสถาปัตยกรรม (UX/UI) นวัตกรรมใหม่ โครงสร้าที่รอบคอบ รังสรรค์ความงามและประโยชน์ใช้สอย'
  },
  adaptability: {
    key: 'adaptability',
    label: 'การพัฒนาตนเองและการปรับตัว',
    enLabel: 'Learning Speed',
    color: '#06b6d4', // cyan
    icon: 'Activity',
    description: 'ความรวดเร็วในการเรียนรู้สิ่งใหม่ การรับฟัง Feedback เพื่อปรับปรุงแก้ไข และความยืดหยุ่นภายใต้สถานการณ์เปลี่ยนไป'
  }
};

export const DIFFICULTY_SETTINGS = {
  easy: {
    xp: 100,
    gold: 50,
    label: 'ง่าย (Easy)',
    color: 'text-green-500 bg-green-50 dark:bg-green-950/20 border-green-200',
    stars: 1,
  },
  medium: {
    xp: 200,
    gold: 100,
    label: 'ปานกลาง (Medium)',
    color: 'text-amber-500 bg-amber-50 dark:bg-amber-950/20 border-amber-200',
    stars: 2,
  },
  hard: {
    xp: 300,
    gold: 150,
    label: 'ยากมาก (Hard)',
    color: 'text-red-500 bg-red-50 dark:bg-red-950/20 border-red-200',
    stars: 3,
  }
};

export const XP_PER_LEVEL = 500; // XP needed dynamically increases or is static. Under the prompt's formula: "XP ที่ต้องการเพื่อเลเวลถัดไป = Level * 500"
