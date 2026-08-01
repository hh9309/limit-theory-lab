/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Activity, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import MathText from './MathText';

type ConvergenceMode = 'almost-sure' | 'probability' | 'l2' | 'distribution';

export default function ConvergenceExplorer() {
  const [activeMode, setActiveMode] = useState<ConvergenceMode>('almost-sure');
  const [nStep, setNStep] = useState<number>(10);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Simulate typewriter sequence positions for visual explanation
  // n goes from 1 to 60. In Typewriter sequence, we have block intervals:
  // J = 1, k=0,1 (n=1,2) -> width 1/2
  // J = 2, k=0,1,2,3 (n=3..6) -> width 1/4
  // J = 3, k=0..7 (n=7..14) -> width 1/8
  // J = 4, k=0..15 (n=15..30) -> width 1/16
  // J = 5, k=0..31 (n=31..62) -> width 1/32
  const getTypewriterPulse = (n: number) => {
    let j = 1;
    let sum = 0;
    while (sum + Math.pow(2, j) <= n) {
      sum += Math.pow(2, j);
      j++;
    }
    const k = n - sum - 1;
    const width = 1 / Math.pow(2, j);
    const start = k * width;
    return { j, k, start, width };
  };

  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(() => {
      setNStep(prev => {
        if (prev >= 60) {
          return 1;
        }
        return prev + 1;
      });
    }, 450);
    return () => clearInterval(interval);
  }, [isPlaying]);

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-md shadow-slate-100 relative" id="convergence-explorer">
      
      {/* Visual Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-slate-150 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
            收敛模式探索器 (Convergence Atlas)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            交互式对比概率论真正的理论根基：几乎处处收敛 ($a.s.$)、依概率收敛 ($P$)、均方连续 ($L^r$) 以及最弱的依分布收敛 ($d$)。
          </p>
        </div>

        {/* Play/Step for dynamic process */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsPlaying(!isPlaying)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              isPlaying
                ? 'bg-amber-155 text-amber-800 border border-amber-200'
                : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
            }`}
            id="btn-conv-play"
          >
            <Activity size={12} />
            {isPlaying ? '暂停演化' : '自动步进轨迹'}
          </button>
          
          <input
            type="range"
            min="1"
            max="60"
            value={nStep}
            onChange={(e) => {
              setIsPlaying(false);
              setNStep(parseInt(e.target.value));
            }}
            className="w-24 accent-emerald-600 bg-slate-200 h-1.5 rounded cursor-pointer"
          />
          <span className="text-[10px] text-slate-700 font-mono font-bold bg-slate-150 px-2 py-1 rounded border border-slate-200">
            N = {nStep}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Subnavigation Sidebar */}
        <div className="space-y-1.5 lg:border-r lg:border-slate-150 lg:pr-6 flex flex-col justify-between">
          <div className="space-y-1.5">
            <span className="text-[10px] uppercase font-extrabold tracking-widest text-slate-500 block mb-3 px-1">
              选择收敛性定义
            </span>
            {[
              {
                id: 'almost-sure',
                label: '几乎处处收敛 a.s.',
                title: 'Almost Sure Convergence',
                symbol: 'X_n ➔ a.s. X',
                color: 'text-purple-700'
              },
              {
                id: 'probability',
                label: '依概率收敛 P',
                title: 'Convergence in Probability',
                symbol: 'X_n ➔ P X',
                color: 'text-blue-700'
              },
              {
                id: 'l2',
                label: '均方/L²收敛 L²',
                title: 'Convergence in Mean / L²',
                symbol: 'X_n ➔ L² X',
                color: 'text-cyan-700'
              },
              {
                id: 'distribution',
                label: '依分布收敛 d',
                title: 'Convergence in Distribution',
                symbol: 'X_n ➔ d X',
                color: 'text-pink-700'
              }
            ].map((mode) => (
              <button
                key={mode.id}
                onClick={() => setActiveMode(mode.id as ConvergenceMode)}
                className={`w-full text-left p-3 rounded-xl border transition-all duration-200 flex flex-col cursor-pointer ${
                  activeMode === mode.id
                    ? 'bg-blue-50/70 border-blue-400 select-none shadow-xs'
                    : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-800'
                }`}
              >
                <span className={`text-xs font-bold ${activeMode === mode.id ? mode.color : 'text-slate-700'}`}>
                  {mode.label}
                </span>
                <span className="text-[9px] font-mono text-slate-500 mt-1 flex justify-between w-full">
                  <span>{mode.title}</span>
                  <span className="font-extrabold text-slate-650">{mode.symbol}</span>
                </span>
              </button>
            ))}
          </div>

          {/* Theoretical Hierarchy Guide */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 mt-6 space-y-1.5">
            <span className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest block mb-1">
              收敛强弱阶梯 (Hierarchy)
            </span>
            <div className="text-[10.5px] leading-normal text-slate-650 space-y-2">
              <div className="flex gap-1.5 items-center">
                <span className="font-bold text-slate-800"><MathText math="L^2 \Longrightarrow P" /></span>
                <span className="text-slate-500 text-[9px]">(均方收敛 蕴含 依概率收敛)</span>
              </div>
              <div className="flex gap-1.5 items-center">
                <span className="font-bold text-slate-800"><MathText math="\text{a.s.} \Longrightarrow P" /></span>
                <span className="text-slate-500 text-[9px]">(几乎处处 蕴含 依概率收敛)</span>
              </div>
              <div className="flex gap-1.5 items-center">
                <span className="font-bold text-slate-800"><MathText math="P \Longrightarrow d" /></span>
                <span className="text-slate-500 text-[9px]">(依概率收敛 蕴含 依分布收敛)</span>
              </div>
              <div className="bg-amber-50/75 border border-amber-200 text-[9.5px] p-2 rounded text-amber-805 text-amber-800 leading-normal font-sans">
                ⚠️ 反例：几乎处处与 $L^2$ (均方) 在一般情况下互不蕴含而单独成立！
              </div>
            </div>
          </div>
        </div>

        {/* Main Content & Visualization Display */}
        <div className="lg:col-span-3 space-y-6 flex flex-col justify-between">
          
          {/* Active explanation panel */}
          <div className="bg-slate-50/70 border border-slate-200 p-5 rounded-xl min-h-[170px]">
            <AnimatePresence mode="wait">
              {activeMode === 'almost-sure' && (
                <motion.div
                  key="almost-sure"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3 text-xs leading-relaxed"
                >
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-sm font-bold text-purple-700 font-mono">Almost Sure (a.s.) Convergence</span>
                    <span className="bg-purple-100 border border-purple-200 text-purple-700 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                      极强收敛性
                    </span>
                  </div>
                  <div className="bg-white p-2 border border-slate-150 rounded-lg shadow-xs">
                    <MathText math="P\left( \lim_{n \to \infty} X_n = X \right) = 1" block />
                  </div>
                  <p className="text-slate-600 leading-normal">
                    <strong className="text-slate-800">直观理解：</strong> <MathText text="随着 $n \to \infty$，几乎在所有的样本轨道（样本空间中的路径元素 $\omega$）中，伴随试验的步步推进，其对应的确定性实数列 $X_n(\omega)$ 全都毫无例外、永久收缩并贴合到极限点 $X(\omega)$（除却发生概率为 $0$ 的某些异常测度路径子集外）。" />
                  </p>
                  <p className="text-slate-600 leading-normal text-[11px]">
                    在下方图形监视器中，我们绘制了 4 条独立演化的混沌概率流向。观察当 $N$ 逐渐往右增加时，每一条彩色线最终都会在波动中被彻底吸合汇聚到 0 中线，不再发生中途叛逃。
                  </p>
                </motion.div>
              )}

              {activeMode === 'probability' && (
                <motion.div
                  key="probability"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3 text-xs leading-relaxed"
                >
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-sm font-bold text-blue-700 font-mono">Convergence in Probability (P)</span>
                    <span className="bg-blue-100 border border-blue-200 text-blue-700 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                      中等收敛性
                    </span>
                  </div>
                  <div className="bg-white p-2 border border-slate-150 rounded-lg shadow-xs">
                    <MathText math="\lim_{n \to \infty} P\left(|X_n - X| \ge \epsilon\right) = 0 \quad (\forall \epsilon > 0)" block />
                  </div>
                  <p className="text-slate-600 leading-normal">
                    <strong className="text-slate-800">直观理解：</strong> <MathText text="虽然在某固定步数 $n$ 与任意微小偏差 $\epsilon > 0$ 下，仍可能存在个别噪声粒子偶尔发生超偏离，但是随着试验项数 $n \to \infty$，落在 $\pm\epsilon$ 偏差带之外的粒子在整个样本群体中占据的整体概率测度值将确定性地收降趋零。" />
                  </p>
                  <p className="text-slate-600 leading-normal text-[11px]">
                    <strong className="text-slate-800">打字机脉冲序列反例 (Typewriter Sequence)：</strong> <MathText text="在区间 $[0,1]$ 上，定义一簇指示函数脉冲 $X_n = 1_{[a_n, b_n]}$，它们像机械打字键敲击一样在单位区间上移动，且宽度（发生测度/概率）在每大轮中递减直至归零。对于任意固定的单体路径，它在任意长时间流中都会遭遇无穷多次高度为 $1$ 的脉冲跳变（因此 $\text{a.s.}$ 收敛由于不能稳降而惨败）；但因为每次跳变事件发生的宽度区间体积逼近于 $0$，粒子偏离 $0$ 的发生概率在当前截面上趋于极限制 $0$，因而能完美满足依概率收敛。" />
                  </p>
                </motion.div>
              )}

              {activeMode === 'l2' && (
                <motion.div
                  key="l2"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3 text-xs leading-relaxed"
                >
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-sm font-bold text-cyan-700 font-mono">Convergence in Mean (L²)</span>
                    <span className="bg-cyan-100 border border-cyan-200 text-cyan-700 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                      平均能量收敛
                    </span>
                  </div>
                  <div className="bg-white p-2 border border-slate-150 rounded-lg shadow-xs">
                    <MathText math="\lim_{n \to \infty} E\left[|X_n - X|^2\right] = 0" block />
                  </div>
                  <p className="text-slate-600 leading-normal">
                    <strong className="text-slate-800">直观理解：</strong> <MathText text="全体粒子偏离期望值 $X$ 的期望平方均方差（即希尔伯特积分，也就是 $\mathcal{L}^2$ 全局能量泛函分布）最终彻底释出耗尽。由于平方项对非平衡偏离误差具有高阶放大律，这不仅强力压制了偏离带大部分粒子云的厚度，也决不允许极小测度范围的尾部粒子过度暴涨发散形成携带高能的异常冲击海啸。" />
                  </p>
                  <p className="text-slate-600 leading-normal text-[11px]">
                    在下方监视器里，我们绘制了在空间中迅速扁平化摊缩的方差波形。随着步数的递增，它的平均残差总能量积分（包络面积）正迅速跌向完全的静夜。
                  </p>
                </motion.div>
              )}

              {activeMode === 'distribution' && (
                <motion.div
                  key="distribution"
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  className="space-y-3 text-xs leading-relaxed"
                >
                  <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                    <span className="text-sm font-bold text-pink-700 font-mono">Convergence in Distribution (d)</span>
                    <span className="bg-pink-100 border border-pink-200 text-pink-700 px-2 py-0.5 rounded text-[10px] font-mono font-bold">
                      最弱一般收敛
                    </span>
                  </div>
                  <div className="bg-white p-2 border border-slate-150 rounded-lg shadow-xs">
                    <MathText math="\lim_{n \to \infty} F_n(x) = F(x) \quad (\text{对所有连续点 } x)" block />
                  </div>
                  <p className="text-slate-600 leading-normal">
                    <strong className="text-slate-800">直观理解：</strong> <MathText text="这是测度论中最为大度、最容易宽赦的弱收敛形式。它绝不奢求各采样粒子在具体的微观轨道序列或目标回归上表现得动作齐一，它只关心宏观直方分布的形态归宿。只要当 $n \to \infty$ 时，粒子群体构筑出来的概率累积阶梯也就是经验分位函数曲线 $F_n(x)$ 能够无缝缝合贴满经典极限积分函数 $F(x)$，依分布收敛即告成功。" />
                  </p>
                  <p className="text-slate-600 leading-normal text-[11px]">
                    <MathText text="在下方模拟器中，你可以直观查看红色经验分布折线 $F_n(x)$ 逼近黑色虚线高斯积分 $S$ 跃阶曲线的演化画面。体会粗糙阶梯在采样增多、方差消磨的双重律动下，是如何完美融入光滑理论分布曲线 $\Phi(x)$ 中的。" />
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Visualization rendering board */}
          <div className="bg-white border border-slate-200 p-5 rounded-xl relative h-72 overflow-hidden flex flex-col justify-between shadow-xs">
            <span className="text-[10px] text-slate-500 font-mono font-semibold block uppercase tracking-wider">
              💻 极限状态图形监视器 (Active Limit Simulator) — 演化阶 A_N (n = {nStep})
            </span>

            {/* Renderer switcher */}
            <div className="flex-1 mt-3 relative">
              {activeMode === 'almost-sure' && (
                <div className="absolute inset-0">
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {/* Bound dotted lines */}
                    <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(100,116,139,0.2)" strokeWidth="1" />
                    <line x1="0" y1="38" x2="100" y2="38" stroke="rgba(147,51,234,0.2)" strokeWidth="1" strokeDasharray="3 3" />
                    <line x1="0" y1="62" x2="100" y2="62" stroke="rgba(147,51,234,0.2)" strokeWidth="1" strokeDasharray="3 3" />
                    <text x="2" y="34" className="text-[7px] font-mono fill-purple-600 font-semibold">&pm;&epsilon; 收敛限界</text>
                    
                    {/* Paths */}
                    {[
                      { id: 1, seed: 15, color: '#8b5cf6' },
                      { id: 2, seed: 42, color: '#059669' },
                      { id: 3, seed: 78, color: '#e11d48' },
                      { id: 4, seed: 93, color: '#d97706' }
                    ].map((path) => {
                      const points: string[] = [];
                      const steps = 120;
                      for (let i = 0; i <= steps; i++) {
                        const x = (i / steps) * 100;
                        const factor = Math.exp(-i / (15 + (nStep * 0.8))); // tighter rate
                        const noise = Math.sin(i * path.seed * 0.12) * Math.cos(i * 1.4 + path.seed) * 38;
                        const y = 50 + noise * factor;
                        points.push(`${x},${y}`);
                      }
                      
                      return (
                        <polyline
                          key={path.id}
                          fill="none"
                          stroke={path.color}
                          strokeWidth="1.5"
                          points={points.join(' ')}
                          className="opacity-80 transition-all duration-300"
                        />
                      );
                    })}
                  </svg>
                  <div className="absolute bottom-1 right-2 text-[8.5px] font-mono text-slate-500 bg-white/90 px-1.5 py-0.5 rounded border border-slate-100 shadow-xs">
                    在几乎处处意义下，每一条单独的时间序列轨道终必稳稳贴合 0 带中线。
                  </div>
                </div>
              )}

              {activeMode === 'probability' && (
                <div className="absolute inset-0 flex flex-col justify-center px-4">
                  <div className="flex gap-2 justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-200 mb-3 shadow-xs">
                    <div className="flex items-center gap-1.5">
                      <ShieldAlert size={13} className="text-blue-600" />
                      <span className="text-[10px] text-slate-700 font-bold">
                        正在定位打字机移动脉冲 1_[start, start+width](x)
                      </span>
                    </div>

                    <div className="text-[10px] text-right font-mono font-bold text-blue-700">
                      波段跨度 (概率质量): {(getTypewriterPulse(nStep).width * 100).toFixed(1)}%
                    </div>
                  </div>

                  {(() => {
                    const params = getTypewriterPulse(nStep);
                    const steps = 120;
                    const visualPoints: string[] = [];
                    for (let i = 0; i <= steps; i++) {
                      const pos = i / steps;
                      let val = 10; 
                      if (pos >= params.start && pos <= (params.start + params.width)) {
                        val = 80; 
                      }
                      visualPoints.push(`${pos * 100},${100 - val}`);
                    }

                    return (
                      <div className="relative flex-1">
                        <div className="absolute inset-0 bg-slate-50 border border-slate-200 rounded-lg overflow-hidden shadow-inner">
                          <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                            <line x1="0" y1="90" x2="100" y2="90" stroke="rgba(15,23,42,0.1)" strokeWidth="1" />
                            <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(15,23,42,0.1)" strokeWidth="1" />
                            
                            {/* Wave block */}
                            <polyline
                              fill="rgba(37,99,235,0.08)"
                              stroke="#2563eb"
                              strokeWidth="2.2"
                              points={`0,90 ` + visualPoints.join(' ') + ` 100,90`}
                            />
                          </svg>

                          {/* Hover highlights */}
                          <div 
                            className="absolute bottom-0 top-0 border-x border-dashed border-blue-500/40 bg-blue-500/5 transition-all duration-300"
                            style={{
                              left: `${params.start * 100}%`,
                              width: `${params.width * 100}%`
                            }}
                          >
                            <span className="absolute top-2 left-2 text-[8px] font-mono text-blue-700 font-extrabold bg-white/90 border border-blue-250 px-1 py-0.5 rounded shadow-xs">
                              冲击高度 = 1.0
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <div className="text-[8px] text-slate-500 mt-2 leading-relaxed">
                    由于波形区间不停滑过任意实数点，轨迹在局部不停触及波峰 1，导致 $a.s.$ 无法收缩。然而其宽度（测度积分）在步进中衰退至 ${(getTypewriterPulse(nStep).width * 100).toFixed(1)}%，依概率安全收敛。
                  </div>
                </div>
              )}

              {activeMode === 'l2' && (
                <div className="absolute inset-0">
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    <line x1="0" y1="80" x2="100" y2="80" stroke="rgba(15,23,42,0.1)" strokeWidth="1" />
                    
                    {/* Normal density with shrinking variance */}
                    {(() => {
                      const pointsNormal: string[] = [];
                      const std = 22 * Math.exp(-nStep * 0.05); // shrinks beautifully
                      
                      for (let i = 0; i <= 100; i++) {
                        const x = i;
                        const diff = (x - 50) / (std || 0.1);
                        const exponent = -0.5 * Math.pow(diff, 2);
                        const density = (1 / ((std || 0.1) * Math.sqrt(2 * Math.PI))) * Math.exp(exponent) * 180;
                        
                        pointsNormal.push(`${x},${80 - Math.min(75, density)}`);
                      }

                      return (
                        <polyline
                          fill="rgba(8,145,178,0.08)"
                          stroke="#0891b2"
                          strokeWidth="2.5"
                          points={pointsNormal.join(' ')}
                          className="transition-all duration-300"
                        />
                      );
                    })()}
                  </svg>
                  <div className="absolute bottom-1 right-2 text-[8.5px] font-mono text-cyan-800 bg-cyan-50 border border-cyan-150 px-2 py-0.5 rounded shadow-xs">
                    势能包络平方积分（即 L² 测度方差能量）向横线迅速坍塌，耗散为完全沉寂。
                  </div>
                </div>
              )}

              {activeMode === 'distribution' && (
                <div className="absolute inset-0">
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {/* Target Standard CDF S-line (Slate grey) */}
                    {(() => {
                      const targetPoints: string[] = [];
                      for (let i = 0; i <= 100; i++) {
                        const x = i;
                        const normCDF = 1 / (1 + Math.exp(-0.08 * (x - 50)));
                        targetPoints.push(`${x},${100 - normCDF * 85 - 8}`);
                      }

                      return (
                        <polyline
                          fill="none"
                          stroke="#64748b"
                          strokeWidth="1.5"
                          strokeDasharray="3 3"
                          points={targetPoints.join(' ')}
                          className="opacity-70"
                        />
                      );
                    })()}

                    {/* Simulating empirical step CDF for current nStep (Rose colorful staircase) */}
                    {(() => {
                      const stepPoints: string[] = [];
                      const numStepsStr = Math.max(3, Math.floor(nStep / 1.6));
                      
                      for (let j = 0; j <= numStepsStr; j++) {
                        const cellX = (j / numStepsStr) * 100;
                        const approxValue = 1 / (1 + Math.exp(-0.08 * (cellX - 50)));
                        const nextCellX = ((j + 1) / numStepsStr) * 100;
                        
                        stepPoints.push(`${cellX},${100 - approxValue * 85 - 8}`);
                        stepPoints.push(`${nextCellX},${100 - approxValue * 85 - 8}`);
                      }

                      return (
                        <polyline
                          fill="none"
                          stroke="#e11d48"
                          strokeWidth="2.2"
                          points={stepPoints.join(' ')}
                          className="transition-all duration-300"
                        />
                      );
                    })()}
                  </svg>
                  <div className="absolute bottom-1 right-2 text-[9px] text-slate-500 bg-white/95 px-2 py-1 rounded border border-slate-150 shadow-xs flex items-center gap-1.5 whitespace-nowrap">
                    <span className="inline-block w-2.5 h-0.5 bg-rose-600" />
                    <span>经验累积阶梯 <MathText math="F_n(x)" /> 逐渐逼近</span>
                    <span className="inline-block w-2.5 h-0.5 bg-slate-400 border-t border-dashed" />
                    <span>高斯理想累积曲线 <MathText math="\Phi(x)" /></span>
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
