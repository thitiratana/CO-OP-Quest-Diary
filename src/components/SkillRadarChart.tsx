/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SkillCategory, SKILL_METRICS, QuestLog } from '../types';
import { Brain, Terminal, Palette, ShieldCheck, MessageSquareShare, Activity } from 'lucide-react';

interface SkillRadarChartProps {
  quests: QuestLog[];
}

// Map key to corresponding Lucide icon component
const iconMap: Record<SkillCategory, any> = {
  technical: Terminal,
  problem_solving: Brain,
  communication: MessageSquareShare,
  responsibility: ShieldCheck,
  creativity: Palette,
  adaptability: Activity
};

export default function SkillRadarChart({ quests }: SkillRadarChartProps) {
  const [hoveredSkill, setHoveredSkill] = useState<SkillCategory | null>(null);

  // 1. Calculate the total XP for each of the 6 skills
  const skillXPMappings: Record<SkillCategory, number> = {
    technical: 0,
    problem_solving: 0,
    communication: 0,
    responsibility: 0,
    creativity: 0,
    adaptability: 0
  };

  quests.forEach(q => {
    if (q.category in skillXPMappings) {
      skillXPMappings[q.category] += q.xpAwarded;
    }
  });

  // Convert XP to discrete skill levels (1 point per 100 XP, max scale of 10)
  const maxScaleVal = 10;
  const getSkillStrength = (category: SkillCategory): number => {
    const rawStrength = skillXPMappings[category] / 100;
    return Math.min(maxScaleVal, rawStrength); // Cap at 10 for radar, but display full XP in hover
  };

  // 2. SVG Radar Geometry Configuration
  const size = 320;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 100; // max radius for scale level 10

  // 6 skill categories in ordered array to draw lines & vertices
  const categoriesList: SkillCategory[] = [
    'technical',
    'problem_solving',
    'creativity',
    'adaptability',
    'communication',
    'responsibility'
  ];

  // Helper: compute coordinates
  const getCoordinates = (index: number, strengthValue: number) => {
    const angle = (index * 2 * Math.PI) / 6 - Math.PI / 2; // start top center (-90deg)
    const currentRadius = (strengthValue / maxScaleVal) * maxR;
    const x = cx + currentRadius * Math.cos(angle);
    const y = cy + currentRadius * Math.sin(angle);
    return { x, y };
  };

  // Concentric Hexagon Grid rings (1 to 5 levels corresponding to scale value 2, 4, 6, 8, 10)
  const gridRings = [2, 4, 6, 8, 10];
  const gridPolygons = gridRings.map(ringVal => {
    return categoriesList.map((_, idx) => {
      const { x, y } = getCoordinates(idx, ringVal);
      return `${x},${y}`;
    }).join(' ');
  });

  // Active Skill footprint polygon coordinates
  const userFootprintPoints = categoriesList.map((cat, idx) => {
    const strength = getSkillStrength(cat);
    const { x, y } = getCoordinates(idx, Math.max(0.5, strength)); // At least small radius to show center connection
    return `${x},${y}`;
  }).join(' ');

  // Compute label coordinates (slightly further out than max R)
  const labelCoordinates = categoriesList.map((_, idx) => {
    const angle = (idx * 2 * Math.PI) / 6 - Math.PI / 2;
    const labelRadius = maxR + 25;
    const x = cx + labelRadius * Math.cos(angle);
    const y = cy + labelRadius * Math.sin(angle);
    return { x, y };
  });

  return (
    <div className="bg-slate-800/60 rounded-xl border border-slate-700/50 p-5 shadow-xl flex flex-col md:flex-row items-center gap-6 radar-container h-full" id="radar_chart_container">
      {/* 2D Render Container */}
      <div className="relative flex-shrink-0" id="radar_graphics">
        <svg width={size} height={size} className="drop-shadow-lg overflow-visible">
          {/* Defs for gradients */}
          <defs>
            <radialGradient id="radar_glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.15" />
              <stop offset="100%" stopColor="#1e293b" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="poly_gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ec4899" stopOpacity="0.45" />
            </linearGradient>
            <linearGradient id="poly_border" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="50%" stopColor="#a78bfa" />
              <stop offset="100%" stopColor="#f472b6" />
            </linearGradient>
          </defs>

          {/* Radar background glow */}
          <circle cx={cx} cy={cy} r={maxR + 10} fill="url(#radar_glow)" />

          {/* Grid hexagons */}
          {gridPolygons.map((points, idx) => (
            <polygon
              key={`grid_${idx}`}
              points={points}
              fill="none"
              stroke="#334155"
              strokeWidth="0.75"
              strokeDasharray={idx < 4 ? "4,4" : "none"}
            />
          ))}

          {/* Grid concentric measurement numbers */}
          {gridRings.map((ringVal, idx) => {
            const { x, y } = getCoordinates(0, ringVal);
            return (
              <text
                key={`text_val_${idx}`}
                x={x - 6}
                y={y + 11}
                fill="#64748b"
                fontSize="8"
                className="font-mono select-none"
              >
                {ringVal}
              </text>
            );
          })}

          {/* Axis Spoke Lines */}
          {categoriesList.map((_, idx) => {
            const outerPoint = getCoordinates(idx, maxScaleVal);
            return (
              <line
                key={`spoke_${idx}`}
                x1={cx}
                y1={cy}
                x2={outerPoint.x}
                y2={outerPoint.y}
                stroke="#334155"
                strokeWidth="0.75"
              />
            );
          })}

          {/* User Strength Footprint Area */}
          <polygon
            points={userFootprintPoints}
            fill="url(#poly_gradient)"
            stroke="url(#poly_border)"
            strokeWidth="2.5"
            strokeLinejoin="round"
            className="transition-all duration-500 hover:fill-opacity-80"
          />

          {/* Label Icons and Dots */}
          {categoriesList.map((cat, idx) => {
            const strength = getSkillStrength(cat);
            const activeCoord = getCoordinates(idx, strength);
            const labelCoord = labelCoordinates[idx];
            const isHovered = hoveredSkill === cat;
            const metrics = SKILL_METRICS[cat];

            return (
              <g key={`vertex_${cat}`} className="cursor-pointer">
                {/* Active value glowing circle */}
                <circle
                  cx={activeCoord.x}
                  cy={activeCoord.y}
                  r={isHovered ? 6 : 4}
                  fill={metrics.color}
                  stroke="#1e293b"
                  strokeWidth="1.5"
                  className="transition-all duration-300"
                  onMouseEnter={() => setHoveredSkill(cat)}
                  onMouseLeave={() => setHoveredSkill(null)}
                />

                {/* Outer label point markers */}
                <circle
                  cx={getCoordinates(idx, maxScaleVal).x}
                  cy={getCoordinates(idx, maxScaleVal).y}
                  r="2"
                  fill="#475569"
                />

                {/* SVG Text Labels */}
                <text
                  x={labelCoord.x}
                  y={labelCoord.y + (idx === 0 ? -2 : idx === 3 ? 12 : 4)}
                  fill={isHovered ? '#f1f5f9' : '#94a3b8'}
                  fontSize="10"
                  fontWeight={isHovered ? '600' : '400'}
                  textAnchor={
                    idx === 0 || idx === 3 ? 'middle' : idx < 3 ? 'start' : 'end'
                  }
                  className="transition-colors duration-200 select-none font-sans"
                  onMouseEnter={() => setHoveredSkill(cat)}
                  onMouseLeave={() => setHoveredSkill(null)}
                >
                  {metrics.enLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Info Panel explaining the levels */}
      <div className="flex-1 flex flex-col justify-center space-y-3 w-full" id="radar_explanation">
        <div>
          <h3 className="text-sm font-heading font-semibold text-slate-200 flex items-center gap-1.5">
            📊 Skill Footprint Tracker
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            ระดับความสามารถคำนวณจากภารกิจที่คุณอัปเลเวลในแต่ละสัปดาห์ (1 คะแนนต่อ 100 XP ของทักษะที่เกี่ยวข้อง)
          </p>
        </div>

        {/* Legend block of 6 Skills */}
        <div className="grid grid-cols-2 gap-2 text-xs" id="radar_legend_grid">
          {categoriesList.map(cat => {
            const metrics = SKILL_METRICS[cat];
            const xp = skillXPMappings[cat];
            const strength = getSkillStrength(cat);
            const Icon = iconMap[cat];
            const isHovered = hoveredSkill === cat;

            return (
              <div
                id={`legend_item_${cat}`}
                key={cat}
                onMouseEnter={() => setHoveredSkill(cat)}
                onMouseLeave={() => setHoveredSkill(null)}
                className={`p-2 rounded-lg border transition-all duration-200 ${
                  isHovered
                    ? 'bg-slate-700/80 border-slate-600 scale-102 translate-x-0.5 shadow-md'
                    : 'bg-slate-900/30 border-slate-800/80'
                }`}
              >
                <div className="flex items-center gap-1.5" id={`title_block_${cat}`}>
                  <div 
                    className="w-5 h-5 rounded flex items-center justify-center border"
                    style={{ backgroundColor: `${metrics.color}15`, borderColor: `${metrics.color}30`, color: metrics.color }}
                  >
                    <Icon className="w-3 h-3" />
                  </div>
                  <span className="font-medium text-slate-300 truncate">{metrics.enLabel}</span>
                </div>
                <div className="flex justify-between items-baseline mt-1 px-0.5">
                  <span className="text-slate-400 text-[10px] font-mono">Lev. {strength.toFixed(1)}</span>
                  <span className="text-[10px] text-slate-500 font-mono">{xp} XP</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Tooltip dynamic details */}
        <div className="min-h-[54px] bg-slate-900/60 rounded-lg p-2.5 border border-slate-800/60 duration-300">
          {hoveredSkill ? (
            <div className="animate-fade-in" id="radar_tooltip_content">
              <span className="text-slate-300 font-medium text-xs font-heading block">
                {SKILL_METRICS[hoveredSkill].label} ({SKILL_METRICS[hoveredSkill].enLabel})
              </span>
              <span className="text-[10px] text-slate-400 leading-relaxed block mt-0.5">
                {SKILL_METRICS[hoveredSkill].description}
              </span>
            </div>
          ) : (
            <div className="text-slate-500 text-[10px] italic flex items-center justify-center h-full pt-1.5">
              💡 ชี้เมาส์ที่แต่ละจุดของแผนภูมิใยแมงมุมเพื่อดูรายละเอียดทักษะนะครับ
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
