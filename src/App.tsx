/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, GraduationCap, Compass, HelpCircle, Activity, ChevronRight, BookOpen, Layers, Milestone, GitPullRequest } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Core Laboratory Modules Imports
import Playground from './components/Playground';
import LlnVisualizer from './components/LlnVisualizer';
import CltTheater from './components/CltTheater';
import ConvergenceExplorer from './components/ConvergenceExplorer';
import AiDialogueAssistant from './components/AiDialogueAssistant';

type ActiveTab = 'playground' | 'lln' | 'clt' | 'convergence' | 'ai-assistant';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('playground');

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 flex flex-col selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Decorative Top Ambient Flare */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[250px] bg-gradient-to-b from-emerald-500/[0.06] via-purple-500/[0.03] to-transparent rounded-full blur-[100px] pointer-events-none" />

      {/* Main Top Header Navigation */}
      <header className="border-b border-slate-200/80 bg-white/75 backdrop-blur-md sticky top-0 z-40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 via-teal-600 to-purple-500 p-[1.5px] shadow-sm relative group">
              <div className="absolute inset-0 bg-emerald-500/10 rounded-xl blur transition group-hover:opacity-105" />
              <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center relative">
                <Sparkles size={16} className="text-emerald-600 rotate-12" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black tracking-widest text-slate-900 uppercase font-sans">
                  Limit<span className="text-emerald-600">Verse</span>
                </h1>
                <span className="text-[9px] font-mono font-bold bg-emerald-50 text-emerald-700 border border-emerald-250 px-1.5 py-0.5 rounded">
                  v2.0 PRO
                </span>
              </div>
              <p className="text-[10px] text-slate-500 font-mono">
                概率极限理论数理可视化交互实验室
              </p>
            </div>
          </div>

          {/* Quick Header Badges */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600 bg-slate-50 border border-slate-200/60 py-1 px-2.5 rounded-lg">
              <GraduationCap size={13} className="text-purple-600" />
              <span>学术级严谨推演</span>
            </div>
            
            <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-600 bg-slate-50 border border-slate-200/60 py-1 px-2.5 rounded-lg">
              <Activity size={13} className="text-emerald-600" />
              <span>GPU-Accelerated Web Canvas</span>
            </div>
          </div>

        </div>
      </header>

      {/* Hero Header Presentation */}
      <section className="bg-gradient-to-b from-white to-[#f1f5f9]/60 border-b border-slate-200/60 px-6 py-10 relative">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          <div className="md:col-span-8 space-y-4">
            <span className="inline-flex items-center gap-1.5 bg-emerald-100/50 border border-emerald-200 text-emerald-700 text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
              <Layers size={11} />
              随机秩序的诞生与消亡行为分析
            </span>
            <h2 className="text-2xl md:text-3.5xl font-black text-slate-900 leading-tight font-serif italic">
              为什么无序的波动，长期总会缩减为无可撼动的秩序？
            </h2>
            <p className="text-xs text-slate-600 max-w-3xl leading-relaxed">
              LimitVerse 围绕概率论的皇冠——“大数定律 (LLN)”与“中心极限定理 (CLT)”打造而成。通过 5 类精心定制的高精度动态推演面板，
              我们带您跨过枯燥繁杂的公式，亲眼观测到由于长期均值拉扯，混沌序列如何极尽丝滑地汇为高斯正态秩序。
            </p>
          </div>

          {/* Core Interactive Statistics Badge */}
          <div className="md:col-span-4 bg-white border border-slate-200/80 p-4.5 rounded-xl flex items-center justify-between font-mono text-xs shadow-sm shadow-slate-100">
            <div className="space-y-4 w-full">
              <div className="flex justify-between border-b border-slate-100 pb-2 text-[10px] text-slate-400 uppercase tracking-widest font-sans">
                <span>实验室状态指标 (Metrics)</span>
                <span className="text-emerald-600 font-bold">&#x25cf; Online</span>
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                  <span className="text-slate-500 text-[9px] block font-sans">大数收敛项度</span>
                  <span className="text-slate-800 font-bold text-sm tracking-tighter">N &rarr; &infin;</span>
                </div>
                <div className="bg-slate-50 p-2.5 rounded border border-slate-100">
                  <span className="text-slate-500 text-[9px] block font-sans">渐近高斯对称</span>
                  <span className="text-emerald-700 font-bold text-sm tracking-tighter">1 / &radic;n</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Main Container Dashboard */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6 relative z-10" id="main-content-bay">
        
        {/* Module Nav Links Grid (5-column elegant layout) */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-2.5 mb-2" id="nav-tabs-bar">
          {[
            {
              id: 'playground',
              title: "随机过程实验场",
              badge: "Playground",
              desc: "骰子/一维随机游走/伯努利",
              color: 'hover:border-blue-300 border-slate-200/80',
              iconColor: 'text-blue-600',
              pulse: false
            },
            {
              id: 'lln',
              title: "大数定律解析舱",
              badge: "Law of Large Numbers",
              desc: "强/弱大数法则双极收敛",
              color: 'hover:border-purple-300 border-slate-200/80',
              iconColor: 'text-purple-600',
              pulse: false
            },
            {
              id: 'clt',
              title: "中心极限定理剧场",
              badge: "Central Limit Theater",
              desc: "非对称均值渐近拟合正态",
              color: 'hover:border-emerald-300 border-slate-200/80',
              iconColor: 'text-emerald-600',
              pulse: false
            },
            {
              id: 'convergence',
              title: "收敛方式探索器",
              badge: "Convergence Atlas",
              desc: "探究数学强弱收敛测度",
              color: 'hover:border-pink-300 border-slate-200/80',
              iconColor: 'text-pink-600',
              pulse: false
            },
            {
              id: 'ai-assistant',
              title: "AI 洞察学者助手",
              badge: "AI Insight Assistant",
              desc: "双大模型极简智能对话答疑",
              color: 'hover:border-amber-300 border-slate-200/80',
              iconColor: 'text-amber-600',
              pulse: true
            }
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as ActiveTab)}
              className={`text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex flex-col justify-between group relative ${
                activeTab === item.id
                  ? 'bg-white border-slate-300/90 shadow-md shadow-slate-100'
                  : 'bg-white/60 border-slate-200/80 hover:bg-white hover:border-slate-300'
              } ${item.color}`}
              id={`tab-main-${item.id}`}
            >
              {activeTab === item.id && (
                <div className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-emerald-500 via-purple-500 to-amber-500 rounded-t-xl" />
              )}
              
              <div className="flex justify-between items-start w-full">
                <span className={`text-[9px] font-mono font-bold uppercase ${activeTab === item.id ? 'text-slate-800' : 'text-slate-400'}`}>
                  {item.badge}
                </span>
                {item.pulse && (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping shrink-0" />
                )}
              </div>

              <div className="mt-2.5">
                <h4 className="text-xs font-black text-slate-800 flex items-center justify-between">
                  <span>{item.title}</span>
                  <ChevronRight size={12} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 ml-1 shrink-0" />
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal font-medium leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Dynamic Display Window */}
        <div className="relative" id="lab-display-container">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              {activeTab === 'playground' && <Playground />}
              {activeTab === 'lln' && <LlnVisualizer />}
              {activeTab === 'clt' && <CltTheater />}
              {activeTab === 'convergence' && <ConvergenceExplorer />}
              {activeTab === 'ai-assistant' && <AiDialogueAssistant />}
            </motion.div>
          </AnimatePresence>
        </div>

      </main>

      {/* Decorative Bottom Slogan bar info */}
      <footer className="mt-auto py-8 border-t border-slate-250 bg-white/65 text-[10px] text-slate-500 select-none">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 text-center md:text-left leading-relaxed">
          <div>
            <p className="font-mono text-slate-600">
              LimitVerse v2.0 &bull; Developed with Google Studio Antigravity AI Engine.
            </p>
            <p className="mt-1">
              由极限定理与测度收敛拓扑提供学术支持。遵守 Apache-2.0 开源代码许可。
            </p>
          </div>
          <div className="flex gap-4 font-mono font-bold text-slate-500 uppercase tracking-widest z-10 text-[9px]">
            <span>Almost surely converges to order: &omega; &infin;</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
