/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Play, RotateCcw, HelpCircle, Flame, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import MathText from './MathText';

type BaseDistribution = 'uniform' | 'exponential' | 'bernoulli' | 'bimodal';

export default function CltTheater() {
  const [baseDist, setBaseDist] = useState<BaseDistribution>('uniform');
  const [nTerms, setNTerms] = useState<number>(5); // n random variables summed
  const [numIterations, setNumIterations] = useState<number>(2500); // sample count
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [sampledMeans, setSampledMeans] = useState<number[]>([]);
  
  // Real-time statistics
  const [stats, setStats] = useState({
    mean: 0,
    stdDev: 0,
    skewness: 0,
    kurtosis: 0
  });

  const getSampleFromBase = (type: BaseDistribution): number => {
    switch (type) {
      case 'uniform':
        return Math.random(); // range [0, 1], Mean=0.5, Var=1/12
      case 'exponential':
        return -Math.log(1 - Math.random()); //lambda=1, Mean=1, Var=1
      case 'bernoulli':
        return Math.random() < 0.3 ? 1 : 0; // p=0.3, Mean=0.3, Var=0.21
      case 'bimodal':
        // 50% chance of coming from Normal(0.25, 0.08) and 50% from Normal(0.75, 0.08)
        if (Math.random() < 0.5) {
          const u1 = Math.random() || 0.0001;
          const u2 = Math.random() || 0.0001;
          const stdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
          return Math.max(0, Math.min(1, 0.2 + stdNormal * 0.08));
        } else {
          const u1 = Math.random() || 0.0001;
          const u2 = Math.random() || 0.0001;
          const stdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
          return Math.max(0, Math.min(1, 0.8 + stdNormal * 0.08));
        }
    }
  };

  const runCLTSimulation = () => {
    setIsRunning(true);
    
    // Simulate drawing `numIterations` samples
    setTimeout(() => {
      const means: number[] = [];
      for (let i = 0; i < numIterations; i++) {
        let sum = 0;
        for (let j = 0; j < nTerms; j++) {
          sum += getSampleFromBase(baseDist);
        }
        means.push(sum / nTerms);
      }

      setSampledMeans(means);

      // Compute details
      const count = means.length;
      const mean = means.reduce((a, b) => a + b, 0) / count;
      
      const variance = means.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0) / count;
      const stdDev = Math.sqrt(variance);

      // Skewness and Kurtosis
      let m3 = 0;
      let m4 = 0;
      for (let i = 0; i < count; i++) {
        const diff = means[i] - mean;
        m3 += Math.pow(diff, 3);
        m4 += Math.pow(diff, 4);
      }
      m3 /= count;
      m4 /= count;

      const skewness = stdDev > 0 ? m3 / Math.pow(stdDev, 3) : 0;
      const kurtosis = stdDev > 0 ? m4 / Math.pow(stdDev, 4) : 3;

      setStats({
        mean,
        stdDev,
        skewness,
        kurtosis
      });
      setIsRunning(false);
    }, 300);
  };

  useEffect(() => {
    runCLTSimulation();
  }, [baseDist, nTerms, numIterations]);

  // Generate 40 bins for the histograms
  const numBins = 40;
  const bins = Array(numBins).fill(0);
  
  // Find min and max for rendering
  let minLimit = 0;
  let maxLimit = 1;
  if (baseDist === 'exponential') {
    maxLimit = 3.5;
  }

  sampledMeans.forEach(val => {
    const fraction = (val - minLimit) / (maxLimit - minLimit);
    const binIdx = Math.max(0, Math.min(numBins - 1, Math.floor(fraction * numBins)));
    bins[binIdx]++;
  });

  const maxBinCount = Math.max(1, ...bins);

  // Generate ideal Gaussian overlay path
  // Standard Normal formula: f(x) = (1 / (sigma * sqrt(2*pi))) * exp( -0.5 * ((x-mu)/sigma)^2 )
  const generateGaussianPath = (): string => {
    if (stats.stdDev === 0) return '';
    const points: string[] = [];
    const stepX = 100 / numBins;

    for (let i = 0; i < numBins; i++) {
      const pct = (i + 0.5) / numBins;
      const xVal = minLimit + pct * (maxLimit - minLimit);
      
      // Compute gaussian density
      const exponent = -0.5 * Math.pow((xVal - stats.mean) / stats.stdDev, 2);
      const density = (1 / (stats.stdDev * Math.sqrt(2 * Math.PI))) * Math.exp(exponent);
      
      // We scale Y relative to the histogram bars
      // Area of histogram should equal the continuous PDF. 
      // Approximate empirical mapping:
      const binWidth = (maxLimit - minLimit) / numBins;
      const expectedCount = density * numIterations * binWidth;
      
      const scaledY = Math.min(95, (expectedCount / maxBinCount) * 85);
      const drawX = pct * 100;
      const drawY = 95 - scaledY;
      points.push(`${drawX},${drawY}`);
    }
    return points.join(' ');
  };

  return (
    <div className="bg-white border border-slate-250/90 rounded-2xl p-6 shadow-md shadow-slate-100 relative overflow-hidden" id="clt-theater">
      {/* Background visual detail */}
      <div className="absolute inset-0 grid grid-cols-12 grid-rows-6 opacity-[0.015] pointer-events-none">
        {Array.from({ length: 72 }).map((_, i) => (
          <div key={i} className="border-r border-b border-slate-300" />
        ))}
      </div>

      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6 border-b border-slate-200/80 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2.5">
            中心极限定理剧场 (Central Limit Theater)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            任一独立同分布的随机变量其均值之和，不论初始为何等混乱偏态，极限终将变化为对称的“高斯正态流线”。
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={runCLTSimulation}
            disabled={isRunning}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
            id="btn-clt-simulate"
          >
            <Play size={13} fill="currentColor" />
            {isRunning ? '拟合中...' : '重新采样拟合'}
          </button>
          <button
            onClick={() => {
              setNTerms(5);
              setBaseDist('uniform');
              setNumIterations(2500);
            }}
            className="border border-slate-200 text-slate-700 hover:bg-slate-50 px-3 py-2 rounded-xl text-xs font-semibold bg-white transition cursor-pointer"
            id="btn-clt-reset"
          >
            <RotateCcw size={13} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 relative z-10">
        
        {/* Main Controls Panel */}
        <div className="bg-slate-50/70 border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-6">
          <div className="space-y-5">
            {/* 1. Base Distributions Selection */}
            <div>
              <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-500 block mb-2.5">
                1. 初始形态选择
              </span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'uniform', label: '均匀 (Uniform)' },
                  { id: 'exponential', label: '偏态 (Exponential)' },
                  { id: 'bernoulli', label: '双态 (Bernoulli)' },
                  { id: 'bimodal', label: '双峰 (Bimodal)' },
                ].map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setBaseDist(item.id as BaseDistribution)}
                    className={`py-2 px-1 text-[11px] rounded-lg border text-center font-bold transition cursor-pointer ${
                      baseDist === item.id
                        ? 'bg-emerald-55/70 border-emerald-500 text-emerald-800 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                这些是被叠加的物理源分布：均匀（各处相等）、偏态（指数分布单向递减）、双态（硬币0-1状态）、双峰（两个极端不相干核心）。
              </p>
            </div>

            {/* 2. Number of variables added $n$ */}
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-2.5">
                <span>2. 叠加极限阶数 (<MathText math="n" />)</span>
                <span className="text-emerald-800 font-mono font-bold text-xs bg-emerald-50 px-2 py-0.5 rounded border border-emerald-220">
                  {nTerms} 个分布
                </span>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="1"
                  max="40"
                  value={nTerms}
                  onChange={(e) => setNTerms(parseInt(e.target.value))}
                  className="flex-1 accent-emerald-600 bg-slate-200 h-1 rounded"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                <MathText text="$n$ 代表每次试验我们取多少个该分布随机抽样的「算术平均数」。当 $n$ 越大，所得均值分布将以 $1/\sqrt{n}$ 速率急速收敛为标准正态。" />
              </p>
            </div>

            {/* 3. Number of iterations (sample sizes) */}
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase tracking-wider font-extrabold text-slate-500 mb-2.5">
                <span>3. 试验投掷样本数 (M)</span>
                <span className="text-slate-800 font-mono font-bold text-xs bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                  {numIterations} 次
                </span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[1000, 2500, 5000].map((count) => (
                  <button
                    key={count}
                    onClick={() => setNumIterations(count)}
                    className={`py-1 rounded text-xs font-mono font-bold transition cursor-pointer ${
                      numIterations === count
                        ? 'bg-slate-800 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Statistics details card */}
          <div className="bg-white border border-slate-200 p-3 rounded-lg space-y-2 font-mono text-[10px] shadow-xs">
            <div className="text-[10px] text-slate-500 font-sans tracking-wider font-bold uppercase border-b border-slate-150 pb-1 mb-1">
              高斯特征映射指标 (Stats)
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 flex items-center gap-1">平均数 <MathText math="\mu" />:</span>
              <span className="text-slate-800 font-bold">{stats.mean.toFixed(4)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500 flex items-center gap-1">标准差 <MathText math="\sigma" />:</span>
              <span className="text-emerald-700 font-bold">{stats.stdDev.toFixed(4)}</span>
            </div>
            <div className="flex justify-between" title="偏度：衡量不对称性，正态应接近0">
              <span className="text-slate-500">偏度 (Skewness):</span>
              <span className={`font-bold ${Math.abs(stats.skewness) < 0.15 ? 'text-emerald-600 animate-pulse' : 'text-amber-600'}`}>
                {stats.skewness.toFixed(3)}
              </span>
            </div>
            <div className="flex justify-between" title="峰度：衡量尾部厚度，标准正态应接近3.0">
              <span className="text-slate-500">峰度 (Kurtosis):</span>
              <span className={`font-bold ${Math.abs(stats.kurtosis - 3) < 0.3 ? 'text-emerald-600 animate-pulse' : 'text-blue-600'}`}>
                {stats.kurtosis.toFixed(3)}
              </span>
            </div>
          </div>
        </div>

        {/* Big Chart Display Port (3 cols) */}
        <div className="lg:col-span-3 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-[10.5px] text-emerald-700 tracking-widest uppercase font-extrabold flex items-center gap-1.5">
                Convergence in Distribution (<MathText math="n \to \infty" />)
              </p>
              <h3 className="text-sm text-slate-800 font-semibold mt-1 font-sans">
                {nTerms === 1 
                  ? 'Chaos reigns. The bare primitive shape has no symmetry.' 
                  : nTerms <= 4 
                    ? 'Transition state. The corners are folding inwards...'
                    : 'From chaos, sublime order emerges.'}
              </h3>
            </div>
            
            <div className="bg-white border border-slate-200 rounded-lg px-2.5 py-1 text-right text-[10px] flex items-center gap-2 shadow-xs">
              <span className="text-slate-500">CLT Identity:</span>
              <span className="text-emerald-700 font-bold ml-1">
                <MathText math="Y_n \sim \mathcal{N}\left(\mu, \frac{\sigma^2}{n}\right)" />
              </span>
            </div>
          </div>

          {/* Histogram + Ideal Curve Graph */}
          <div className="relative flex-1 min-h-[220px] bg-white border border-slate-200 rounded-lg p-4 flex items-end justify-center shadow-inner">
            
            {/* Histogram Bars */}
            <div className="w-full h-full flex items-end justify-between gap-[2px] z-10 select-none">
              {bins.map((val, idx) => {
                const percentage = (val / maxBinCount) * 100;
                // Determine color opacity based on proximity to center mu
                const pct = idx / numBins;
                const distToCenter = Math.abs(pct - 0.5);
                const opacityClass = distToCenter < 0.1 
                  ? 'bg-emerald-600' 
                  : distToCenter < 0.25 
                    ? 'bg-emerald-500' 
                    : 'bg-emerald-450';

                return (
                  <div key={idx} className="group relative w-full flex flex-col justify-end h-full">
                    {/* Tooltip on hover */}
                    <div className="absolute -top-7 left-1/2 -translate-x-1/2 hidden group-hover:block bg-slate-900 border border-slate-850 text-[9px] font-mono text-white px-1.5 py-0.5 rounded pointer-events-none z-35 whitespace-nowrap shadow-md">
                      X={(minLimit + (idx / numBins) * (maxLimit - minLimit)).toFixed(2)}, c={val}
                    </div>
                    {/* Bar */}
                    <motion.div
                      animate={{ height: `${percentage * 0.95}%` }}
                      transition={{ type: 'spring', stiffness: 120, damping: 15 }}
                      className={`w-full rounded-t-[1.5px] hover:bg-emerald-400 transition-colors ${opacityClass}`}
                    />
                  </div>
                );
              })}
            </div>

            {/* SVG Gaussian curve overlay */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-20" viewBox="0 0 100 100" preserveAspectRatio="none">
              {sampledMeans.length > 0 && stats.stdDev > 0 && (
                <polyline
                  fill="none"
                  stroke="#059669"
                  strokeWidth="2.5"
                  strokeDasharray="1.5 1"
                  points={generateGaussianPath()}
                  className="transition-all duration-300"
                />
              )}
            </svg>

            {/* Grid Y Line representing Mu */}
              <div 
                className="absolute top-0 bottom-0 border-l border-emerald-500/20 px-1 pointer-events-none z-15"
                style={{
                  left: `${((stats.mean - minLimit) / (maxLimit - minLimit)) * 100}%`
                }}
              >
                <div className="absolute top-2 -left-4 text-[8.5px] text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-1 py-0.5 rounded flex items-center gap-0.5 whitespace-nowrap">
                  <MathText math="\mu" /> Mean
                </div>
              </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center text-[10.5px] text-slate-500 leading-relaxed gap-3">
            <span className="flex items-start gap-1.5">
              <Layers size={13} className="text-slate-400 font-bold shrink-0 mt-0.5" />
              <span>
                <strong>定理小释：</strong>
                <MathText text="林德贝格-列维中心极限定理（Lindeberg-Lévy CLT）：对于任意独立同分布（I.I.D.）具有有限数学期望 $\mu$ 和方差 $\sigma^2 > 0$ 的随机变量序列 $X_1, X_2, \dots, X_n$，当试验次数 $n$ 趋于无穷时，其样本均值 $\bar{X}_n = \frac{1}{n}\sum_{i=1}^n X_i$ 的概率极限分布会渐近契合到标准高斯正态分布 $\mathcal{X}_n \xrightarrow{d} \mathcal{N}\left(\mu, \frac{\sigma^2}{n}\right)$。无论原始个体的分布图形有多不对称或奇形怪状，只要 $n$ 递增，均值的直方分布（连同偏度偏斜度）都会完美对称去角，化为钟形曲面。" />
              </span>
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
