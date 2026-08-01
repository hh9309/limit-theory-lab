/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Plus, HelpCircle, TrendingUp, Compass, Hash, RefreshCcw } from 'lucide-react';
import { motion } from 'motion/react';
import MathText from './MathText';

type SimulationType = 'dice' | 'walk' | 'bernoulli' | 'markov';

interface WalkerPath {
  id: number;
  steps: number[];
  color: string;
}

// Markov states helper
type MarkovState = 0 | 1 | 2; // A (Sunny), B (Cloudy), C (Rainy)

export default function Playground() {
  const [mode, setMode] = useState<SimulationType>('dice');
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(5); // 1 = slow, 50 = fast

  // Mode 1: Dice Roll States
  const [diceRolls, setDiceRolls] = useState<number[]>([]);
  const [diceCounts, setDiceCounts] = useState<number[]>([0, 0, 0, 0, 0, 0]);
  const [runningMean, setRunningMean] = useState<number[]>([]);
  const [lastDice, setLastDice] = useState<number>(1);

  // Mode 2: Random Walk States
  const [walkers, setWalkers] = useState<WalkerPath[]>([]);
  const [walkProbability, setWalkProbability] = useState<number>(0.5); // Prob of +1
  const [walkStepsCount, setWalkStepsCount] = useState<number>(0);

  // Mode 3: Bernoulli States
  const [bernoulliTrials, setBernoulliTrials] = useState<boolean[]>([]);
  const [bernoulliProb, setBernoulliProb] = useState<number>(0.5);
  const [bernoulliSuccessCount, setBernoulliSuccessCount] = useState<number>(0);

  // Mode 4: Markov Chain States
  // 3x3 Transition Matrix: P[from][to]
  // Node A (Sunny), B (Cloudy), C (Rainy)
  const [matrix, setMatrix] = useState<number[][]>([
    [0.7, 0.2, 0.1], // A transitions to [A, B, C]
    [0.3, 0.4, 0.3], // B transitions to [A, B, C]
    [0.2, 0.3, 0.5]  // C transitions to [A, B, C]
  ]);
  const [particles, setParticles] = useState<MarkovState[]>([]);
  const [markovStep, setMarkovStep] = useState<number>(0);
  const [historyFractions, setHistoryFractions] = useState<Array<{ a: number; b: number; c: number }>>([]);

  const colors = [
    '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
    '#EC4899', '#14B8A6', '#F43F5E', '#06B6D4', '#84CC16'
  ];

  // Initialize
  const resetAll = () => {
    setIsRunning(false);
    
    // Dice reset
    setDiceRolls([]);
    setDiceCounts([0, 0, 0, 0, 0, 0]);
    setRunningMean([]);
    setLastDice(1);
    
    // Walk reset
    const initialWalkers = Array.from({ length: 6 }, (_, i) => ({
      id: i,
      steps: [0],
      color: colors[i % colors.length]
    }));
    setWalkers(initialWalkers);
    setWalkStepsCount(0);

    // Bernoulli reset
    setBernoulliTrials([]);
    setBernoulliSuccessCount(0);

    // Markov reset: 600 particles, starting 100% in state A (Sunny)
    const initialParticles = Array(600).fill(0) as MarkovState[];
    setParticles(initialParticles);
    setMarkovStep(0);
    setHistoryFractions([{ a: 1, b: 0, c: 0 }]);
  };

  useEffect(() => {
    resetAll();
  }, [mode]);

  // Adjust sliders to gracefully maintain 1.0 total matrix row sums
  const handleMatrixCellChange = (rowIdx: number, colIdx: number, val: number) => {
    setMatrix(prev => {
      const row = [...prev[rowIdx]];
      row[colIdx] = val;
      
      // Re-normalize other cells in row to sum to (1.0 - val)
      const otherIdxs = [0, 1, 2].filter(idx => idx !== colIdx);
      const currentOtherSum = row[otherIdxs[0]] + row[otherIdxs[1]];
      
      const targetSum = 1.0 - val;
      if (currentOtherSum > 0) {
        row[otherIdxs[0]] = parseFloat(((row[otherIdxs[0]] / currentOtherSum) * targetSum).toFixed(2));
        row[otherIdxs[1]] = parseFloat((targetSum - row[otherIdxs[0]]).toFixed(2));
      } else {
        row[otherIdxs[0]] = parseFloat((targetSum / 2).toFixed(2));
        row[otherIdxs[1]] = parseFloat((targetSum / 2).toFixed(2));
      }

      const copy = prev.map((r, ri) => ri === rowIdx ? row : r);
      return copy;
    });
  };

  // Step Markov particles
  const stepMarkovParticles = () => {
    setParticles(prevParticles => {
      const nextParticles = prevParticles.map(state => {
        const rowProb = matrix[state];
        const rand = Math.random();
        if (rand < rowProb[0]) return 0;
        if (rand < rowProb[0] + rowProb[1]) return 1;
        return 2;
      });

      // Count proportions
      let countA = 0, countB = 0, countC = 0;
      nextParticles.forEach(p => {
        if (p === 0) countA++;
        else if (p === 1) countB++;
        else countC++;
      });
      const total = nextParticles.length;

      setHistoryFractions(prev => {
        const nextHist = [...prev, { a: countA / total, b: countB / total, c: countC / total }];
        if (nextHist.length > 120) {
          nextHist.shift(); // keep graph clean
        }
        return nextHist;
      });

      return nextParticles;
    });
    setMarkovStep(prev => prev + 1);
  };

  // Handle simulations in interval
  useEffect(() => {
    if (!isRunning) return;

    let timer: NodeJS.Timeout;
    const runStep = () => {
      const batchSize = Math.max(1, Math.floor(speed * 0.4));

      if (mode === 'dice') {
        setDiceRolls(prevRolls => {
          let currentRolls = [...prevRolls];
          let currentCounts = [...diceCounts];
          let currentRunningMean = [...runningMean];
          let lastVal = 1;

          for (let i = 0; i < batchSize; i++) {
            lastVal = Math.floor(Math.random() * 6) + 1;
            currentRolls.push(lastVal);
            currentCounts[lastVal - 1]++;
            
            const prevSum = currentRunningMean.length > 0 
              ? currentRunningMean[currentRunningMean.length - 1] * currentRunningMean.length 
              : 0;
            const newMean = (prevSum + lastVal) / (currentRunningMean.length + 1);
            currentRunningMean.push(newMean);
          }

          setDiceCounts(currentCounts);
          setRunningMean(currentRunningMean);
          setLastDice(lastVal);
          return currentRolls;
        });
      } 
      else if (mode === 'walk') {
        const maxSteps = 100;
        setWalkStepsCount(prev => {
          if (prev >= maxSteps) {
            setIsRunning(false);
            return prev;
          }
          setWalkers(prevWalkers => {
            return prevWalkers.map(walker => {
              const currentPos = walker.steps[walker.steps.length - 1];
              const move = Math.random() < walkProbability ? 1 : -1;
              return {
                ...walker,
                steps: [...walker.steps, currentPos + move]
              };
            });
          });
          return prev + 1;
        });
      } 
      else if (mode === 'bernoulli') {
        setBernoulliTrials(prev => {
          const newTrials = [...prev];
          let success = bernoulliSuccessCount;

          for (let i = 0; i < batchSize; i++) {
            const isSuccess = Math.random() < bernoulliProb;
            newTrials.push(isSuccess);
            if (isSuccess) success++;
          }
          setBernoulliSuccessCount(success);
          return newTrials;
        });
      }
      else if (mode === 'markov') {
        stepMarkovParticles();
      }

      timer = setTimeout(runStep, Math.max(20, 300 - speed * 8));
    };

    timer = setTimeout(runStep, 100);
    return () => clearTimeout(timer);
  }, [isRunning, mode, speed, walkProbability, bernoulliProb, diceCounts, runningMean, bernoulliSuccessCount, matrix]);

  const addSingleWalkPoint = () => {
    setWalkers(prev => prev.map(walker => {
      const currentPos = walker.steps[walker.steps.length - 1];
      const move = Math.random() < walkProbability ? 1 : -1;
      return {
        ...walker,
        steps: [...walker.steps, currentPos + move]
      };
    }));
    setWalkStepsCount(prev => prev + 1);
  };

  const addSingleTrial = () => {
    if (mode === 'dice') {
      const roll = Math.floor(Math.random() * 6) + 1;
      setDiceRolls(prev => [...prev, roll]);
      setLastDice(roll);
      setDiceCounts(prev => {
        const copy = [...prev];
        copy[roll - 1]++;
        return copy;
      });
      setRunningMean(prev => {
        const prevSum = prev.length > 0 ? prev[prev.length - 1] * prev.length : 0;
        return [...prev, (prevSum + roll) / (prev.length + 1)];
      });
    } else if (mode === 'bernoulli') {
      const isSuccess = Math.random() < bernoulliProb;
      setBernoulliTrials(prev => [...prev, isSuccess]);
      if (isSuccess) {
        setBernoulliSuccessCount(prev => prev + 1);
      }
    } else if (mode === 'markov') {
      stepMarkovParticles();
    }
  };

  // Estimate theoretical stationary vector using power iteration limit of matrix
  const getStationaryEstimates = () => {
    let p = [0.33, 0.33, 0.33];
    // Iterating 20 times is normally enough for convergence
    for (let i = 0; i < 25; i++) {
      const next = [0, 0, 0];
      next[0] = p[0] * matrix[0][0] + p[1] * matrix[1][0] + p[2] * matrix[2][0];
      next[1] = p[0] * matrix[0][1] + p[1] * matrix[1][1] + p[2] * matrix[2][1];
      next[2] = p[0] * matrix[0][2] + p[1] * matrix[1][2] + p[2] * matrix[2][2];
      p = next;
    }
    return p;
  };

  const piEst = getStationaryEstimates();

  return (
    <div className="bg-white border border-slate-250/90 rounded-2xl p-6 shadow-md shadow-slate-100 relative" id="random-playground">
      {/* Simulation Selector Tab */}
      <div className="flex border-b border-slate-200 mb-6 gap-2" id="sim-tabs">
        {[
          { id: 'dice', label: '掷骰大数实验 (Dice Law)', icon: <Hash size={14} /> },
          { id: 'walk', label: '一维粒子随机游走 (Walk)', icon: <Compass size={14} /> },
          { id: 'bernoulli', label: '单摆硬币伯努利 (Bernoulli)', icon: <TrendingUp size={14} /> },
          { id: 'markov', label: '马尔可夫稳态极限 (Markov Limit)', icon: <RefreshCcw size={14} /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setMode(tab.id as SimulationType)}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-t-xl transition-all border-b-2 cursor-pointer ${
              mode === tab.id
                ? 'border-emerald-600 text-emerald-600 bg-emerald-50/50 font-bold'
                : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50'
            }`}
            id={`btn-tab-${tab.id}`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Settings and Controls */}
        <div className="bg-slate-55/60 border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2.5 mb-3">
              <span>实验控制器</span>
              <span className="text-[10px] tracking-widest font-mono px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-250 uppercase font-bold">
                Level 1
              </span>
            </h3>
            
            {/* Context Explanations */}
            <p className="text-[11px] text-slate-650 leading-relaxed mb-6">
              {mode === 'dice' && <MathText text="掷骰中每次结果相互独立。观察随着抛掷次数累积增加，各个点数平均出现的频率如何绝对重归对称的理论概率 $1/6 \approx 16.67\%$，整体样本算术均值如何极致贴合在中值线 $3.5$。" />}
              {mode === 'walk' && <MathText text="一维对称与有偏随机游走是布朗波动微积分学以及马尔可夫链的微观阶梯。你可以直观看到六条测试粒子是否在给定的转移偏振率 $p$ 限下，大步漂移离散开来。" />}
              {mode === 'bernoulli' && <MathText text="单次伯努利抽样是二项博弈与几何分布学说的根基。通过调整触发阈值比 $p$，精确见证历史累计成功占比在数千次不懈投射后，是如何精准无差地归顺收拢于设定的数学概率中的。" />}
              {mode === 'markov' && <MathText text="马尔可夫随机链是由具有时间马尔可夫转移矩阵 $P$ 唯一支配的迭代状态演进。只要系统满足遍历可约性，系统任何起点的初始粒子云最终在时间极限中都必将渐近收敛到确凿唯一的平稳极限概率向量 $\pi$。" />}
            </p>

            {/* Config Widgets */}
            {mode === 'walk' && (
              <div className="mb-6 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-slate-600 font-medium">向右偏离概率 $p$</label>
                  <span className="text-emerald-700 font-mono font-bold">{(walkProbability * 100).toFixed(0)}%</span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-[10px] text-slate-450 font-mono">左(0)</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={walkProbability}
                    onChange={(e) => {
                      setWalkProbability(parseFloat(e.target.value));
                      resetAll();
                    }}
                    className="flex-1 accent-emerald-600 bg-slate-200 h-1 rounded"
                  />
                  <span className="text-[10px] text-slate-450 font-mono">右(1)</span>
                </div>
              </div>
            )}

            {mode === 'bernoulli' && (
              <div className="mb-6 space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <label className="text-slate-600 font-medium">硬币向上设定率 $p$</label>
                  <span className="text-emerald-700 font-mono font-bold">{(bernoulliProb * 100).toFixed(0)}%</span>
                </div>
                <div className="flex gap-2 items-center">
                  <span className="text-[10px] text-slate-450">0%</span>
                  <input
                    type="range"
                    min="0.05"
                    max="0.95"
                    step="0.01"
                    value={bernoulliProb}
                    onChange={(e) => {
                      setBernoulliProb(parseFloat(e.target.value));
                      resetAll();
                    }}
                    className="flex-1 accent-emerald-600 bg-slate-200 h-1 rounded"
                  />
                  <span className="text-[10px] text-slate-450">100%</span>
                </div>
              </div>
            )}

            {mode === 'markov' && (
              <div className="mb-6 space-y-4">
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest block border-b border-slate-200 pb-1">
                  微调转移矩阵值 (Row Sum = 1.0)
                </span>
                
                {/* 3 Transition inputs */}
                {[
                  { idx: 0, label: "A (晴天 ➔ A, B)", val1: matrix[0][0], val2: matrix[0][1], name: "Sunny" },
                  { idx: 1, label: "B (阴天 ➔ B, C)", val1: matrix[1][1], val2: matrix[1][2], name: "Cloudy" },
                  { idx: 2, label: "C (雨天 ➔ C, A)", val1: matrix[2][2], val2: matrix[2][0], name: "Rainy" }
                ].map((rowObj) => (
                  <div key={rowObj.idx} className="bg-slate-100 p-2.5 rounded border border-slate-200/80 space-y-1.5 text-[11px]">
                    <div className="text-slate-700 font-bold">{rowObj.label}</div>
                    
                    {/* Slider 1 */}
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[10px] text-slate-455 shrink-0">自转 P:</span>
                      <input
                        type="range"
                        min="0"
                        max="0.8"
                        step="0.05"
                        value={rowObj.idx === 0 ? matrix[0][0] : rowObj.idx === 1 ? matrix[1][1] : matrix[2][2]}
                        onChange={(e) => {
                          const v = parseFloat(e.target.value);
                          if (rowObj.idx === 0) handleMatrixCellChange(0, 0, v);
                          else if (rowObj.idx === 1) handleMatrixCellChange(1, 1, v);
                          else handleMatrixCellChange(2, 2, v);
                        }}
                        className="flex-1 accent-emerald-600 h-1"
                      />
                      <span className="text-[10px] font-mono font-bold text-emerald-700">
                        {rowObj.idx === 0 ? matrix[0][0] : rowObj.idx === 1 ? matrix[1][1] : matrix[2][2]}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Speed controller */}
            <div className="mb-6 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <label className="text-slate-600 font-medium">仿真演算速率</label>
                <span className="text-amber-800 font-mono text-[10px] bg-amber-100 px-1.5 py-0.5 rounded">
                  {speed === 1 ? '慢速单步' : `${speed} 步/轮`}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={speed}
                onChange={(e) => setSpeed(parseInt(e.target.value))}
                className="w-full accent-amber-600 bg-slate-200 h-1.5 rounded"
              />
            </div>
          </div>

          <div className="space-y-3">
            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => setIsRunning(!isRunning)}
                className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition duration-200 cursor-pointer ${
                  isRunning 
                    ? 'bg-amber-100 text-amber-850 hover:bg-amber-200 border border-amber-300 shadow-sm' 
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm shadow-emerald-600/10'
                }`}
                id="btn-play-pause"
              >
                {isRunning ? <Pause size={14} /> : <Play size={14} fill="currentColor" />}
                {isRunning ? '暂停仿真' : '开始自动仿真'}
              </button>

              <button
                onClick={resetAll}
                className="p-3 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 rounded-xl transition cursor-pointer"
                id="btn-reset"
                title="重置"
              >
                <RotateCcw size={14} />
              </button>
            </div>

            {/* Single Step button */}
            {!isRunning && (
              <button
                onClick={mode === 'walk' ? addSingleWalkPoint : addSingleTrial}
                className="w-full py-2.5 px-4 bg-white border border-slate-200 hover:bg-slate-50 text-[11px] text-slate-600 rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
                id="btn-single-step"
              >
                <Plus size={13} />
                单步步进演算 (+1)
              </button>
            )}

            {/* Quick Stats Panel */}
            <div className="border border-slate-200 rounded-xl p-3.5 bg-white text-[10px] text-slate-600 space-y-1.5 font-mono">
              <div className="text-[9px] text-slate-400 uppercase tracking-widest font-sans border-b border-slate-100 pb-1 mb-1 font-bold">
                试验核心统计参数 (Parameters)
              </div>
              <div className="flex justify-between">
                <span>采样总数 N:</span>
                <span className="text-white font-bold">
                  {mode === 'dice' ? diceRolls.length : mode === 'walk' ? walkStepsCount : mode === 'bernoulli' ? bernoulliTrials.length : markovStep}
                </span>
              </div>
              
              {mode === 'dice' && (
                <div className="flex justify-between">
                  <span>当前的样本均值:</span>
                  <span className="text-emerald-400 font-bold">
                    {diceRolls.length > 0 ? (diceRolls.reduce((a, b) => a + b, 0) / diceRolls.length).toFixed(4) : '0.0000'}
                  </span>
                </div>
              )}
              
              {mode === 'walk' && (
                <>
                  <div className="flex justify-between">
                    <span>游走分子数量:</span>
                    <span className="text-teal-400 font-bold">{walkers.length} 个轨迹</span>
                  </div>
                  <div className="flex justify-between">
                    <span>粒子波动范围:</span>
                    <span className="text-white">
                      [{Math.min(...walkers.flatMap(w => w.steps))}, {Math.max(...walkers.flatMap(w => w.steps))}]
                    </span>
                  </div>
                </>
              )}

              {mode === 'bernoulli' && (
                <div className="flex justify-between">
                  <span>成功频率占比:</span>
                  <span className="text-emerald-400 font-bold">
                    {bernoulliTrials.length > 0 ? `${(bernoulliSuccessCount / bernoulliTrials.length * 100).toFixed(2)}%` : '0.0%'}
                  </span>
                </div>
              )}

              {mode === 'markov' && (
                <>
                  <div className="flex justify-between">
                    <span>晴天比例 πA:</span>
                    <span className="text-blue-400 font-bold">
                      {historyFractions.length > 0 ? `${(historyFractions[historyFractions.length - 1].a * 100).toFixed(1)}%` : '0%'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>阴天比例 πB:</span>
                    <span className="text-green-400 font-bold">
                      {historyFractions.length > 0 ? `${(historyFractions[historyFractions.length - 1].b * 100).toFixed(1)}%` : '0%'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>雨天比例 πC:</span>
                    <span className="text-yellow-400 font-bold">
                      {historyFractions.length > 0 ? `${(historyFractions[historyFractions.length - 1].c * 100).toFixed(1)}%` : '0%'}
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Columns: Main Visual Screen (span 2) */}
        <div className="lg:col-span-2 bg-slate-50 rounded-xl border border-slate-200 p-5 flex flex-col justify-between min-h-[440px]">
          
          <div className="flex justify-between items-center mb-4 border-b border-slate-200 pb-3">
            <span className="text-[11px] font-bold text-slate-800 font-mono uppercase tracking-wider">
              {mode === 'dice' && '📈 骰子直方对称理论值离散逼近'}
              {mode === 'walk' && '🧭 一维布朗漂移轨迹 (S_n = Σ X_i)'}
              {mode === 'bernoulli' && '📉 波动大数阻扣硬币概率收敛轨道'}
              {mode === 'markov' && '👥 600个独立状态粒子朝着平稳分布(π)流转'}
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-between">
            {/* Mode 1: Dice plots */}
            {mode === 'dice' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 h-full flex-1">
                {/* Visual Part A: Histogram */}
                <div className="bg-white p-4 border border-slate-200 rounded-lg flex flex-col justify-between">
                  <h4 className="text-[10px] font-semibold text-slate-500 tracking-wider mb-2 uppercase">柱高代表每一面出现概率</h4>
                  <div className="flex items-end justify-around h-36 border-b border-l border-slate-250 px-2 pb-1 relative">
                    {diceCounts.map((count, index) => {
                      const total = diceRolls.length || 1;
                      const percentage = (count / total) * 100;
                      // Maximum height of bar in %
                      const barHeight = Math.min(100, Math.max(3, percentage * 3.5));
                      return (
                        <div key={index} className="flex flex-col items-center w-8">
                          <span className="text-[9px] font-mono text-slate-500 mb-1">
                            {percentage.toFixed(1)}%
                          </span>
                          <div className="relative w-full bg-slate-100 rounded-t h-28 flex items-end">
                            <motion.div
                              animate={{ height: `${barHeight}%` }}
                              transition={{ duration: 0.15 }}
                              className="w-full bg-emerald-600/75 hover:bg-emerald-500 rounded-t self-end animate-pulse"
                            />
                          </div>
                          <span className="text-xs font-bold font-mono text-slate-700 mt-1">
                            {index + 1}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="text-[10px] text-slate-500 leading-normal mt-2 leading-relaxed">
                    在无穷的大数下，各柱概率高度必趋于一致均等的理论大限 $1/6 \approx 16.67\%$。
                  </div>
                </div>

                {/* Visual Part B: Dice Running Mean 收敛曲线 */}
                <div className="bg-white p-4 border border-slate-200 rounded-lg flex flex-col justify-between">
                  <h4 className="text-[10px] font-semibold text-slate-500 tracking-wider mb-1 uppercase">大数期望收敛趋势</h4>
                  <div className="relative h-36 border-b border-l border-slate-250 mt-2 bg-slate-50 rounded overflow-hidden">
                    {/* Grid Lines */}
                    <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-emerald-500/25">
                      <span className="absolute -top-2.5 right-1 text-[8px] text-emerald-700 bg-white/90 border border-slate-200 shadow-sm px-1 rounded font-mono">
                        期望中点 &mu;=3.5
                      </span>
                    </div>

                    {/* SVG Line Chart for Running Mean */}
                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {runningMean.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#10b981"
                          strokeWidth="2"
                          points={runningMean
                            .filter((_, idx) => {
                              if (runningMean.length < 150) return true;
                              return idx % Math.ceil(runningMean.length / 150) === 0;
                            })
                            .map((val, idx, arr) => {
                              const x = (idx / (arr.length - 1)) * 100;
                              // Map mean values [1, 6] to Y [100, 0]
                              const y = 100 - ((val - 1) / (6 - 1)) * 100;
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
                      )}
                    </svg>
                  </div>
                  <div className="text-[10px] text-slate-500 leading-normal mt-2 flex justify-between">
                    <span>左端:波动剧烈</span>
                    <span>右端:精确收敛至3.5</span>
                  </div>
                </div>
              </div>
            )}

            {/* Mode 2: Random Walk */}
            {mode === 'walk' && (
              <div className="flex flex-col h-full flex-1">
                <div className="h-60 border border-slate-200 bg-white rounded-lg p-2 relative overflow-hidden flex-1">
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none p-2 opacity-60">
                    <div className="border-b border-slate-100 w-full" />
                    <div className="border-emerald-600/30 border-b w-full relative">
                      <span className="absolute left-1 -top-2 text-[8px] text-emerald-600 bg-white border border-slate-150 px-1 py-0.5 rounded shadow-xs font-mono">零轴 (0)</span>
                    </div>
                    <div className="border-b border-slate-100 w-full" />
                  </div>

                  {/* SVG Chart */}
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {walkers.map((walker) => {
                      if (walker.steps.length < 2) return null;
                      
                      // Scale dynamically
                      const allPoints = walkers.flatMap(w => w.steps);
                      const maxVal = Math.max(12, ...allPoints.map(v => Math.abs(v)));
                      
                      const pointsStr = walker.steps
                        .map((stepVal, stepIdx) => {
                          const x = (stepIdx / 100) * 100;
                          const y = 50 - (stepVal / maxVal) * 45;
                          return `${x},${y}`;
                        })
                        .join(' ');

                      return (
                        <g key={walker.id}>
                          <polyline
                            fill="none"
                            stroke={walker.color}
                            strokeWidth="1.2"
                            points={pointsStr}
                          />
                          {walker.steps.length > 0 && (
                            <circle
                              cx={((walker.steps.length - 1) / 100) * 100}
                              cy={50 - (walker.steps[walker.steps.length - 1] / maxVal) * 45}
                              r="1.2"
                              fill={walker.color}
                            />
                          )}
                        </g>
                      );
                    })}
                  </svg>
                </div>
                <div className="text-[10px] text-slate-500 mt-3 leading-relaxed">
                  <strong>马尔可夫随机游走特征：</strong><MathText text="在一维和二维格点上的随机游走，粒子是常返的（几乎处处以概率 $1$ 会无限次重访中轨原点）；而在三维及以上的高维空间中，随机游走则是非常返的（粒子一去而不回的概率大于 $0$）。" />
                </div>
              </div>
            )}

            {/* Mode 3: Bernoulli Trials */}
            {mode === 'bernoulli' && (
              <div className="flex flex-col h-full flex-1 justify-between">
                <div className="h-64 border border-slate-200 bg-white rounded-lg p-3 relative overflow-hidden flex-1">
                  
                  {/* Real Probability Line (Yellow Dash) */}
                  <div 
                    className="absolute left-0 right-0 border-t border-dashed border-emerald-500/45 z-10"
                    style={{ bottom: `${bernoulliProb * 100}%` }}
                  >
                    <span className="absolute right-2 -top-2 text-[8px] text-emerald-700 bg-white border border-slate-150 shadow-xs px-1 rounded font-mono">
                      理论概率边界 p = {(bernoulliProb * 100).toFixed(0)}%
                    </span>
                  </div>

                  {/* SVG Chart plotting the convergence of success frequency to probability */}
                  <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                    {bernoulliTrials.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="#10b981"
                        strokeWidth="2.2"
                        points={bernoulliTrials
                          .reduce((acc: { x: number; y: number }[], item, idx) => {
                            const prevCount = idx > 0 ? acc[idx - 1].y * idx : 0;
                            const newFreq = (prevCount + (item ? 1 : 0)) / (idx + 1);
                            
                            acc.push({ x: idx, y: newFreq });
                            return acc;
                          }, [])
                          .filter((_, idx, arr) => {
                            if (arr.length < 200) return true;
                            return idx % Math.ceil(arr.length / 200) === 0;
                          })
                          .map((pt, index, filteredArray) => {
                            const x = (index / (filteredArray.length - 1)) * 100;
                            const y = 100 - (pt.y * 100);
                            return `${x},${y}`;
                          })
                          .join(' ')}
                      />
                    )}
                  </svg>
                </div>
                <div className="text-[10px] text-slate-500 mt-3 leading-relaxed">
                  <strong>辛钦大数定理：</strong><MathText text="当实验投掷数 $N \to \infty$ 越来越大，大批量的伯努利独立重复试验之均值必然在概率上完全收敛归附于设定的物理期望上限比例值 $p$。" />
                </div>
              </div>
            )}

            {/* Mode 4: Markov Chain Proportions */}
            {mode === 'markov' && (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-full flex-1">
                
                {/* Visual Proportion Convergence Lines (left col) */}
                <div className="md:col-span-8 bg-white p-4 border border-slate-200 rounded-lg flex flex-col justify-between">
                  <h4 className="text-[10px] font-semibold text-slate-500 mb-2 uppercase">三状态时间演化分布曲线</h4>
                  
                  <div className="relative h-32 border-b border-l border-slate-200 mt-1 bg-slate-50 rounded overflow-hidden">
                    
                    {/* SVG Curve showing fraction histories of Sunny (blue), Cloudy (green), Rainy (yellow) */}
                    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                      {/* Sunny curve */}
                      {historyFractions.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#2563EB"
                          strokeWidth="2"
                          points={historyFractions.map((pt, idx) => {
                            const x = (idx / (historyFractions.length - 1)) * 100;
                            const y = 100 - (pt.a * 100);
                            return `${x},${y}`;
                          }).join(' ')}
                        />
                      )}
                      {/* Cloudy curve */}
                      {historyFractions.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#059669"
                          strokeWidth="2"
                          points={historyFractions.map((pt, idx) => {
                            const x = (idx / (historyFractions.length - 1)) * 100;
                            const y = 100 - (pt.b * 100);
                            return `${x},${y}`;
                          }).join(' ')}
                        />
                      )}
                      {/* Rainy curve */}
                      {historyFractions.length > 1 && (
                        <polyline
                          fill="none"
                          stroke="#D97706"
                          strokeWidth="2"
                          points={historyFractions.map((pt, idx) => {
                            const x = (idx / (historyFractions.length - 1)) * 100;
                            const y = 100 - (pt.c * 100);
                            return `${x},${y}`;
                          }).join(' ')}
                        />
                      )}
                    </svg>

                    {/* Overlay legend of stationary values */}
                    <div className="absolute top-1.5 right-1.5 flex flex-col gap-1 text-[8.5px] font-mono p-1.5 bg-white/95 rounded border border-slate-250 shadow-sm">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#2563EB]" />
                        <span className="text-blue-700 font-bold">πA: {(piEst[0]*100).toFixed(0)}%</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#059669]" />
                        <span className="text-green-700 font-bold">πB: {(piEst[1]*100).toFixed(0)}%</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#D97706]" />
                        <span className="text-yellow-700 font-bold">πC: {(piEst[2]*100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-500 leading-normal mt-2">
                    粒子起初 100% 密集堆在状态 A (Sunny)。随着转移阶层推进，三类比例会自适应向特征极限平稳多面体流动。
                  </div>
                </div>

                {/* State Node Graph (right 4 cols) */}
                <div className="md:col-span-4 bg-white p-3.5 border border-slate-200 rounded-lg flex flex-col justify-between">
                  <h4 className="text-[10px] font-semibold text-slate-500 uppercase tracking-widest mb-1">
                    系统连通有向图
                  </h4>
                  
                  {/* Dynamic simple representations of 3 nodes with particles moving */}
                  <div className="flex-1 min-h-[110px] bg-slate-50 rounded relative flex items-center justify-center">
                    <svg className="w-full h-full" viewBox="0 0 100 80">
                      {/* Edge loop paths */}
                      <circle cx="50" cy="20" r="16" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />
                      <circle cx="25" cy="55" r="16" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />
                      <circle cx="75" cy="55" r="16" fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth="1.5" />

                      {/* Nodes */}
                      {[
                        { x: 50, y: 20, label: "A (Sunny)", bg: "#2563EB", size: 10 + (piEst[0] * 12) },
                        { x: 25, y: 55, label: "B (Cloudy)", bg: "#059669", size: 10 + (piEst[1] * 12) },
                        { x: 75, y: 55, label: "C (Rainy)", bg: "#D97706", size: 10 + (piEst[2] * 12) }
                      ].map((n, idx) => (
                        <g key={idx}>
                          <circle cx={n.x} cy={n.y} r={n.size} fill={n.bg} opacity="0.15" />
                          <circle cx={n.x} cy={n.y} r="2.5" fill={n.bg} />
                          <text x={n.x} y={n.y - 4} textAnchor="middle" className="text-[5.5px] font-mono fill-slate-800 font-bold">
                            {n.label}
                          </text>
                        </g>
                      ))}
                    </svg>
                  </div>

                  <span className="text-[9px] text-slate-500 font-sans block text-center">
                    节点直径大小实时匹配该状态下的平均流转密度。
                  </span>
                </div>

              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
