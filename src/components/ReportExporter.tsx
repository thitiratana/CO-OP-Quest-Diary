/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { StudentProfile, QuestLog, SKILL_METRICS } from '../types';
import { 
  Download, 
  Printer, 
  Copy, 
  FileText, 
  Calendar, 
  User, 
  Building, 
  Check, 
  HelpCircle,
  Sparkles,
  Award
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { formatThaiDate, formatFullThaiDate, soundSynth } from '../utils';

interface ReportExporterProps {
  quests: QuestLog[];
  profile: StudentProfile;
}

export default function ReportExporter({ quests, profile }: ReportExporterProps) {
  const [copied, setCopied] = useState(false);
  const [downloadFormat, setDownloadFormat] = useState<'text' | 'csv'>('text');

  // Groups and sorts quests by week number and daily dates
  const groupedQuestsByWeek = useMemo(() => {
    const groups: Record<number, QuestLog[]> = {};
    
    quests.forEach(q => {
      const wk = q.weekNumber;
      if (!groups[wk]) {
        groups[wk] = [];
      }
      groups[wk].push(q);
    });

    // Sort items within each week by date ascending
    Object.keys(groups).forEach(wk => {
      groups[parseInt(wk)].sort((a, b) => a.date.localeCompare(b.date));
    });

    return groups;
  }, [quests]);

  const sortedWeekKeys = useMemo(() => {
    return Object.keys(groupedQuestsByWeek)
      .map(k => parseInt(k))
      .sort((a, b) => a - b);
  }, [groupedQuestsByWeek]);

  // Generate copyable plain text formatted beautifully
  const generatePlainTextReport = () => {
    let output = '';
    output += `========================================================================\n`;
    output += `   รายงานสรุปบันทึกการปฏิบัติงานสหกิจศึกษาประจำวัน (CO-OP LOG REPORT)\n`;
    output += `========================================================================\n\n`;
    output += `ข้อมูลประกอบการฝึกงาน:\n`;
    output += `- ชื่อนักศึกษา: ${profile.studentName}\n`;
    output += `- รหัสประจำตัว: ${profile.studentId}\n`;
    output += `- สถาบันการศึกษา: ${profile.university}\n`;
    output += `- สถานประกอบการฝึกปฏิบัติ: ${profile.companyName}\n`;
    output += `- ตำแหน่งงานปฏิบัติงาน: ${profile.position}\n`;
    output += `- อาจารย์ที่ปรึกษา / พี่เลี้ยง: ${profile.advisorName}\n`;
    output += `- ระยะเวลาสหกิจศึกษา: ${formatThaiDate(profile.startDate)} ถึง ${formatThaiDate(profile.endDate)}\n\n`;
    output += `------------------------------------------------------------------------\n\n`;

    sortedWeekKeys.forEach(wk => {
      output += `[สัปดาห์ที่ ${wk}]\n`;
      output += `=========================================\n`;
      
      const weekQuests = groupedQuestsByWeek[wk];
      weekQuests.forEach((q, idx) => {
        const metrics = SKILL_METRICS[q.category];
        output += `${idx + 1}. วันที่: ${formatThaiDate(q.date)} (Week ${q.weekNumber})\n`;
        output += `   ภารกิจ: ${q.title}\n`;
        output += `   รายละเอียดงาน: ${q.description}\n`;
        output += `   ทักษะวิชาชีพหลัก: ${metrics?.label} (${metrics?.enLabel})\n`;
        output += `   รางวัลทักษะ: +${q.xpAwarded} XP | +${q.goldAwarded} Gold\n`;
        output += `   -------------------------------------\n`;
      });
      output += `\n`;
    });

    output += `========================================================================\n`;
    output += `ลงชื่อยืนยันการบันทึกงานโดยผู้ใช้สำเร็จในระบบจำลองการพัฒนาตนเอง\n`;
    output += `เจเนอเรตเมื่อเวลาระบบ: ${new Date().toLocaleString('th-TH')}\n`;
    return output;
  };

  // Copy to clipboard handler
  const handleCopyToClipboard = () => {
    const textReport = generatePlainTextReport();
    navigator.clipboard.writeText(textReport);
    setCopied(true);
    soundSynth.playQuestSuccessSound();
    setTimeout(() => setCopied(false), 2000);
  };

  // Convert current logs into standard printable CSV database
  const downloadCSV = () => {
    // Adding UTF-8 Bom so Microsoft Excel renders Thai characters perfectly without formatting errors
    const BOM = '\uFEFF';
    let csvContent = BOM;
    
    // Header row
    csvContent += 'สัปดาห์ที่,วันที่,ภารกิจ/กิจกรรม,รายละเอียดการปฏิบัติงาน,หมวดหมู่ทักษะหลัก,ทักษะย่อยภาษาอังกฤษ,XP ที่ได้รับ,Gold ที่ได้รับ\n';
    
    sortedWeekKeys.forEach(wk => {
      const weekQuests = groupedQuestsByWeek[wk];
      weekQuests.forEach(q => {
        const metrics = SKILL_METRICS[q.category];
        
        // Escape quotes for safe CSV loading
        const escapeCSV = (str: string) => `"${str.replace(/"/g, '""')}"`;
        
        csvContent += `${q.weekNumber},`;
        csvContent += `${q.date},`;
        csvContent += `${escapeCSV(q.title)},`;
        csvContent += `${escapeCSV(q.description)},`;
        csvContent += `${escapeCSV(metrics?.label || '')},`;
        csvContent += `${escapeCSV(metrics?.enLabel || '')},`;
        csvContent += `${q.xpAwarded},`;
        csvContent += `${q.goldAwarded}\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `coop_report_${profile.studentId || 'diary'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Download plain formatted markdown/text report
  const downloadText = () => {
    const plainText = generatePlainTextReport();
    const blob = new Blob([plainText], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `coop_diary_${profile.studentId || 'report'}.txt`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Trigger Print using the standard window.print() API
  const handlePrint = () => {
    soundSynth.playQuestSuccessSound();
    window.print();
  };

  return (
    <div className="space-y-6" id="exporter_module">
      
      {/* Exporter Controls banner */}
      <div className="bg-slate-800/60 rounded-xl border border-slate-700/50 p-5 shadow-xl" id="exporter_hud">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h3 className="text-base font-heading font-semibold text-slate-100 flex items-center gap-2">
              <FileText className="w-5 h-5 text-indigo-400" />
              Co-op Report Document Center 💾
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              ดึงข้อมูลบันทึกงานรายวันทั้งหมดของคุณ มาจัดรูปแบบตามมาตรฐานรายงานของสถาบัน เพื่อประโยชน์ในการทำเอกสารสรุปส่งอาจารย์ที่ปรึกษา
            </p>
          </div>

          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            {/* Copy Button */}
            <button
              id="btn_copy_report"
              onClick={handleCopyToClipboard}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-slate-700/60 hover:bg-slate-700 border border-slate-600 hover:border-slate-500 text-slate-200 text-xs py-2 px-3.5 rounded-xl transition-all cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" />
                  <span>คัดลอกสำเร็จ!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>คัดลอกทั้งหมด</span>
                </>
              )}
            </button>

            {/* Print Button */}
            <button
              id="btn_print_report"
              onClick={handlePrint}
              className="flex-1 md:flex-initial flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs py-2 px-3.5 rounded-xl transition-all shadow-md shadow-indigo-600/10 cursor-pointer font-medium"
            >
              <Printer className="w-4 h-4" />
              <span>พิมพ์รายงาน (Print to PDF) 🖨️</span>
            </button>

            {/* Download dropdown controls */}
            <div className="flex rounded-xl overflow-hidden border border-slate-600 flex-1 md:flex-initial text-xs">
              <button
                id="btn_dl_txt"
                onClick={downloadText}
                className="flex-1 bg-slate-700/40 hover:bg-slate-700 text-slate-200 border-r border-slate-600 py-2 px-3 flex items-center justify-center gap-1 cursor-pointer"
                title="ดาวน์โหลดเป็นไฟล์ .txt"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span>ดาวน์โหลด TXT</span>
              </button>
              <button
                id="btn_dl_csv"
                onClick={downloadCSV}
                className="flex-1 bg-slate-700/40 hover:bg-slate-700 text-slate-200 py-2 px-3 flex items-center justify-center gap-1 cursor-pointer"
                title="ดาวน์โหลดฐานข้อมูล .csv"
              >
                <Download className="w-3.5 h-3.5 text-emerald-400" />
                <span>ดาวน์โหลด CSV</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Structured Document Sheet Preview for in-app viewing */}
      <div 
        className="print-preview-container bg-slate-900/40 rounded-2xl border border-slate-800 p-6 md:p-10 select-text overflow-x-auto min-h-[400px]" 
        id="academic_report_sheet"
      >
        {quests.length === 0 ? (
          <div className="text-center text-slate-500 py-24 text-sm" id="empty_exporter_view">
            <HelpCircle className="w-12 h-12 mx-auto text-slate-700 mb-2 animate-bounce" />
            ยังไม่มีข้อมูลบันทึกภารกิจรายวันเพื่อส่งออกรายงานครับ <br />
            * กรุณาเพิ่มบันทึกความคืบหน้านั้น เพื่อประเมินผลทักษะในหน้าแดชบอร์ดก่อนนะครับ *
          </div>
        ) : (
          <div className="bg-white text-slate-900 p-6 md:p-12 rounded-xl border border-slate-200 shadow-xl max-w-4xl mx-auto space-y-8 print-target" id="doc_sheet_body">
            
            {/* 1. Academic Header logo-less formal */}
            <div className="text-center space-y-1" id="academic_doc_header">
              <h1 className="text-lg md:text-xl font-bold tracking-tight text-slate-950">
                สมุดอนุทินบันทึกการเรียนรู้และการปฏิบัติงานสหกิจศึกษาประจำวัน
              </h1>
              <p className="text-xs uppercase tracking-wide text-slate-500 font-mono">
                Cooperative Education Learning Notebook &amp; Daily Mission Diary
              </p>
              <div className="w-16 h-0.5 bg-slate-900 mx-auto mt-2.5"></div>
            </div>

            {/* 2. Internship student profile metadata metadata card styled academically */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3.5 text-[12px] text-slate-800 border-y border-slate-200 py-4" id="academic_student_info">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">นักศึกษาฝึกปฏิบัติ:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.studentName || '-'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">รหัสประจำตัว:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full font-mono">{profile.studentId || '-'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">สถาบันการศึกษา:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full truncate">{profile.university || '-'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">สถานประกอบการ:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full truncate">{profile.companyName || '-'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">ตำแหน่งปฏิบัติภารกิจ:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.position || '-'}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">พี่เลี้ยง/อาจารย์นิเทศ:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.advisorName || '-'}</span>
              </div>
              <div className="flex items-center gap-2 md:col-span-2">
                <span className="font-bold text-slate-950 w-28 text-left shrink-0">ระยะเวลาสหกิจศึกษา:</span>
                <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">
                  ตั้งแต่ {formatThaiDate(profile.startDate)} ถึง {formatThaiDate(profile.endDate)} (รวมทั้งหมด {sortedWeekKeys.length} สัปดาห์ที่มีบันทึก)
                </span>
              </div>
            </div>

            {/* 3. Deep loop to output table aggregated by weeks */}
            <div className="space-y-8" id="diary_tables_stack">
              {sortedWeekKeys.map(weekNo => {
                const weekEvents = groupedQuestsByWeek[weekNo];
                
                return (
                  <div key={weekNo} className="space-y-2" id={`week_${weekNo}_document_section`}>
                    <div className="flex justify-between items-baseline border-b border-slate-800 pb-1" id="week_sec_title">
                      <span className="font-bold text-slate-950 text-sm">
                        🗓️ การปฎิบัติงาน สัปดาห์ที่ {weekNo} (Internship Week {weekNo})
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        บันทึกสำเร็จ {weekEvents.length} วัน
                      </span>
                    </div>

                    <table className="w-full text-left text-xs border border-slate-300 border-collapse table-auto" id={`table_week_${weekNo}`}>
                      <thead>
                        <tr className="bg-slate-50 text-slate-950 font-bold border-b border-slate-300">
                          <th className="p-2 border-r border-slate-300 w-28 font-semibold">วันปฏิบัติงาน</th>
                          <th className="p-2 border-r border-slate-300 w-56 font-semibold">ภารกิจ / รหัสงานปฏิบัติ</th>
                          <th className="p-2 border-r border-slate-300 font-semibold">รายละเอียดกิจกรรม (Core Deliverables &amp; Learnings)</th>
                          <th className="p-2 w-32 font-semibold">ทักษะวิชาชีพสอดรับ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {weekEvents.map((quest) => {
                          const skillInfo = SKILL_METRICS[quest.category];
                          return (
                            <tr key={quest.id} className="border-b border-slate-200 hover:bg-slate-50/50 text-[11px] leading-relaxed select-all">
                              {/* Date & Week */}
                              <td className="p-2 border-r border-slate-300 font-medium font-mono text-slate-700 whitespace-nowrap">
                                {formatThaiDate(quest.date)}
                              </td>
                              
                              {/* Job Title */}
                              <td className="p-2 border-r border-slate-300 font-semibold text-slate-950 vertical-align-top">
                                {quest.title}
                              </td>
                              
                              {/* Job Description details */}
                              <td className="p-2 border-r border-slate-300 text-slate-800 break-words whitespace-pre-wrap">
                                {quest.description}
                              </td>

                              {/* Skill categorization */}
                              <td className="p-2 text-slate-900">
                                <div className="font-medium text-[10px]">{skillInfo ? skillInfo.enLabel : 'Core Skill'}</div>
                                <div className="text-[9px] text-slate-500 leading-tight mt-0.5">{skillInfo ? skillInfo.label : '-'}</div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                );
              })}
            </div>

            {/* 4. Signed off seal container for formal submission */}
            <div className="pt-10 grid grid-cols-1 md:grid-cols-2 gap-x-12 gap-y-12 text-[12px] border-t border-slate-200" id="document_signatures_row">
              <div className="space-y-1.5 text-center flex flex-col items-center">
                <p className="text-slate-600">ลงชื่อรับรองบันทึกการปฏิบัติงานของนักศึกษา</p>
                <div className="w-48 h-5 border-b border-slate-300 mt-6"></div>
                <p className="text-slate-950 font-medium mt-1">
                  ( {profile.advisorName || ' ................................................................ ' } )
                </p>
                <p className="text-[11px] text-slate-500">พนักงานพี่เลี้ยง / ผู้นิเทศการปฏิบัติงาน</p>
                <p className="text-[11px] text-slate-500 font-mono">วันที่ ...... / ....... / ......</p>
              </div>

              <div className="space-y-1.5 text-center flex flex-col items-center">
                <p className="text-slate-600">ลงชื่อรับรองโดยผู้รับรองวิชาการหลักสถาบัน</p>
                <div className="w-48 h-5 border-b border-slate-300 mt-6"></div>
                <p className="text-slate-950 font-medium mt-1">( ................................................................ )</p>
                <p className="text-[11px] text-slate-500">อาจารย์ผู้นิเทศหลักปฏิบัติวิชาการ</p>
                <p className="text-[11px] text-slate-500 font-mono">วันที่ ...... / ....... / ......</p>
              </div>
            </div>

            {/* Footer stamp */}
            <div className="text-center text-[10px] text-slate-400 border-t border-slate-100 pt-3 select-none">
              Generated via **Co-op Intern Diary and Skill Progression** Simulator Platform - Authorized Citizen No. {profile.studentId}
            </div>

          </div>
        )}
      </div>

      {/* Hidden container targeted specifically by print drivers. Same as white paper sheet, displays only during actual window.print() */}
      <div className="hidden print-only print-target" id="hidden_print_only_module">
        <div className="bg-white text-slate-900 p-0 text-xs text-sans space-y-8">
          
          <div className="text-center space-y-1">
            <h1 className="text-base font-bold text-slate-950">
              สมุดอนุทินบันทึกการเรียนรู้และการปฏิบัติงานสหกิจศึกษาประจำวัน
            </h1>
            <p className="text-[10px] uppercase tracking-wide text-slate-500 font-mono">
              Cooperative Education Learning Notebook &amp; Daily Mission Diary
            </p>
            <div className="w-16 h-0.5 bg-slate-950 mx-auto mt-2.5"></div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-3.5 text-[11px] text-slate-800 border-y border-slate-200 py-4">
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-950 w-24 shrink-0">นักศึกษาฝึกปฏิบัติ:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.studentName || '-'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-950 w-24 shrink-0">รหัสประจำตัว:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full font-mono">{profile.studentId || '-'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-950 w-24 shrink-0">สถาบันการศึกษา:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.university || '-'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-950 w-24 shrink-0">สถานประกอบการ:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.companyName || '-'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-950 w-24 shrink-0">ตำแหน่งปฏิบัติภารกิจ:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.position || '-'}</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="font-bold text-slate-950 w-24 shrink-0">พี่เลี้ยง/อาจารย์นิเทศ:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">{profile.advisorName || '-'}</span>
            </div>
            <div className="flex items-center gap-1 col-span-2">
              <span className="font-bold text-slate-950 w-24 shrink-0">ระยะเวลาปฏิบัติภารกิจ:</span>
              <span className="border-b border-dashed border-slate-300 pb-0.5 w-full">
                ตั้งแต่ {formatThaiDate(profile.startDate)} ถึง {formatThaiDate(profile.endDate)} (รวมทั้งหมด {sortedWeekKeys.length} สัปดาห์ที่มีบันทึก)
              </span>
            </div>
          </div>

          <div className="space-y-8">
            {sortedWeekKeys.map(weekNo => {
              const weekEvents = groupedQuestsByWeek[weekNo];
              
              return (
                <div key={weekNo} className="space-y-1 page-break-avoid">
                  <div className="border-b border-slate-950 pb-0.5 mt-2">
                    <span className="font-bold text-slate-950 text-xs">
                      สัปดาห์ที่ {weekNo} (Internship Week {weekNo})
                    </span>
                  </div>

                  <table className="w-full text-left text-[10px] border border-slate-400 border-collapse">
                    <thead>
                      <tr className="bg-slate-50 text-slate-950 font-bold border-b border-slate-400">
                        <th className="p-1 border-r border-slate-400 w-24 font-semibold">วันปฏิบัติงาน</th>
                        <th className="p-1 border-r border-slate-400 w-48 font-semibold">ภารกิจ / บันทึกย่อ</th>
                        <th className="p-1 border-r border-slate-400 font-semibold">สาระสำคัญกิจกรรม (Core Deliverables)</th>
                        <th className="p-1 w-28 font-semibold">ทักษะสอดรับ</th>
                      </tr>
                    </thead>
                    <tbody>
                      {weekEvents.map((quest) => {
                        const skillInfo = SKILL_METRICS[quest.category];
                        return (
                          <tr key={quest.id} className="border-b border-slate-300">
                            <td className="p-1.5 border-r border-slate-400 font-mono text-slate-700 whitespace-nowrap">
                              {formatThaiDate(quest.date)}
                            </td>
                            <td className="p-1.5 border-r border-slate-400 font-semibold text-slate-950">
                              {quest.title}
                            </td>
                            <td className="p-1.5 border-r border-slate-400 text-slate-800">
                              {quest.description}
                            </td>
                            <td className="p-1.5 text-slate-900 leading-tight">
                              <div>{skillInfo ? skillInfo.enLabel : '-'}</div>
                              <div className="text-[8px] text-slate-500 mt-0.5">{skillInfo ? skillInfo.label : '-'}</div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </div>

          <div className="pt-8 grid grid-cols-2 gap-x-12 gap-y-12 text-[11px] page-break-inside-avoid">
            <div className="space-y-1 text-center flex flex-col items-center">
              <p className="text-slate-600">ลงชื่อรับรองบันทึกการปฏิบัติงานของนักศึกษา</p>
              <div className="w-44 h-4 border-b border-slate-300 mt-4"></div>
              <p className="text-slate-950 font-semibold mt-1">
                ( {profile.advisorName || ' ................................................................ ' } )
              </p>
              <p className="text-[10px] text-slate-500 font-mono">พนักงานพี่เลี้ยง / ผู้นิเทศการปฏิบัติงาน</p>
              <p className="text-[9px] text-slate-400 font-mono">วันที่ ...... / ....... / ......</p>
            </div>

            <div className="space-y-1 text-center flex flex-col items-center">
              <p className="text-slate-600">ลงชื่อรับรองโดยผู้รับรองวิชาการหลักสถาบัน</p>
              <div className="w-44 h-4 border-b border-slate-300 mt-4"></div>
              <p className="text-slate-950 font-semibold mt-1">( ................................................................ )</p>
              <p className="text-[10px] text-slate-500 font-mono">อาจารย์ผู้นิเทศหลักปฏิบัติวิชาการ</p>
              <p className="text-[9px] text-slate-400 font-mono">วันที่ ...... / ....... / ......</p>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}
