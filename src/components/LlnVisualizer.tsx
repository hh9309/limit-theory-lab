/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, ShieldCheck, Percent, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';
import MathText from './MathText';

type DistributionType = 'bernoulli' | 'uniform' | 'exponential' | 'normal';
type LawType = 'strong' | 'weak';

interface PathData {
  id: number;
  averages: number[];
  color: string;
}

export default function LlnVisualizer() {
  const [dist, setDist] = useState<DistributionType>('bernoulli');
  const [law, setLaw] = useState<LawType>('strong');
  const [epsilon, setEpsilon] = useState<number>(0.1);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sampleSteps, setSampleSteps] = useState<number>(0);
  const [paths, setPaths] = useState<PathData[]>([]);

  // Weak LLN Scatter Stats
  // We represent N independent trials (e.g., 200 paths) at a specific step.
  // We track what percentage of those lie within the epsilon bounds.
  const [weakParticles, setWeakParticles] = useState<{ id: number; avg: number }[]>([]);
  const [withinEpsilonPercent, setWithinEpsilonPercent] = useState<number>(100);

  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#14B8A6', '#06B6D4', '#84CC16', '#F43F5E'
  ];

  // Distribution Specs
  const getTheoreticalMean = (type: DistributionType): number => {
    switch (type) {
      case 'bernoulli': return 0.5; // p = 0.5
      case 'uniform': return 0.5;   // range [0, 1]
      case 'exponential': return 1.0; // lambda = 1
      case 'normal': return 0.0;     // std normal
    }
  };

  const getTheoreticalRange = (type: DistributionType): { min: number; max: number } => {
    switch (type) {
      case 'bernoulli': return { min: 0, max: 1 };
      case 'uniform': return { min: 0, max: 1 };
      case 'exponential': return { min: 0, max: 3 };
      case 'normal': return { min: -2.5, max: 2.5 };
    }
  };

  const generateRandomSample = (type: DistributionType): number => {
    switch (type) {
      case 'bernoulli':
        return Math.random() < 0.5 ? 1 : 0;
      case 'uniform':
        return Math.random();
      case 'exponential':
        return -Math.log(1 - Math.random()); // inverse transform
      case 'normal':
        // Box-Muller transform
        const u1 = Math.random() || 0.0001;
        const u2 = Math.random() || 0.0001;
        return Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
    }
  };

  const initSimulation = () => {
    setIsRunning(false);
    setSampleSteps(0);
    const mean = getTheoreticalMean(dist);

    if (law === 'strong') {
      // Setup 6 initial paths
      const initialPaths = Array.from({ length: 6 }, (_, i) => ({
        id: i,
        averages: [generateRandomSample(dist)],
        color: colors[i % colors.length]
      }));
      setPaths(initialPaths);
    } else {
      // Weak LLN: 150 points representing a cohort of paths at step n
      // We will simulate their average at step 1
      const initialCohorts = Array.from({ length: 180 }, (_, i) => {
        return { id: i, avg: generateRandomSample(dist) };
      });
      setWeakParticles(initialCohorts);
      
      const inBounds = initialCohorts.filter(p => Math.abs(p.avg - mean) <= epsilon).length;
      setWithinEpsilonPercent((inBounds / initialCohorts.length) * 100);
    }
  };

  useEffect(() => {
    initSimulation();
  }, [dist, law, epsilon]);

  // Run steps in intervals
  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const mean = getTheoreticalMean(dist);

      if (law === 'strong') {
        setSampleSteps(prev => {
          if (prev >= 200) {
            setIsRunning(false);
            return prev;
          }
          const nextStep = prev + 1;
          setPaths(prevPaths => {
            return prevPaths.map(path => {
              const prevSum = path.averages.reduce((a, b) => a + b, 0);
              const newVal = generateRandomSample(dist);
              const nextAvg = (prevSum + newVal) / (path.averages.length + 1);
              return {
                ...path,
                averages: [...path.averages, nextAvg]
              };
            });
          });
          return nextStep;
        });
      } else {
        // Weak LLN: simulate cohort averages at step n
        setSampleSteps(prev => {
          if (prev >= 200) {
            setIsRunning(false);
            return prev;
          }
          const nextStep = prev + 3; // jump faster visually for weak law
          
          setWeakParticles(prevParticles => {
            const nextParticles = prevParticles.map(p => {
              // Simulate average of nextStep samples directly for speed
              let sum = 0;
              for (let k = 0; k < nextStep; k++) {
                sum += generateRandomSample(dist);
              }
              return {
                ...p,
                avg: sum / nextStep
              };
            });

            // Calculate epsilon bound inclusion percentage
            const inBounds = nextParticles.filter(p => Math.abs(p.avg - mean) <= epsilon).length;
            setWithinEpsilonPercent((inBounds / nextParticles.length) * 100);

            return nextParticles;
          });

          return nextStep;
        });
      }
    }, 120);

    return () => clearInterval(interval);
  }, [isRunning, law, dist, epsilon, paths, weakParticles]);

  const meanVal = getTheoreticalMean(dist);
  const range = getTheoreticalRange(dist);

  return (
    <div className="bg-white border border-slate-250/90 rounded-2xl p-6 shadow-md shadow-slate-100" id="lln-visualizer">
      {/* Top Title Bar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
            大数定律双模解析舱 (LLN Interactive Lab)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            探究大数定律中“几乎处处”与“依概率”两种极限收敛形式的精妙本质差别
          </p>
        </div>

        {/* Epsilon Selector */}
        <div className="flex items-center gap-3 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          <span className="text-xs text-slate-650 font-medium flex items-center gap-1">
            偏差容限 <MathText math="\epsilon" />:
          </span>
          <div className="flex gap-1.5">
            {[0.05, 0.1, 0.15, 0.25].map((val) => (
              <button
                key={val}
                onClick={() => setEpsilon(val)}
                className={`text-[10px] px-2 py-1 rounded font-mono font-bold transition ${
                  epsilon === val
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-650 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                &plusmn;{val}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid: 1. Control / 2. Visualization Screen */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Control Column */}
        <div className="bg-slate-50/70 p-5 rounded-xl border border-slate-200 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            {/* 1. Law selector */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                选择极限理论
              </label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  onClick={() => setLaw('strong')}
                  className={`py-1.5 px-2 rounded-md text-xs font-semibold transition ${
                    law === 'strong'
                      ? 'bg-blue-650 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  id="btn-strong-law"
                >
                  强定律 (SLLN)
                </button>
                <button
                  onClick={() => setLaw('weak')}
                  className={`py-1.5 px-2 rounded-md text-xs font-semibold transition ${
                    law === 'weak'
                      ? 'bg-blue-650 text-white shadow-sm'
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  id="btn-weak-law"
                >
                  弱定律 (WLLN)
                </button>
              </div>
            </div>

            {/* 2. Choose base distribution */}
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">
                基础采样概率分布
              </label>
              <div className="space-y-1.5">
                {[
                  { id: 'bernoulli', name: '伯努利分布 (Bernoulli)', desc: '$p = 0.5$, $E[X] = 0.5$' },
                  { id: 'uniform', name: '均匀分布 (Uniform)', desc: '$[0, 1]$, $E[X] = 0.5$' },
                  { id: 'exponential', name: '指数分布 (Exponential)', desc: '$\lambda = 1$, $E[X] = 1.0$' },
                  { id: 'normal', name: '标准正态 (Normal)', desc: '$\mu = 0, \sigma = 1$, $E[X] = 0.0$' }
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setDist(item.id as DistributionType)}
                    className={`w-full text-left p-2.5 rounded-lg border transition cursor-pointer ${
                      dist === item.id
                        ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-55 hover:text-slate-900'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.name}</div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      <MathText text={item.desc} />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-3">
            <div className="flex gap-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition cursor-pointer ${
                  isRunning
                    ? 'bg-amber-600 text-white hover:bg-amber-500'
                    : 'bg-blue-600 text-white hover:bg-blue-500'
                }`}
                id="btn-lln-play"
              >
                {isRunning ? <Pause size={15} /> : <Play size={15} />}
                {isRunning ? '暂停收敛' : '开始样本收敛'}
              </button>

              <button
                onClick={initSimulation}
                className="p-3 bg-white hover:bg-slate-100 text-slate-700 rounded-xl border border-slate-200 transition cursor-pointer"
              >
                <RotateCcw size={15} />
              </button>
            </div>

            {/* Quick stats banner */}
            <div className="rounded-xl border border-slate-200 p-3 bg-white text-xs font-mono text-slate-600 space-y-2 shadow-xs">
              <div className="flex justify-between">
                <span>当前样本数 n:</span>
                <span className="text-blue-600 font-bold">{sampleSteps}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="flex items-center gap-1">理论期望 <MathText math="\mu" />:</span>
                <span className="text-teal-650 font-bold">{meanVal.toFixed(2)}</span>
              </div>
              {law === 'weak' && (
                <div className="pt-1.5 border-t border-slate-150">
                  <div className="flex justify-between leading-normal">
                    <span>落在带内的概率:</span>
                    <span className="text-emerald-700 font-bold">{withinEpsilonPercent.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                    <div 
                      className="bg-emerald-600 h-full transition-all duration-300"
                      style={{ width: `${withinEpsilonPercent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Main Visualization Screen (3 cols) */}
        <div className="lg:col-span-3 bg-slate-50 rounded-xl border border-slate-200 p-5 flex flex-col justify-between min-h-[460px]">
          
          {/* Visual Header */}
          <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-2">
            <span className="text-xs font-extrabold text-slate-700 font-mono tracking-wider uppercase">
              {law === 'strong' ? '🔥 强定律：几乎处处收敛 (Almost Sure Convergence)' : '💧 弱定律：依概率收敛 (Convergence in Probability)'}
            </span>
            <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
              <HelpCircle size={12} />
              <span>{law === 'strong' ? '各条路径各自独立收敛' : '整体分布随时间压缩至中线'}</span>
            </div>
          </div>

          {/* SVG canvas */}
          <div className="relative border border-slate-200 bg-white shadow-inner rounded-lg h-72 flex-1 mb-4 flex items-center justify-center">
            
            {/* Green Epsilon Bound Area */}
            <div 
              className="absolute left-0 right-0 bg-emerald-500/5 border-y border-dashed border-emerald-500/25 pointer-events-none"
              style={{
                top: `${50 - (epsilon / (range.max - range.min)) * 80}%`,
                bottom: `${50 - (epsilon / (range.max - range.min)) * 80}%`,
              }}
            >
              <span className="absolute left-2 top-1 text-[9.5px] text-emerald-700 font-bold flex items-center gap-0.5">
                +<MathText math="\epsilon" /> bound
              </span>
              <span className="absolute left-2 bottom-1 text-[9.5px] text-emerald-700 font-bold flex items-center gap-0.5">
                -<MathText math="\epsilon" /> bound
              </span>
            </div>

            {/* Center Mean Expectation Line */}
            <div className="absolute top-1/2 left-0 right-0 border-t border-blue-500/40 pointer-events-none z-10">
              <span className="absolute left-1/2 -translate-x-1/2 -top-2.5 px-2 py-0.5 rounded bg-blue-50 text-[10px] text-blue-700 border border-blue-200 font-bold flex items-center gap-1 shadow-xs whitespace-nowrap">
                理论期望 <MathText math={`\\mu = ${meanVal.toFixed(1)}`} />
              </span>
            </div>

            {/* Simulation Rendering */}
            {law === 'strong' ? (
              // Strong law path graph
              <svg className="w-full h-full z-0" viewBox="0 0 100 100" preserveAspectRatio="none">
                {paths.map((path) => {
                  if (path.averages.length < 2) return null;
                  
                  const pathD = path.averages
                    .map((val, idx) => {
                      const x = (idx / 200) * 100; // max steps 200
                      // Normalize y from [range.min, range.max] to [100, 0] scale
                      const normY = ((val - range.min) / (range.max - range.min)) * 100;
                      return `${idx === 0 ? 'M' : 'L'} ${x} ${100 - normY}`;
                    })
                    .join(' ');

                  return (
                    <motion.path
                      key={path.id}
                      fill="none"
                      stroke={path.color}
                      strokeWidth="1.5"
                      d={pathD}
                      animate={{ d: pathD }}
                      transition={{ type: "tween", duration: 0.2, ease: "linear" }}
                    />
                  );
                })}
              </svg>
            ) : (
              // Weak law dot simulation (Cohort behavior concentration)
              <div className="absolute inset-0 flex items-center justify-around overflow-hidden p-6">
                <div className="w-full h-full relative">
                  {weakParticles.map((pt, index) => {
                    // Position X as some dispersed horizontal, Y as the state value
                    const dispX = (pt.id / weakParticles.length) * 100;
                    const normY = ((pt.avg - range.min) / (range.max - range.min)) * 100;
                    
                    const isInside = Math.abs(pt.avg - meanVal) <= epsilon;

                    return (
                      <motion.div
                        key={pt.id}
                        layout
                        className={`absolute w-2 h-2 rounded-full ${
                          isInside 
                            ? 'bg-emerald-500 shadow-[0_0_4px_rgba(5,150,105,0.4)]' 
                            : 'bg-rose-500 shadow-sm'
                        }`}
                        style={{
                          left: `${dispX}%`,
                          top: `${100 - normY}%`,
                        }}
                        transition={{ type: "spring", stiffness: 100, damping: 15 }}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Core Theorem Educational Content */}
          <div className="bg-white rounded-xl p-4 border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-2 shadow-xs shadow-slate-50">
            {law === 'strong' ? (
              <div className="space-y-1">
                <p className="font-bold text-slate-800">🔥 强大数定律 (SLLN):</p>
                <p>
                  <MathText text="认为样本平均值 $A_n = \frac{1}{n}\sum_{i=1}^n X_i$ 随着试验次数 $n$ 增加，极其纯粹地在每一条独立发生的轨道上都会几乎处处（Almost Surely）收敛到理论期望 $\mu$。由于几乎处处收敛概率等于 $1$，即：" />
                </p>
                <MathText math="P\left(\lim_{n \to \infty} A_n = \mu\right) = 1" block />
                <p>
                  <MathText text="所以你看到这 $6$ 条并行的彩色折线，随着逐步往右推进，每一条都可以说无一例外、极其确定地趋向并契合在理论期望水平线 $\mu$ 上。" />
                </p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="font-bold text-slate-800">💧 弱大数定律 (WLLN):</p>
                <p>
                  <MathText text="认为在某个很大的独立实验次数 $n$ 下，样本平均值偏离理论均值的概率会趋于 $0$。即对任意给定的任意微小偏离值 $\epsilon > 0$，当项数 $n \to \infty$ 时，样本均值 $A_n$ 与期望值 $\mu$ 的绝对差大于 $\epsilon$ 的概率趋于 $0$：" />
                </p>
                <MathText math="\lim_{n \to \infty} P(|A_n - \mu| > \epsilon) = 0" block />
                <p>
                  <MathText text="在弱定律试验区中，我们同步观测了 $180$ 个平行实验轨道。刚开始时粒子广泛散布在偏差带 $\pm\epsilon$ 以外。但伴随实验步数 $n$ 逐步攀升，越界的粒子所占比例（概率质量）趋向于 $0$，使得几乎全部绿色粒子均被牢牢捕获收容在阈值带内。" />
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
