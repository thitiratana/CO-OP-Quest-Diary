/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { QuestLog, SkillCategory, SKILL_METRICS, DIFFICULTY_SETTINGS, StudentProfile } from '../types';
import { 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  Plus, 
  Calendar, 
  Coins, 
  Sparkles, 
  X, 
  CheckCircle2, 
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Zap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { calculateInternshipWeek, formatThaiDate, soundSynth } from '../utils';

interface QuestLogTableProps {
  quests: QuestLog[];
  profile: StudentProfile;
  onAddQuest: (quest: Omit<QuestLog, 'id' | 'createdAt' | 'weekNumber'> & { id?: string }) => void;
  onDeleteQuest: (id: string) => void;
}

export default function QuestLogTable({ quests, profile, onAddQuest, onDeleteQuest }: QuestLogTableProps) {
  // Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<SkillCategory>('technical');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [logDate, setLogDate] = useState(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Filter States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterWeek, setFilterWeek] = useState<string>('all');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Active unique weeks calculated from existing quests or 1-16
  const availableWeeks = useMemo(() => {
    const weeksSet = new Set<number>();
    quests.forEach(q => weeksSet.add(q.weekNumber));
    // Also include week based on today/dates
    const activeWeek = calculateInternshipWeek(profile.startDate, new Date().toISOString().split('T')[0]);
    weeksSet.add(activeWeek);
    
    return Array.from(weeksSet).sort((a, b) => a - b);
  }, [quests, profile.startDate]);

  // Handle Edit Select
  const handleSelectEdit = (quest: QuestLog) => {
    setEditingId(quest.id);
    setTitle(quest.title);
    setDescription(quest.description);
    setCategory(quest.category);
    setDifficulty(quest.difficulty);
    setLogDate(quest.date);
    
    // Scroll to form on mobile
    const formElement = document.getElementById('quest_form_panel');
    if (formElement) {
      formElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Reset form
  const handleResetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('technical');
    setDifficulty('medium');
    setLogDate(new Date().toISOString().split('T')[0]);
  };

  // Submit Logger handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    onAddQuest({
      id: editingId || undefined,
      title: title.trim(),
      description: description.trim(),
      category,
      difficulty,
      date: logDate,
      xpAwarded: DIFFICULTY_SETTINGS[difficulty].xp,
      goldAwarded: DIFFICULTY_SETTINGS[difficulty].gold
    });

    // Retro sound
    if (editingId) {
      soundSynth.playQuestSuccessSound();
    } else {
      soundSynth.playCoinSound();
    }

    handleResetForm();
  };

  // Filter & Search computation
  const filteredQuests = useMemo(() => {
    let result = [...quests];

    // Search query
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      result = result.filter(q => 
        q.title.toLowerCase().includes(query) || 
        q.description.toLowerCase().includes(query)
      );
    }

    // Category Filter
    if (filterCategory !== 'all') {
      result = result.filter(q => q.category === filterCategory);
    }

    // Week Filter
    if (filterWeek !== 'all') {
      result = result.filter(q => q.weekNumber === parseInt(filterWeek));
    }

    // Sort by Date descending, then created time descending
    return result.sort((a, b) => {
      const dateCompare = b.date.localeCompare(a.date);
      if (dateCompare !== 0) return dateCompare;
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [quests, searchTerm, filterCategory, filterWeek]);

  // Paginated sliced subset
  const totalPages = Math.ceil(filteredQuests.length / itemsPerPage) || 1;
  const paginatedQuests = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredQuests.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredQuests, currentPage]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="quest_module_grid">
      {/* 1. Quest Creator Form Panel */}
      <div 
        className="lg:col-span-4 bg-slate-800/60 rounded-xl border border-slate-700/50 p-5 shadow-xl h-fit scroll-mt-6" 
        id="quest_form_panel"
      >
        <div className="flex items-center justify-between mb-4 border-b border-slate-700/60 pb-3">
          <h3 className="text-base font-heading font-semibold text-slate-100 flex items-center gap-1.5">
            <Zap className={`w-5 h-5 ${editingId ? 'text-amber-400 animate-spin' : 'text-blue-400'}`} />
            {editingId ? 'แก้ไขบันทึกภารกิจ 🛠️' : 'บันทึกงานใหม่ (Post Daily Quest)'}
          </h3>
          {editingId && (
            <button 
              id="btn_cancel_edit"
              onClick={handleResetForm}
              className="text-slate-400 hover:text-slate-200 text-xs flex items-center gap-0.5 px-2 py-1 hover:bg-slate-700/50 rounded"
            >
              <X className="w-3 h-3" /> ยกเลิก
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" id="quest_submission_form">
          {/* Mission Title */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400">ชื่องาน / ภารกิจหลัก *</label>
            <input
              id="quest_title_input"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="เช่น เขียนโค้ดหน้า Login, คุยความคืบหน้ากับทีม"
              className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-100 placeholder-slate-500 transition-colors"
            />
          </div>

          {/* Description */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400">สรุปบันทึกการทำงานสั้น ๆ *</label>
            <textarea
              id="quest_desc_input"
              required
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="เช่น ทำสเตทฟอร์ม, วิเคราะห์บั๊ก performance, ได้เรียนรู้วิธีจัดการ React Context และเทคนิคการป้องกัน UI ค้างขณะดึงข้อมูล"
              className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg p-3 text-xs text-slate-100 placeholder-slate-500 transition-colors resize-none"
            />
          </div>

          {/* Date Picker */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400 flex items-center gap-1">
              <Calendar className="w-3 h-3 text-blue-400" /> วันที่ปฏิบัติภารกิจ *
            </label>
            <input
              id="quest_date_input"
              type="date"
              required
              value={logDate}
              onChange={(e) => setLogDate(e.target.value)}
              className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-100 transition-colors"
            />
          </div>

          {/* Skill Category Selector */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400">หมวดหมู่ทักษะหลักที่ใช้ *</label>
            <select
              id="quest_category_select"
              value={category}
              onChange={(e) => setCategory(e.target.value as SkillCategory)}
              className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-100 transition-colors cursor-pointer"
            >
              {Object.entries(SKILL_METRICS).map(([key, details]) => (
                <option key={key} value={key}>
                  {details.enLabel} - {details.label}
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Level Select tiles */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-400">ระดับความยากของงาน (Quest Tier) *</label>
            <div className="grid grid-cols-3 gap-2" id="difficulty_tile_group">
              {(['easy', 'medium', 'hard'] as const).map((level) => {
                const isSelected = difficulty === level;
                const setting = DIFFICULTY_SETTINGS[level];
                return (
                  <button
                    id={`diff_btn_${level}`}
                    key={level}
                    type="button"
                    onClick={() => setDifficulty(level)}
                    className={`p-2 rounded-lg border text-center transition-all duration-200 cursor-pointer ${
                      isSelected
                        ? 'border-blue-500 bg-blue-500/10 text-blue-400 scale-102 ring-1 ring-blue-500/30 font-medium'
                        : 'border-slate-700 bg-slate-900/30 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <span className="block text-xs capitalize">{level}</span>
                    <span className="text-[9px] font-mono font-bold block mt-0.5 text-blue-300">
                      +{setting.xp} XP
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real-time Reward Anticipation Estimator Badge */}
          <div className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-400 font-medium">รางวัลภารกิจที่จะได้รับ:</span>
            <div className="flex gap-2.5 items-center font-mono font-bold">
              <span className="text-amber-400 flex items-center gap-0.5 drop-shadow-sm">
                <Coins className="w-3.5 h-3.5 animate-bounce" />
                +{DIFFICULTY_SETTINGS[difficulty].gold} Gold
              </span>
              <span className="text-blue-400 flex items-center gap-0.5">
                <Sparkles className="w-3.5 h-3.5" />
                +{DIFFICULTY_SETTINGS[difficulty].xp} XP
              </span>
            </div>
          </div>

          <button
            id="quest_submit_button"
            type="submit"
            disabled={!title.trim() || !description.trim()}
            className="w-full mt-2 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2 rounded-xl text-xs transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {editingId ? 'บันทึกการแก้ไขภารกิจ 🛠️' : 'โพสต์เสร็จวิริยะ (Complete Quest!)'}
          </button>
        </form>
      </div>

      {/* 2. Quest Lists / History Log Panel */}
      <div className="lg:col-span-8 space-y-4" id="quests_list_container">
        
        {/* Search, filters line */}
        <div className="bg-slate-800/60 rounded-xl border border-slate-700/50 p-4 shadow-xl space-y-3" id="filters_control_hud">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3" id="filters_header_row">
            <h3 className="text-sm font-heading font-semibold text-slate-200 flex items-center gap-1.5">
              📜 ประวัติภารกิจ ({filteredQuests.length} งาน)
            </h3>
            
            {/* Reset Filters Shortcut */}
            {(searchTerm || filterCategory !== 'all' || filterWeek !== 'all') && (
              <button 
                id="btn_clear_filters"
                onClick={() => { setSearchTerm(''); setFilterCategory('all'); setFilterWeek('all'); }}
                className="text-[10px] text-red-400 hover:text-red-300 flex items-center gap-0.5 underline cursor-pointer"
              >
                ล้างการกรองทั้งหมด
              </button>
            )}
          </div>

          {/* Filtering Widgets Wrapper */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
            {/* Search inputs */}
            <div className="sm:col-span-5 relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                id="search_filter_input"
                type="text"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                placeholder="ค้นหา ชื่องาน หรือรายละเอียดบันทึก..."
                className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 transition-colors"
              />
            </div>

            {/* Category Filter dropdown */}
            <div className="sm:col-span-4 relative">
              <select
                id="category_filter_select"
                value={filterCategory}
                onChange={(e) => { setFilterCategory(e.target.value); setCurrentPage(1); }}
                className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer"
              >
                <option value="all">📁 ทุกหมวดทักษะ (All Skills)</option>
                {Object.entries(SKILL_METRICS).map(([key, details]) => (
                  <option key={key} value={key}>
                    🎯 {details.enLabel}
                  </option>
                ))}
              </select>
            </div>

            {/* Week Filter selector */}
            <div className="sm:col-span-3 relative">
              <select
                id="week_filter_select"
                value={filterWeek}
                onChange={(e) => { setFilterWeek(e.target.value); setCurrentPage(1); }}
                className="w-full bg-slate-900/60 border border-slate-700 focus:border-blue-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-200 transition-colors cursor-pointer"
              >
                <option value="all">📅 ทุกสัปดาห์ (All Weeks)</option>
                {availableWeeks.map(wk => (
                  <option key={wk} value={wk}>
                    สัปดาห์ที่ {wk}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Quest List Cards table */}
        <div className="space-y-2.5" id="quests_card_grid">
          <AnimatePresence mode="popLayout">
            {paginatedQuests.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-slate-800/30 rounded-xl border border-dashed border-slate-700/60 p-12 text-center text-slate-500 text-xs"
                id="empty_list_state"
              >
                <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                ยังไม่พบภารกิจตามประวัติที่คุณค้นหา หรือบอร์ดภารกิจว่างเปล่าครับ <br />
                ลองปรับฟอยเตอร์การกรอง หรือโพสต์ภารกิจรายวันชิ้นแรกดูได้เลยนะครับ!
              </motion.div>
            ) : (
              paginatedQuests.map((quest) => {
                const setting = DIFFICULTY_SETTINGS[quest.difficulty];
                const metrics = SKILL_METRICS[quest.category];

                return (
                  <motion.div
                    id={`quest_card_${quest.id}`}
                    key={quest.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className={`bg-slate-800/40 rounded-xl border border-slate-700/50 p-3.5 md:p-4 hover:bg-slate-800/80 transition-all duration-200 flex flex-col md:flex-row gap-3 items-start justify-between ${
                      editingId === quest.id ? 'ring-2 ring-amber-500/50 bg-slate-800 shadow-lg' : ''
                    }`}
                  >
                    {/* Visual indicators */}
                    <div className="flex-1 space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {/* Week Badge */}
                        <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-slate-900/80 text-blue-400 border border-blue-500/20">
                          สัปดาห์ที่ {quest.weekNumber}
                        </span>

                        {/* Skill Category Badge */}
                        <span 
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full"
                          style={{ backgroundColor: `${metrics.color}15`, color: metrics.color, border: `1px solid ${metrics.color}30` }}
                        >
                          {metrics.enLabel}
                        </span>

                        {/* Difficulty rating stars stamp */}
                        <span className={`text-[10px] border px-2 py-0.5 rounded-full flex items-center gap-0.5 ${setting.color}`}>
                          {'★'.repeat(setting.stars)} {setting.label}
                        </span>

                        {/* Date indicator */}
                        <span className="text-[10px] text-slate-500 font-mono flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-slate-600" />
                          {formatThaiDate(quest.date)}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="space-y-1">
                        <h4 className="text-sm font-heading font-medium text-slate-100 select-all truncate block">
                          {quest.title}
                        </h4>
                        <p className="text-xs text-slate-400 leading-relaxed font-sans max-w-full block break-words whitespace-pre-wrap select-all">
                          {quest.description}
                        </p>
                      </div>
                    </div>

                    {/* Rewards & action controls */}
                    <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 w-full md:w-fit border-t md:border-t-0 border-slate-700/60 pt-2.5 md:pt-0 shrink-0">
                      {/* Badge XP/Gold Earned visual stamp */}
                      <div className="flex md:flex-row items-center gap-2 font-mono font-semibold text-[11px]">
                        <span className="text-amber-400 flex items-center gap-0.5 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/10">
                          <Coins className="w-3.5 h-3.5" />
                          +{quest.goldAwarded} G
                        </span>
                        <span className="text-blue-400 flex items-center gap-0.5 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/10 animate-pulse">
                          <Sparkles className="w-3.5 h-3.5" />
                          +{quest.xpAwarded} XP
                        </span>
                      </div>

                      {/* Editing actions */}
                      <div className="flex gap-2">
                        <button
                          id={`edit_btn_${quest.id}`}
                          onClick={() => handleSelectEdit(quest)}
                          className="text-[11px] text-slate-400 hover:text-amber-400 hover:bg-amber-950/20 border border-slate-700 hover:border-amber-500/30 p-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                          title="แก้ไขบันทึกสหกิจ"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>แก้ไข</span>
                        </button>
                        <button
                          id={`delete_btn_${quest.id}`}
                          onClick={() => {
                            if (window.confirm('คุณนักศึกษาต้องการลบภารกิจวิชาการชิ้นนี้หรือไม่ครับ? (XP และ Gold ที่ได้รับจะถูกหักออกด้วยนะ)')) {
                              onDeleteQuest(quest.id);
                            }
                          }}
                          className="text-[11px] text-slate-400 hover:text-red-400 hover:bg-red-950/20 border border-slate-700 hover:border-red-500/30 p-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                          title="ลบภารกิจนี้"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>ลบ</span>
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>

        {/* Simple pagination controls */}
        {filteredQuests.length > itemsPerPage && (
          <div className="flex items-center justify-between bg-slate-800/40 rounded-xl p-3 border border-slate-700/40 text-xs font-mono" id="pagination_controls">
            <span className="text-slate-500">
              หน้า {currentPage} จาก {totalPages} ({filteredQuests.length} รายการ)
            </span>
            <div className="flex gap-1.5">
              <button
                id="btn_prev_page"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                className="p-1 px-2 border border-slate-700 text-slate-400 hover:text-slate-200 enabled:hover:border-slate-500 disabled:opacity-40 rounded transition-all cursor-pointer flex items-center gap-0.5"
              >
                <ChevronLeft className="w-3.5 h-3.5" /> ก่อนหน้า
              </button>
              <button
                id="btn_next_page"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                className="p-1 px-2 border border-slate-700 text-slate-400 hover:text-slate-200 enabled:hover:border-slate-500 disabled:opacity-40 rounded transition-all cursor-pointer flex items-center gap-0.5"
              >
                ถัดไป <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
