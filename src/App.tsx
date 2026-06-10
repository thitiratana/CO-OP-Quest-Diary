/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { StudentProfile, QuestLog, UserStats, SKILL_METRICS, DIFFICULTY_SETTINGS } from './types';
import SetupWizard from './components/SetupWizard';
import SkillRadarChart from './components/SkillRadarChart';
import QuestLogTable from './components/QuestLogTable';
import ReportExporter from './components/ReportExporter';
import { 
  Award, 
  Coins, 
  Sparkles, 
  User, 
  Building2, 
  Settings, 
  Calendar, 
  RefreshCw, 
  ChevronRight, 
  Bookmark,
  BookOpen,
  GraduationCap,
  Sparkle,
  MessageSquare,
  Lock,
  Compass,
  FileCheck,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { soundSynth, getXpRequiredForNextLevel, getLevelRankTitle, formatThaiDate, calculateInternshipWeek } from './utils';

export default function App() {
  // 1. Core Profile & Experience States
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [quests, setQuests] = useState<QuestLog[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'report'>('dashboard');
  
  // App initialization control
  const [loading, setLoading] = useState(true);

  // Level Up popup celebration triggers
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [earnedLevel, setEarnedLevel] = useState(1);
  const [prevLevelGlobal, setPrevLevelGlobal] = useState(1);

  // Settings / Profile Edit Modal
  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editName, setEditName] = useState('');
  const [editId, setEditId] = useState('');
  const [editUni, setEditUni] = useState('');
  const [editComp, setEditComp] = useState('');
  const [editPos, setEditPos] = useState('');
  const [editAdv, setEditAdv] = useState('');
  const [editStart, setEditStart] = useState('');
  const [editEnd, setEditEnd] = useState('');

  // 2. Read LocalStorage on first render
  useEffect(() => {
    try {
      const storedProfile = localStorage.getItem('coop_profile');
      const storedQuests = localStorage.getItem('coop_quests');
      
      if (storedProfile) {
        setProfile(JSON.parse(storedProfile));
      }
      if (storedQuests) {
        setQuests(JSON.parse(storedQuests));
      }
    } catch (e) {
      console.error('Failed to parse localStorage data', e);
    } finally {
      setLoading(false);
    }
  }, []);

  // 3. Keep Synced
  const saveToLocalStorage = (newProfile: StudentProfile | null, newQuests: QuestLog[]) => {
    if (newProfile) {
      localStorage.setItem('coop_profile', JSON.stringify(newProfile));
    } else {
      localStorage.removeItem('coop_profile');
    }
    localStorage.setItem('coop_quests', JSON.stringify(newQuests));
  };

  // 4. Onboarding complete handler
  const handleSetupComplete = (newProfile: StudentProfile, initialQuests?: QuestLog[]) => {
    setProfile(newProfile);
    if (initialQuests) {
      setQuests(initialQuests);
      saveToLocalStorage(newProfile, initialQuests);
    } else {
      setQuests([]);
      saveToLocalStorage(newProfile, []);
    }
  };

  // 5. Compute XP & Level dynamics
  const stats: UserStats = useMemo(() => {
    // Total raw Gold earned
    let goldSum = 0;
    // Total raw XP accumulated
    let xpSum = 0;

    quests.forEach(q => {
      goldSum += q.goldAwarded;
      xpSum += q.xpAwarded;
    });

    // Solve RPG curves: needed = level * 500
    let currentLvl = 1;
    let tempXp = xpSum;
    
    while (true) {
      const needed = getXpRequiredForNextLevel(currentLvl);
      if (tempXp >= needed) {
        tempXp -= needed;
        currentLvl += 1;
      } else {
        break;
      }
    }

    // Streak calculation (consecutive days of log logs)
    const uniqueDates = Array.from(new Set(quests.map(q => q.date))).sort() as string[];
    let currentStreak = 0;
    if (uniqueDates.length > 0) {
      currentStreak = 1; // start with at least 1 day if they have quests
      // Simple loop checking date differences
      for (let i = uniqueDates.length - 1; i > 0; i--) {
        const d1 = new Date(uniqueDates[i]);
        const d2 = new Date(uniqueDates[i - 1]);
        const diffDays = (d1.getTime() - d2.getTime()) / (1000 * 60 * 60 * 24);
        if (diffDays <= 1.1) { // within 1.1 days (handling timezone offsets slightly)
          currentStreak++;
        } else {
          break; // streak broken
        }
      }
    }

    return {
      level: currentLvl,
      xp: tempXp,
      totalXp: xpSum,
      gold: goldSum,
      totalGoldEarned: goldSum,
      questCount: quests.length,
      streakDays: currentStreak
    };
  }, [quests]);

  // Handle Level Up modal triggering safely on new quest addition
  const handleAddNewQuest = (newQuestData: Omit<QuestLog, 'id' | 'createdAt' | 'weekNumber'> & { id?: string }) => {
    let nextQuests: QuestLog[] = [];
    
    // Calculate internship week based on profile start date & chosen log date
    const startOfInternship = profile ? profile.startDate : new Date().toISOString().split('T')[0];
    const computedWeek = calculateInternshipWeek(startOfInternship, newQuestData.date);

    if (newQuestData.id) {
      // Modify operation
      nextQuests = quests.map(q => {
        if (q.id === newQuestData.id) {
          return {
            ...q,
            title: newQuestData.title,
            description: newQuestData.description,
            category: newQuestData.category,
            difficulty: newQuestData.difficulty,
            date: newQuestData.date,
            xpAwarded: newQuestData.xpAwarded,
            goldAwarded: newQuestData.goldAwarded,
            weekNumber: computedWeek
          };
        }
        return q;
      });
    } else {
      // Insertion operation
      const freshQuest: QuestLog = {
        ...newQuestData,
        id: 'q_' + Date.now(),
        weekNumber: computedWeek,
        createdAt: new Date().toISOString()
      };
      nextQuests = [freshQuest, ...quests];
    }

    // Process prospective level-ups
    let hypotheticalXp = 0;
    nextQuests.forEach(q => { hypotheticalXp += q.xpAwarded; });
    
    let nextLevel = 1;
    let tempXp = hypotheticalXp;
    while (true) {
      const needed = getXpRequiredForNextLevel(nextLevel);
      if (tempXp >= needed) {
        tempXp -= needed;
        nextLevel += 1;
      } else {
        break;
      }
    }

    if (nextLevel > stats.level && !newQuestData.id) { // Only celebrate on fresh quests, not edits!
      setEarnedLevel(nextLevel);
      setPrevLevelGlobal(stats.level);
      setShowLevelUp(true);
      setTimeout(() => {
        soundSynth.playLevelUpSound();
      }, 100);
    }

    setQuests(nextQuests);
    saveToLocalStorage(profile, nextQuests);
  };

  const handleDeleteQuest = (id: string) => {
    const nextQuests = quests.filter(q => q.id !== id);
    setQuests(nextQuests);
    saveToLocalStorage(profile, nextQuests);
    soundSynth.playQuestSuccessSound();
  };

  // Open Edit Profile modal preset values
  const handleOpenEditProfile = () => {
    if (!profile) return;
    setEditName(profile.studentName);
    setEditId(profile.studentId);
    setEditUni(profile.university);
    setEditComp(profile.companyName);
    setEditPos(profile.position);
    setEditAdv(profile.advisorName);
    setEditStart(profile.startDate);
    setEditEnd(profile.endDate);
    setShowEditProfileModal(true);
  };

  // Submit profile edits
  const handleSaveProfileEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName || !editId || !editComp || !editPos) return;

    const updatedProfile: StudentProfile = {
      studentName: editName,
      studentId: editId,
      university: editUni,
      companyName: editComp,
      position: editPos,
      advisorName: editAdv,
      startDate: editStart,
      endDate: editEnd
    };

    setProfile(updatedProfile);
    // Re-orient week numbers of all quests based on new start date!
    const recheckedQuests = quests.map(q => {
      const updatedWeek = calculateInternshipWeek(editStart, q.date);
      return {
        ...q,
        weekNumber: updatedWeek
      };
    });

    setQuests(recheckedQuests);
    saveToLocalStorage(updatedProfile, recheckedQuests);
    setShowEditProfileModal(false);
    soundSynth.playQuestSuccessSound();
  };

  // Reset entire program state
  const handleHardReset = () => {
    if (window.confirm('คุณต้องการรีเซ็ตข้อมูลทั้งหมดเพื่อตั้งค่าและเริ่มบันทึกใหม่ตั้งแต่ศูนย์หรือไม่ครับ? ข้อมูลเดิมของคุณจะหายไปทั้งหมดน้า')) {
      localStorage.removeItem('coop_profile');
      localStorage.removeItem('coop_quests');
      setProfile(null);
      setQuests([]);
      setActiveTab('dashboard');
      soundSynth.playLevelUpSound();
    }
  };

  // Dynamic Avatar renderer base on level categories
  const avatarVisual = useMemo(() => {
    const level = stats.level;
    if (level < 2) {
      return (
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-slate-600 to-slate-400 p-0.5 border border-slate-500/30 flex items-center justify-center animate-bounce duration-1000">
          <span className="text-3xl" title="Novice Badge">🥚</span>
        </div>
      );
    }
    if (level < 5) {
      return (
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-600 to-cyan-400 p-0.5 border border-cyan-300/40 flex items-center justify-center relative level-badge-glow">
          <span className="text-3xl" title="Rogue Badge">🗡️</span>
          <span className="absolute -bottom-1 -right-1 bg-cyan-500 text-slate-900 font-mono text-[9px] font-extrabold px-1 rounded">LV.{level}</span>
        </div>
      );
    }
    if (level < 10) {
      return (
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5 border border-pink-300/40 flex items-center justify-center relative level-badge-glow">
          <span className="text-3xl" title="Wizard Badge">⚡</span>
          <span className="absolute -bottom-1 -right-1 bg-pink-500 text-slate-900 font-mono text-[9px] font-extrabold px-1 rounded animate-pulse">LV.{level}</span>
        </div>
      );
    }
    return (
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-red-500 p-0.5 border border-amber-300/50 flex items-center justify-center relative level-badge-glow animate-pulse">
        <span className="text-3xl" title="Heroic Legend Badge">👑</span>
        <span className="absolute -bottom-1.5 -right-1.5 bg-amber-400 text-slate-950 font-mono text-[10px] font-black px-1.5 rounded-full border border-slate-950">LV.{level}</span>
      </div>
    );
  }, [stats.level]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-300 flex flex-col justify-center items-center" id="app_loading_state">
        <RefreshCw className="w-8 h-8 text-blue-500 animate-spin mb-3" />
        <p className="text-sm font-mono tracking-wider text-slate-400 animate-pulse">LOADING CO-OP SYSTEM STATE...</p>
      </div>
    );
  }

  // If student onboarding is not done, show the setup form
  if (!profile) {
    return <SetupWizard onComplete={handleSetupComplete} />;
  }

  const xpNeeded = getXpRequiredForNextLevel(stats.level);
  const xpPercent = Math.min(100, (stats.xp / xpNeeded) * 100);
  const rankDetails = getLevelRankTitle(stats.level);

  return (
    <div className="min-h-screen bg-[#F0F4F8] text-[#1E293B] selection:bg-indigo-600 selection:text-white" id="main_adventure_root">
      
      {/* Absolute Decorative ambient background stars */}
      <div className="fixed inset-0 bg-[radial-gradient(#cbd5e1_1.5px,transparent_1.5px)] [background-size:24px_24px] pointer-events-none opacity-45 z-0"></div>

      {/* 1. Sleek Navigation Shell Header (No Print) */}
      <header className="no-print bg-white/90 border-b border-slate-200 backdrop-blur-md sticky top-0 z-40 shadow-sm" id="navbar_shell">
        <div className="max-w-7xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => setActiveTab('dashboard')} id="nav_logo">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
              <Award className="w-4 h-4" />
            </div>
            <div>
              <span className="font-heading font-extrabold text-sm text-slate-800 block">CO-OP QUEST DIARY</span>
              <span className="text-[10px] font-mono text-slate-500 block -mt-0.5">Level progression logbook</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="flex items-center gap-1.5 md:gap-3" id="navigation_menu">
            <button
              id="tab_btn_dashboard"
              onClick={() => setActiveTab('dashboard')}
              className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all gap-1.5 flex items-center cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>แดชบอร์ด &amp; บันทึกเควส</span>
            </button>
            
            <button
              id="tab_btn_report"
              onClick={() => setActiveTab('report')}
              className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-semibold transition-all gap-1.5 flex items-center cursor-pointer ${
                activeTab === 'report'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-slate-100'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5" />
              <span>สรุปรายงานส่งอาจารย์</span>
            </button>

            {/* Config buttons */}
            <button
              id="btn_open_profile_edit"
              onClick={handleOpenEditProfile}
              className="p-1.5 rounded-lg border border-slate-200 hover:border-slate-300 hover:bg-slate-100 text-slate-500 hover:text-slate-800 cursor-pointer"
              title="ตั้งค่าข้อมูลโปรไฟล์นักศึกษา"
            >
              <Settings className="w-4 h-4" />
            </button>
          </nav>
        </div>
      </header>

      {/* 2. Main Content Stage */}
      <main className="max-w-7xl mx-auto px-4 md:px-6 py-6 relative z-10 space-y-6" id="app_stage_container">
        
        {/* TAB 1: DASHBOARD & LOGGER */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in" id="dashboard_tab_view">
            
            {/* HUD / Profile Overview Block (No Print) */}
            <div className="no-print bg-white p-5 md:p-6 rounded-2xl shadow-sm border border-slate-200 relative overflow-hidden dashboard-hud" id="profile_hud_banner">
              <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none select-none">
                <Sparkle className="w-36 h-36 text-slate-900" />
              </div>

              {/* Grid content */}
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6" id="hud_top_row">
                
                {/* Character Profile details */}
                <div className="flex items-center gap-4 min-w-0" id="profile_character_stats">
                  {/* Avatar section optimized similar to design HTML */}
                  <div className="relative shrink-0 select-none">
                    <div className="w-16 h-16 rounded-xl border-4 border-white shadow-md bg-indigo-50 flex items-center justify-center text-slate-800 font-bold">
                      {stats.level < 2 ? (
                        <span className="text-3xl" title="Novice Badge">🥚</span>
                      ) : stats.level < 5 ? (
                        <span className="text-3xl" title="Rogue Badge">🗡️</span>
                      ) : stats.level < 10 ? (
                        <span className="text-3xl" title="Wizard Badge">⚡</span>
                      ) : (
                        <span className="text-3xl" title="Heroic Legend Badge">👑</span>
                      )}
                    </div>
                    <div className="absolute -bottom-2 -right-2 bg-yellow-400 text-slate-900 text-[10px] font-black px-2 py-0.5 rounded-full border border-white shadow-sm">
                      LVL {stats.level}
                    </div>
                  </div>
                  
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-lg font-heading font-extrabold text-slate-800 truncate">
                        {profile.studentName}
                      </h2>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${rankDetails.color} border border-current opacity-90`}>
                        {rankDetails.title}
                      </span>
                    </div>

                    {/* Educational details */}
                    <p className="text-xs text-slate-600 font-sans flex items-center gap-1 truncate select-all">
                      <GraduationCap className="w-3.5 h-3.5 text-indigo-500" />
                      {profile.position} ({profile.studentId}) • {profile.university}
                    </p>

                    <p className="text-[11px] text-slate-500 font-sans flex items-center gap-1.5 truncate select-all">
                      <Building2 className="w-3.5 h-3.5 text-indigo-400" />
                      {profile.companyName} • Mentor: {profile.advisorName}
                    </p>
                  </div>
                </div>

                {/* Score balance items in elegant game-card format */}
                <div className="flex items-center gap-6 self-stretch md:self-auto justify-between bg-slate-50 p-3 rounded-xl border border-slate-200 min-w-fit md:min-w-[340px]" id="financial_rewards_panel">
                  {/* Gold Counter */}
                  <div className="text-center md:text-right space-y-0.5 flex-1">
                    <span className="text-[10px] uppercase font-mono text-slate-550 tracking-wider flex items-center gap-1 justify-center md:justify-end">
                      <Coins className="w-3 h-3 text-yellow-500" />
                      GOLD COINS
                    </span>
                    <span className="text-lg md:text-xl font-mono font-bold text-yellow-600 block drop-shadow-sm flex items-center justify-center md:justify-end gap-1 select-all">
                      {stats.gold.toLocaleString()}
                      <div className="w-5 h-5 bg-yellow-400 rounded-full border border-yellow-600 flex items-center justify-center text-[8px] font-black shadow-inner italic text-yellow-800">G</div>
                    </span>
                  </div>

                  {/* Divider */}
                  <div className="w-px h-8 bg-slate-200"></div>

                  {/* Quests Finished counter */}
                  <div className="text-center md:text-right space-y-0.5 flex-1">
                    <span className="text-[10px] uppercase font-mono text-slate-550 tracking-wider block">
                      QUESTS FINISHED
                    </span>
                    <span className="text-lg md:text-xl font-mono font-bold text-indigo-600 block">
                      {stats.questCount} เควส
                    </span>
                  </div>

                  {/* Divider */}
                  <div className="w-px h-8 bg-slate-200"></div>

                  {/* Daily Streak */}
                  <div className="text-center md:text-right space-y-0.5 flex-1">
                    <span className="text-[10px] uppercase font-mono text-pink-600 tracking-wider block">
                      STREAK DAYS
                    </span>
                    <span className="text-lg md:text-xl font-mono font-bold text-pink-500 block">
                      🔥 {stats.streakDays} วัน
                    </span>
                  </div>
                </div>

              </div>

              {/* XP Stat Progression Bar */}
              <div className="mt-5 pt-4 border-t border-slate-150" id="hud_xp_row">
                <div className="flex justify-between items-baseline text-xs mb-1.5 font-mono">
                  <div className="flex items-center gap-1">
                    <span className="font-heading font-extrabold text-indigo-600">LEVEL {stats.level}</span>
                    <span className="text-slate-500 font-sans">• ประสบการณ์สะสม</span>
                  </div>
                  <span className="text-slate-600 font-bold">
                    EXP: {stats.xp} / {xpNeeded} ({xpPercent.toFixed(0)}%)
                  </span>
                </div>

                {/* Bar */}
                <div className="xp-bar-bg">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${xpPercent}%` }}
                    transition={{ duration: 0.6 }}
                    className="xp-bar-fill"
                  />
                </div>
              </div>

            </div>

            {/* Interactive Grid: Skill Radar left, Quest logs list center/right */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6" id="dashboard_tab_interactive_grid">
              
              {/* Radar on top or left */}
              <div className="md:col-span-4 h-full">
                <SkillRadarChart quests={quests} />
              </div>

              {/* Log Table right */}
              <div className="md:col-span-8 h-full">
                <QuestLogTable 
                  quests={quests} 
                  profile={profile}
                  onAddQuest={handleAddNewQuest} 
                  onDeleteQuest={handleDeleteQuest} 
                />
              </div>

            </div>

          </div>
        )}

        {/* TAB 2: EXPORTER MODULE */}
        {activeTab === 'report' && (
          <div className="animate-fade-in" id="exporter_tab_view">
            <ReportExporter quests={quests} profile={profile} />
          </div>
        )}

      </main>

      {/* 4. MODALS CONTAINER */}
      <AnimatePresence>
        
        {/* A. Extreme level-up celebration popup modal panel */}
        {showLevelUp && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/90 flex items-center justify-center p-4 z-50 text-center no-print"
            id="celebration_modal_overlay"
          >
            <motion.div
              initial={{ scale: 0.85, y: 50, rotate: -2 }}
              animate={{ scale: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0.85, y: 50, opacity: 0 }}
              transition={{ type: "spring", damping: 15 }}
              className="bg-slate-900 border border-amber-500/50 rounded-2xl p-6 md:p-8 max-w-sm w-full shadow-2xl gold-glow relative overflow-hidden"
              id="celebration_modal_content"
            >
              {/* Dynamic Sparkle icons bouncing */}
              <div className="absolute top-4 left-6 text-amber-400 animate-bounce">
                <Sparkle className="w-5 h-5 fill-amber-400" />
              </div>
              <div className="absolute top-12 right-10 text-yellow-400 animate-pulse duration-1000">
                <Sparkle className="w-6 h-6 fill-yellow-400" />
              </div>

              <div className="mb-4 inline-flex items-center justify-center p-4 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 level-badge-glow">
                <Award className="w-12 h-12" />
              </div>

              <h2 className="text-2xl font-heading font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 uppercase leading-none">
                Level Up!
              </h2>
              <p className="text-slate-400 text-xs font-mono font-bold block mt-1">
                ระดับเลเวลสถิติของคุณเลื่อนขึ้นแล้ว! 🎉
              </p>

              {/* Score comparisons */}
              <div className="my-5 flex items-center justify-center gap-4 py-1.5" id="celebration_scores">
                <div className="text-slate-500 text-sm font-mono text-center">
                  <span className="block text-[9px] uppercase tracking-widest text-slate-500">LEVEL เดิม</span>
                  <span className="text-xl font-bold">{prevLevelGlobal}</span>
                </div>
                <div className="text-amber-400 font-bold text-lg select-all">➔</div>
                <div className="text-amber-400 text-center">
                  <span className="block text-[9px] uppercase tracking-widest text-amber-500">LEVEL ใหม่</span>
                  <span className="text-3xl font-black font-mono animate-pulse">{earnedLevel}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/50 rounded-lg text-xs leading-relaxed border border-slate-800" id="celebration_message">
                <span className="font-semibold text-slate-200 block mb-0.5">
                  🛡️ ปลดล็อกแรงก์: {getLevelRankTitle(earnedLevel).title}
                </span>
                <span className="text-slate-400 text-[11px]">
                  มหัศจรรย์มากนักศึกษาสหกิจ! ประสิทธิภาพทักษะของคุณส่องสว่างใยแมงมุมเด่นชัดขึ้นแล้ว ขอคงความขยันเขียนบันทึกประจำวันตราบสิ้นสุดฝึกงานนะครับ!
                </span>
              </div>

              <button
                id="btn_close_level_up"
                onClick={() => setShowLevelUp(false)}
                className="w-full mt-5 bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-slate-950 font-bold py-2 rounded-xl text-xs transition-all shadow-md active:scale-98 cursor-pointer"
              >
                น้อมรับพลังบารมี (+ รับรางวัลเข้าย่าม)
              </button>
            </motion.div>
          </motion.div>
        )}

        {/* B. Settings / Profile Edit Modal Panel */}
        {showEditProfileModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 text-center no-print"
            id="profile_modal_overlay"
          >
            <motion.div
              initial={{ scale: 0.9, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 30, opacity: 0 }}
              className="bg-white border border-slate-200 rounded-2xl p-6 max-w-lg w-full text-left shadow-2xl"
              id="profile_modal_content"
            >
              <div className="flex justify-between items-center mb-4 border-b border-slate-150 pb-3">
                <h3 className="text-base font-heading font-extrabold text-slate-800 flex items-center gap-1.5">
                  <User className="w-5 h-5 text-indigo-500" />
                  แก้ไขโปรไฟล์การฝึกงานสหกิจศึกษา
                </h3>
                <button
                  id="btn_close_profile_modal"
                  onClick={() => setShowEditProfileModal(false)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-750 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveProfileEdits} className="space-y-4" id="profile_edit_form">
                
                {/* student details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">ชื่อ-นามสกุลนักศึกษา *</label>
                    <input
                      id="edit_profile_name"
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">รหัสนักศึกษา *</label>
                    <input
                      id="edit_profile_id"
                      type="text"
                      required
                      value={editId}
                      onChange={(e) => setEditId(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">สถาบันการศึกษา *</label>
                    <input
                      id="edit_profile_uni"
                      type="text"
                      required
                      value={editUni}
                      onChange={(e) => setEditUni(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">ชื่อสถานประกอบการ *</label>
                    <input
                      id="edit_profile_comp"
                      type="text"
                      required
                      value={editComp}
                      onChange={(e) => setEditComp(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">ตำแหน่งงานฝึกปฏิบัติ *</label>
                    <input
                      id="edit_profile_pos"
                      type="text"
                      required
                      value={editPos}
                      onChange={(e) => setEditPos(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">พี่เลี้ยง/อาจารย์นิเทศ</label>
                    <input
                      id="edit_profile_adv"
                      type="text"
                      value={editAdv}
                      onChange={(e) => setEditAdv(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-slate-150 pt-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">วันที่เริ่มฝึกงาน *</label>
                    <input
                      id="edit_profile_start"
                      type="date"
                      required
                      value={editStart}
                      onChange={(e) => setEditStart(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-600">วันที่สิ้นสุดฝึกงาน *</label>
                    <input
                      id="edit_profile_end"
                      type="date"
                      required
                      value={editEnd}
                      onChange={(e) => setEditEnd(e.target.value)}
                      className="w-full bg-slate-50/50 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg px-3 py-1.5 text-xs text-slate-800 transition-colors focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-between items-center gap-4">
                  <button
                    id="btn_hard_reset"
                    type="button"
                    onClick={handleHardReset}
                    className="flex items-center gap-1.5 text-red-650 hover:text-red-700 hover:bg-red-50 border border-red-200/80 p-2 rounded-xl text-xs transition-colors cursor-pointer font-bold"
                    title="ล้างฐานข้อมูลแอปล็อกใหม่"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>รีเซ็ตข้อมูลทั้งหมด 🧹</span>
                  </button>

                  <div className="flex gap-2.5">
                    <button
                      id="btn_cancel_profile_edit"
                      type="button"
                      onClick={() => setShowEditProfileModal(false)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 px-4 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
                    >
                      ยกเลิก
                    </button>
                    <button
                      id="btn_submit_profile_edit"
                      type="submit"
                      className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white py-2 px-4 rounded-xl text-xs font-extrabold transition-transform shadow-md cursor-pointer"
                    >
                      บันทึกการแก้ไข 💾
                    </button>
                  </div>
                </div>

              </form>
            </motion.div>
          </motion.div>
        )}

      </AnimatePresence>

      {/* 5. Minimal footer (invisible in Print) */}
      <footer className="no-print border-t border-slate-200 bg-white py-8 text-center text-xs text-slate-500 select-none" id="main_footer_hud">
        <p>© 2026 Cooperative Education Gamification Platform. All Rights Reserved.</p>
        <p className="mt-1 text-[10px] text-slate-400">
          * ข้อมูลสหกิจศีกษา ทั้งระดับ XP, บันทึกภารกิจย้อนหลัง และเหรียญทอง จะเซฟลง Cache ท้องถิ่นเครื่องผู้ใช้งานโดยอัตโนมัติ *
        </p>
      </footer>

    </div>
  );
}
