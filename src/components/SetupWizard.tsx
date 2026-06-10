/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { StudentProfile, QuestLog } from '../types';
import { 
  Building2, 
  Calendar, 
  User, 
  GraduationCap, 
  Briefcase, 
  Sparkles, 
  BookOpen, 
  Award,
  Terminal,
  Brain,
  MessageSquareShare,
  ShieldCheck,
  Palette,
  Activity
} from 'lucide-react';
import { motion } from 'motion/react';
import { soundSynth } from '../utils';

interface SetupWizardProps {
  onComplete: (profile: StudentProfile, initialQuests?: QuestLog[]) => void;
}

export default function SetupWizard({ onComplete }: SetupWizardProps) {
  const [studentName, setStudentName] = useState('');
  const [studentId, setStudentId] = useState('');
  const [university, setUniversity] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [position, setPosition] = useState('');
  const [advisorName, setAdvisorName] = useState('');
  const [startDate, setStartDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [endDate, setEndDate] = useState(() => {
    const defaultEnd = new Date();
    defaultEnd.setMonth(defaultEnd.getMonth() + 4); // Standard 4 months
    return defaultEnd.toISOString().split('T')[0];
  });

  const [formError, setFormError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName || !studentId || !university || !companyName || !position || !startDate || !endDate) {
      setFormError('กรุณากรอกข้อมูลที่จำเป็นให้ครบถ้วนนะครับ');
      return;
    }
    
    const profile: StudentProfile = {
      studentName,
      studentId,
      university,
      companyName,
      position,
      advisorName: advisorName || 'พี่เลี้ยงฝึกงาน',
      startDate,
      endDate
    };
    
    soundSynth.playQuestSuccessSound();
    onComplete(profile);
  };

  const handleLoadSampleData = () => {
    // Generate beautiful pre-populated simulation data representive of a real React developer internship
    const startObj = new Date();
    startObj.setDate(startObj.getDate() - 25); // started 25 days ago
    const startStr = startObj.toISOString().split('T')[0];
    
    const endObj = new Date(startObj);
    endObj.setMonth(endObj.getMonth() + 4);
    const endStr = endObj.toISOString().split('T')[0];

    const sampleProfile: StudentProfile = {
      studentName: 'ณภัทร สิริวัฒนาเลิศ',
      studentId: '1660998877',
      university: 'มหาวิทยาลัยแห่งนวัตกรรมและการพัฒนา (BU)',
      companyName: 'บริษัท เทคโซลูชันท์ คอร์ปอเรชัน จำกัด (Tech Solutions Co., Ltd.)',
      position: 'Front-end Developer Intern (React)',
      advisorName: 'ดร. สมชาย มงคลดี / พี่เอก (Technical Mentor)',
      startDate: startStr,
      endDate: endStr
    };

    // Generated 15 historical beautiful daily quests showing different skills, dates, and rewarding Gold & XP
    const sampleQuests: QuestLog[] = [
      {
        id: 'q1',
        title: 'ปฐมนิเทศฝึกงานและเซ็ตอัปโปรเจกต์ (Git & environment setup)',
        description: 'เข้าร่วมปฐมนิเทศ แนะนำทีมงาน และโคลนโปรเจกต์หลักลงเครื่อง ติดตั้ง Docker และทดสอบรันแอปพลิเคชันเวอร์ชันเครื่องเซ็ตอัปตัวแปรสภาพแวดล้อม (.env)',
        category: 'technical',
        difficulty: 'easy',
        date: new Date(startObj.getTime() + 0 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 100,
        goldAwarded: 50,
        weekNumber: 1,
        createdAt: new Date(startObj.getTime() + 0 * 1000).toISOString()
      },
      {
        id: 'q2',
        title: 'ออกแบบหน้าจอ UI สำหรับระบบจัดอาหารกลางวันพนักงาน (Figma)',
        description: 'ออกแบบ Wireframe และ High-Fidelity App UI ใน Figma โดยอิงตาม Design System ของแบรนด์ และส่งเข้าประชุมรีวิวกับพี่ดีไซเนอร์',
        category: 'creativity',
        difficulty: 'medium',
        date: new Date(startObj.getTime() + 1 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 200,
        goldAwarded: 100,
        weekNumber: 1,
        createdAt: new Date(startObj.getTime() + 1 * 1000).toISOString()
      },
      {
        id: 'q3',
        title: 'พัฒนาโมดูลการพิสูจน์ตัวตนผู้ใช้งาน (React Login & OTP Verification)',
        description: 'สร้างคอมโพเนนต์ฟอร์ม Login ป้องกันข้อผิดพลาดในข้อมูลที่ป้อน เชื่อมต่อ API ส่ง SMS OTP และจัดการสเตท JWT ด้วย React Context',
        category: 'technical',
        difficulty: 'hard',
        date: new Date(startObj.getTime() + 2 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 300,
        goldAwarded: 150,
        weekNumber: 1,
        createdAt: new Date(startObj.getTime() + 2 * 1000).toISOString()
      },
      {
        id: 'q4',
        title: 'แก้ไขบั๊กประสิทธิภาพหน้าแดชบอร์ดโหลดช้า (Performance Optimization)',
        description: 'ใช้ React Profiler วิเคราะห์ปัญหา Re-render ซ้ำซ้อนทางโครงสร้าง ลดการเรนเดอร์ลง 60% โดยทำ React.memo และ useMemo สำหรับข้อมูลขนาดยาว',
        category: 'problem_solving',
        difficulty: 'hard',
        date: new Date(startObj.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 300,
        goldAwarded: 150,
        weekNumber: 1,
        createdAt: new Date(startObj.getTime() + 3 * 1000).toISOString()
      },
      {
        id: 'q5',
        title: 'เข้าประชุมวางแผน Sprint และนำเสนอการออกแบบโมดูลงานตนเอง',
        description: 'รายงานผลงานสัปดาห์แรก แลกเปลี่ยนข้อคิดเห็น และตอบคำถามผู้ร่วมทีมในการประชุม Sprint Planning ช่วยประเมินคะแนน Story Points ในทีม',
        category: 'communication',
        difficulty: 'easy',
        date: new Date(startObj.getTime() + 4 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 100,
        goldAwarded: 50,
        weekNumber: 1,
        createdAt: new Date(startObj.getTime() + 4 * 1000).toISOString()
      },
      {
        id: 'q6',
        title: 'จัดทำคู่มือและอธิบายวิธีการใช้งานโมดูลงาน (Developer Manual)',
        description: 'เขียนเอกสารรายละเอียดของคอมโพเนนต์และการเรียกใช้ API (API endpoints) ในรูปแบบ Markdown ลงบนระบบ Wiki ของบริษัท',
        category: 'responsibility',
        difficulty: 'medium',
        date: new Date(startObj.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 200,
        goldAwarded: 100,
        weekNumber: 2,
        createdAt: new Date(startObj.getTime() + 7 * 1000).toISOString()
      },
      {
        id: 'q7',
        title: 'เรียนรู้เทคนิคการทำงานกับฐานข้อมูล NoSQL และร่วมแนะแนวระบบ',
        description: 'เข้าเรียนคอร์สย่อยระบบ Firebase ที่พ่อนิเทศนิยายและทดสอบออกแบบโครงสร้าง Firestore คอลเลกชันเพื่อสอดรับกับฟร้อนเอนด์',
        category: 'adaptability',
        difficulty: 'medium',
        date: new Date(startObj.getTime() + 8 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 200,
        goldAwarded: 100,
        weekNumber: 2,
        createdAt: new Date(startObj.getTime() + 8 * 1000).toISOString()
      },
      {
        id: 'q8',
        title: 'เขียนโค้ดฟีเจอร์อัปโหลดภาพด้วยความปลอดภัยและบีบอัดภาพระดับเซิร์ฟเวอร์',
        description: 'พัฒนาคอมโพเนนต์ที่ผู้ใช้อัปโหลดภาพโปรไฟล์ ทำระบบ Drag & Drop แฟล็กขนาดไฟล์ และเข้ารหัสไฟล์ส่ง API',
        category: 'technical',
        difficulty: 'medium',
        date: new Date(startObj.getTime() + 9 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 200,
        goldAwarded: 100,
        weekNumber: 2,
        createdAt: new Date(startObj.getTime() + 9 * 1000).toISOString()
      },
      {
        id: 'q9',
        title: 'เขียนเทสเคสแบบ Unit Test ให้ครอบคลุมการทำงานฟังก์ชั่นการคำนวณเงิน',
        description: 'ศึกษาและเริ่มใช้ Vitest / React Testing Library เพื่อจำลองสเตทการทำงานและรันพฤติกรรม มี Coverage สุงสุด 85%',
        category: 'problem_solving',
        difficulty: 'hard',
        date: new Date(startObj.getTime() + 10 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 300,
        goldAwarded: 150,
        weekNumber: 2,
        createdAt: new Date(startObj.getTime() + 10 * 1000).toISOString()
      },
      {
        id: 'q10',
        title: 'แก้ไขและปรับแต่ง Typography และโครงสร้างให้สอดรับตาม WCAG (Accessibility)',
        description: 'แก้ไขสีฟอนต์ที่มี Contrast ต่ำ เพิ่มแท็ก ARIA Label ให้เหมาะสมกับการใช้งาน Screen Reader และระบบสามารถควบคุมด้วยคีย์บอร์ด',
        category: 'creativity',
        difficulty: 'medium',
        date: new Date(startObj.getTime() + 14 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 200,
        goldAwarded: 100,
        weekNumber: 3,
        createdAt: new Date(startObj.getTime() + 14 * 1000).toISOString()
      },
      {
        id: 'q11',
        title: 'ประสานงานกับทีมงานต่างแผนกเรื่องปัญหาสิทธิ์การเข้าถึง API แดชบอร์ด',
        description: 'ส่งรายงานสรุปและเข้าคุยแผนก DevOps เพื่อปลดบล็อก CORS ในการดึงข้อมูลจาก Server-stage ทำให้ระบบเชื่อมโยงได้อย่างเรียบร้อย',
        category: 'communication',
        difficulty: 'medium',
        date: new Date(startObj.getTime() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 200,
        goldAwarded: 100,
        weekNumber: 3,
        createdAt: new Date(startObj.getTime() + 15 * 1000).toISOString()
      },
      {
        id: 'q12',
        title: 'ส่งสรุปรายงานความคืบหน้าการฝึกงานช่วงครึ่งสัปดาห์แรกวิริยะคุณธรรม',
        description: 'จัดทำแบบรายงานสรุปสลิปเวลาทำงาน และเขียนบันทึกส่งอาจารย์ตามกฎข้อบังคับของมหาวิทยาลัยอย่างรอบคอบและไม่มีส่งช้า',
        category: 'responsibility',
        difficulty: 'easy',
        date: new Date(startObj.getTime() + 16 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 100,
        goldAwarded: 50,
        weekNumber: 3,
        createdAt: new Date(startObj.getTime() + 16 * 1000).toISOString()
      },
      {
        id: 'q13',
        title: 'รับประเด็นและร่วมวิจารณ์แก้ไของค์รวมเว็บบอร์ด (Refactoring)',
        description: 'รับเอาคติชนจากพี่เมนทอร์ ปรับเอาคอนสตรักชั่นการเขียนซุ่มจัดหมวดหมู่โมเดลใหม่ตามมาตรฐานสากล DRY & clean code',
        category: 'adaptability',
        difficulty: 'hard',
        date: new Date(startObj.getTime() + 21 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 300,
        goldAwarded: 150,
        weekNumber: 4,
        createdAt: new Date(startObj.getTime() + 21 * 1000).toISOString()
      },
      {
        id: 'q14',
        title: 'พัฒนาโมดูล Export ข้อมูลธุรกรรมลูกค้าออกมารูปแบบ Excel/CSV',
        description: 'ใช้ไลบรารีและจัดการปรับความเข้ากันได้ให้ดาวน์โหลดแบบสตรีมไฟล์เพื่อประหยัดแรมและรองรับข้อมูลสูงสุดสี่แสนแถวโดยไม่ล่ม',
        category: 'technical',
        difficulty: 'hard',
        date: new Date(startObj.getTime() + 22 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 300,
        goldAwarded: 150,
        weekNumber: 4,
        createdAt: new Date(startObj.getTime() + 22 * 1000).toISOString()
      },
      {
        id: 'q15',
        title: 'จัดทำสไลด์และพร้อมประกวดผลงานหน้าบอร์ดแผนกพัฒนาโปรแกรมหลัก',
        description: 'ประมวลผลงานภาพพัมนาระยะแรก ซ้อมพรีเซ้นต์เวลาเก้านาที และรับฟังการรีวิวจากผู้บริหารในระดับแผนกไอทีอย่างกล้าหาญ',
        category: 'communication',
        difficulty: 'hard',
        date: new Date(startObj.getTime() + 23 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        xpAwarded: 300,
        goldAwarded: 150,
        weekNumber: 4,
        createdAt: new Date(startObj.getTime() + 23 * 1000).toISOString()
      }
    ];

    soundSynth.playLevelUpSound();
    onComplete(sampleProfile, sampleQuests);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col justify-center items-center p-4 selection:bg-blue-500 selection:text-white" id="setup_wizard_container">
      {/* Dynamic Background Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-50 z-0"></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-2xl bg-slate-800/80 backdrop-blur-md rounded-2xl border border-slate-700/60 shadow-2xl p-6 md:p-8 relative z-10 overflow-hidden"
        id="setup_card"
      >
        {/* Sparkle highlights */}
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Sparkles className="w-24 h-24 text-blue-400 animate-pulse" />
        </div>

        <div className="text-center mb-8" id="setup_header">
          <div className="inline-flex items-center justify-center p-3 bg-blue-500/10 rounded-2xl border border-blue-500/20 text-blue-400 mb-3 hover:scale-105 transition-transform">
            <Award className="w-10 h-10" />
          </div>
          <h1 className="text-2xl md:text-3xl font-heading font-bold text-slate-100 tracking-tight">
            Co-op Diary &amp; Skill Progression
          </h1>
          <p className="text-slate-400 text-sm mt-1 max-w-md mx-auto">
            เปลี่ยนบันทึกสหกิจศึกษารายวันแสนธรรมดา ให้กลายเป็นความทักษะการผจญภัยในโลกแห่งความเป็นจริง! สะสม XP พัฒนาสถานะ แผนภูมิตัวชี้วัด และพิมพ์รายงานวิชาการง่าย ๆ
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5" id="setup_form">
          {formError && (
            <div className="p-3 text-sm text-red-400 bg-red-950/20 border border-red-500/30 rounded-lg text-center" id="setup_error">
              ❌ {formError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Student Info */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-blue-400" /> ชื่อ-นามสกุลนักศึกษา *
              </label>
              <input
                id="input_student_name"
                type="text"
                value={studentName}
                onChange={(e) => { setStudentName(e.target.value); setFormError(''); }}
                placeholder="เช่น นายปฐพี รักดี"
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-blue-400" /> รหัสนักศึกษา *
              </label>
              <input
                id="input_student_id"
                type="text"
                value={studentId}
                onChange={(e) => { setStudentId(e.target.value); setFormError(''); }}
                placeholder="เช่น 166XXXXXXXX"
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-emerald-400" /> มหาวิทยาลัย / สถาบัน *
              </label>
              <input
                id="input_university"
                type="text"
                value={university}
                onChange={(e) => { setUniversity(e.target.value); setFormError(''); }}
                placeholder="เช่น มหาวิทยาลัยกรุงเทพ"
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-emerald-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5 text-emerald-400" /> ชื่อสถานประกอบการ / บริษัท *
              </label>
              <input
                id="input_company"
                type="text"
                value={companyName}
                onChange={(e) => { setCompanyName(e.target.value); setFormError(''); }}
                placeholder="เช่น บริษัท นวัตกรรมล้ำเลิศ จำกัด"
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-emerald-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5 text-violet-400" /> ตำแหน่งงานฝึกปฏิบัติสหกิจ *
              </label>
              <input
                id="input_position"
                type="text"
                value={position}
                onChange={(e) => { setPosition(e.target.value); setFormError(''); }}
                placeholder="เช่น Software Engineer Intern"
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-violet-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-violet-400" /> พี่เลี้ยง / อาจารย์ที่ปรึกษา
              </label>
              <input
                id="input_advisor"
                type="text"
                value={advisorName}
                onChange={(e) => { setAdvisorName(e.target.value); }}
                placeholder="เช่น พี่พัทธ์ (Front-end Mentor) แนะนำได้"
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-violet-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 transition-colors"
              />
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-pink-400" /> วันที่เริ่มฝึกงาน *
              </label>
              <input
                id="input_start_date"
                type="date"
                value={startDate}
                onChange={(e) => { setStartDate(e.target.value); setFormError(''); }}
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-pink-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 transition-colors"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-pink-400" /> วันที่สิ้นสุดฝึกงาน *
              </label>
              <input
                id="input_end_date"
                type="date"
                value={endDate}
                onChange={(e) => { setEndDate(e.target.value); setFormError(''); }}
                className="w-full bg-slate-900/50 border border-slate-700 focus:border-pink-500 outline-none rounded-lg px-3.5 py-2 text-sm text-slate-100 transition-colors"
                required
              />
            </div>
          </div>

          <div className="pt-4 flex flex-col sm:flex-row gap-3">
            <button
              id="btn_load_sample_data"
              type="button"
              onClick={handleLoadSampleData}
              className="flex-1 sm:order-1 flex items-center justify-center gap-2 bg-slate-700/50 hover:bg-slate-700 border border-slate-600 hover:border-slate-500 text-slate-200 font-medium py-2 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-400" />
              จำลองข้อมูลตัวอย่างด่วน 🚀
            </button>

            <button
              id="btn_start_adventure"
              type="submit"
              className="flex-1 sm:order-2 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-2 px-4 rounded-xl text-sm transition-all shadow-lg shadow-blue-500/10 active:scale-95 cursor-pointer"
            >
              เริ่มต้นผจญภัยบันทึกงาน
            </button>
          </div>
        </form>

        {/* Demo Disclaimer */}
        <p className="text-center text-xs text-slate-500 mt-6 select-none">
          * ข้อมูลทั้งหมดจะถูกจัดเก็บอย่างปลอดภัยบนเว็บบราวเซอร์ของคุณ (LocalStorage) เพื่อความเป็นส่วนตัวสูงสุด *
        </p>
      </motion.div>
    </div>
  );
}
