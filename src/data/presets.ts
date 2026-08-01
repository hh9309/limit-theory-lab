import { ProofResponse } from '../types';

export const LOCAL_PRESETS: Record<string, ProofResponse> = {
  "CLT_Lindeberg": {
    title: "林德贝格-列维极限逼近原理 (Lindeberg-Lévy CLT) 详细推导",
    chatReply: "这是一个关于中心极限定理的经典深度推导。林德贝格-列维定理告诉我们，不管原始变量属于何种混乱分布，只要方差有限，其叠加均值的微观偏斜就必然会在大量累积中相互消解，并最终收敛进化成完美对称的标准高斯分布。这正是大自然将混沌化为有序的绝妙机制。",
    proofMarkdown: `林德贝格-列维中心极限定理是现代概率论大厦的关键支柱。它表明，只要独立随机变量序列具有有限的二阶矩，无论其原始分布多么偏斜混乱，其标准化均值总能渐近收敛至标准正态分布。

### 1. 数学表述

设随机变量序列 $X_1, X_2, \\dots$ 独立同分布 ($\\text{i.i.d.}$)，且具有有限均值 $\\mathbb{E}[X_i] = \\mu$ 和有限方差 $\\text{Var}(X_i) = \\sigma^2 \\in (0, \\infty)$。

设其前 $n$ 项算术平均值为 $\\bar{X}_n = \\frac{1}{n} \\sum_{i=1}^n X_i$。考虑其标准化后的变量：

$$Z_n = \\frac{\\bar{X}_n - \\mu}{\\sigma / \\sqrt{n}} = \\frac{\\sum_{i=1}^n (X_i - \\mu)}{\\sigma \\sqrt{n}}$$

当 $n \\to \\infty$ 时，$Z_n$ 弱收敛于标准正态分布，即：

$$Z_n \\xrightarrow{d} \\mathcal{N}(0, 1)$$

---

### 2. 特征函数分析 (Characteristic Function)

令无量纲均值中心化因子 $Y_i = \\frac{X_i - \\mu}{\\sigma}$。显然，$\\mathbb{E}[Y_i] = 0$，且 $\\text{Var}(Y_i) = \\mathbb{E}[Y_i^2] = 1$。
因此，$Z_n$ 可写作：

$$Z_n = \\frac{1}{\\sqrt{n}} \\sum_{i=1}^n Y_i$$

设 $Y_i$ 的特征函数为 $\\varphi(t) = \\mathbb{E}[e^{itY_i}]$。由特征函数的定义，我们在 $t=0$ 附近对其进行泰展开：

$$\\varphi(t) = \\varphi(0) + i \\mathbb{E}[Y_i] t - \\frac{1}{2} \\mathbb{E}[Y_i^2] t^2 + o(t^2)$$

代入一阶矩与二阶矩值：

$$\\varphi(t) = 1 - \\frac{1}{2} t^2 + o(t^2)$$

---

### 3. 限幅极限收敛证明 (Taking Limits)

由于 $Y_i$ 相互独立，其积之特征函数等于独立特征函数之积。因此，标准化项 $Z_n$ 的特征函数 $\\varphi_{Z_n}(t)$ 为：

$$\\varphi_{Z_n}(t) = \\mathbb{E}\\left[ e^{it Z_n} \\right] = \\mathbb{E}\\left[ e^{\\frac{it}{\\sqrt{n}} \\sum_{i=1}^n Y_i} \\right] = \\left[ \\varphi\\left( \\frac{t}{\\sqrt{n}} \\right) \\right]^n$$

将上述泰勒展开形式代入变量中：

$$\\varphi_{Z_n}(t) = \\left( 1 - \\frac{t^2}{2n} + o\\left(\\frac{t^2}{n}\\right) \\right)^n$$

考虑极限 $n \\to \\infty$ 的行为。利用解析物理极限结论 $x_n \\sim y_n \\implies \\lim (1+x_n/n)^n = e^x$，我们有：

$$\\left( 1 - \\frac{t^2}{2n} + o\\left(\\frac{t^2}{n}\\right) \\right)^n \\to e^{-\\frac{t^2}{2}}$$

根据 **Lévy 连续性定理 (Lévy Continuity Theorem)**，该特征函数极限对应着标准高斯正态分布 $\\mathcal{N}(0, 1)$ 的唯一特征函数。因此：

$$Z_n \\xrightarrow{d} \\mathcal{N}(0, 1)$$

定理至此证毕。`,
    behaviorExplanation: "中心极限定理本质上是大量独立随机波动由于均值算术叠加，其微观局部偏斜在叠加中相互抵消，从而在阶数n趋向无穷大时，将混沌完全化解并凝结成最具对称美的抛物面边缘高斯流线。",
    realWorldMapping: "从芯片半导体杂质电子的热噪声漂移，到海浪表面微观波粒起伏；在机器学习中，大量独立高维梯度的累加偏差也近似于多元高斯，从而确保了基于梯度的最优化方法能够平稳收敛。",
    theoremsRelation: {
      nodes: [
        { id: "iid", label: "独立同分布 (i.i.d.)", type: "Condition", description: "每个随机变量独立发生且分布满足均一律，是 Lindeberg-Lévy CLT 的核心前提。" },
        { id: "var_fin", label: "方差有限二阶矩 (Var < ∞)", type: "Condition", description: "要求原始分布不具有柯西分布那样的无限尾部能量，确保均值收缩速度处于合理控制范围内。" },
        { id: "clt", label: "中心极限定理 (CLT)", type: "Theorem", description: "关于标准化求和序列弱收敛至标准正态分布的物理与数学王座定理。" },
        { id: "levy_cont", label: "莱维连续性定理", type: "Theorem", description: "桥接特征函数逐点收敛与概率测度依分布弱收敛的核心实分析工具。" },
        { id: "norm_dist", label: "标准高斯正态流线", type: "ConvergenceType", description: "极限目标形态，拥有指数形式的均值对称密度函数。" }
      ],
      links: [
        { source: "iid", target: "clt", type: "implies" },
        { source: "var_fin", target: "clt", type: "implies" },
        { source: "clt", target: "levy_cont", type: "requires" },
        { source: "levy_cont", target: "norm_dist", type: "implies" }
      ]
    },
    suggestedSimulation: {
      playgroundType: "clt",
      simulationDescription: "推荐在中心极限定理剧场选择“均匀分布”或“指数偏态分布”，设置叠加极限阶数 n 为 20 以上。进行 2500 次以上的试验投掷，你将肉眼目睹任意偏斜的直方图形瞬时演变为完美的对称虚线包络。"
    }
  },

  "Chebyshev_WLLN": {
    title: "切比雪夫不等式与弱大数定律 (WLLN)",
    chatReply: "您好！本命题详细证明了弱大数定律（WLLN）的核心数理机理。通过切比雪夫不等式，我们利用非负方差在随机偏差与概率之间建立了最经典的量化连杆。由于宏观均值的方差随样本数 $n$ 不断收缩，频率终将在长期积累中绝对回归并锚定于其真实期望概率上。",
    proofMarkdown: `大数定律是概率论的基石，证明了“频率终究在长期趋近于真实概率”的真理。切比雪夫不等式提供了用方差定量约束均值偏差的强力分析工具。

### 1. 切比雪夫不等式 (Chebyshev's Inequality)

设随机变量 $Y$ 具有有限期望 $\\mathbb{E}[Y] = \\mu$ 和方差 $\\text{Var}(Y) = \\sigma^2$。对任意常数 $\\epsilon > 0$：

$$\\mathbb{P}(|Y - \\mu| \\geq \\epsilon) \\leq \\frac{\\text{Var}(Y)}{\\epsilon^2} = \\frac{\\sigma^2}{\\epsilon^2}$$

#### 简捷证明：
利用马尔可夫不等式，显然非负随机变量 $w = |Y - \\mu|^2$ 满足：

$$\\mathbb{P}(|Y - \\mu| \\geq \\epsilon) = \\mathbb{P}(w \\geq \\epsilon^2) \\leq \\frac{\\mathbb{E}[w]}{\\epsilon^2} = \\frac{\\text{Var}(Y)}{\\epsilon^2}$$

证毕。

---

### 2. 辛钦弱大数定律 (Khinchin's WLLN) 证明

设随机变量序列 $X_1, X_2, \\dots$ 独立同分布，且均值和方差均有限，记 $\\mathbb{E}[X_i] = \\mu$，$\\text{Var}(X_i) = \\sigma^2 \\in (0, \\infty)$。

设其样本平均值为 $\\bar{X}_n = \\frac{1}{n} \\sum_{i=1}^n X_i$。易知：

$$\\mathbb{E}[\\bar{X}_n] = \\mu, \\quad \\text{Var}(\\bar{X}_n) = \\frac{\\text{Var}(X_1)}{n} = \\frac{\\sigma^2}{n}$$

代入切比雪夫不等式，对任意 $\\epsilon > 0$：

$$\\mathbb{P}\\left(\\left|\\bar{X}_n - \\mu\\right| \\geq \\epsilon\\right) \\leq \\frac{\\text{Var}(\\bar{X}_n)}{\\epsilon^2} = \\frac{\\sigma^2}{n \\epsilon^2}$$

---

### 3. 取极限收敛分析

观察右端方差衰减速率。在 $\\epsilon$ 固定下，使 $n \\to \\infty$：

$$\\lim_{n \\to \\infty} \\mathbb{P}\\left(\\left|\\bar{X}_n - \\mu\\right| \\geq \\epsilon\\right) \\leq \\lim_{n \\to \\infty} \\frac{\\sigma^2}{n \\epsilon^2} = 0$$

由于概率不可能为负，因此：

$$\\lim_{n \\to \\infty} \\mathbb{P}\\left(\\left|\\bar{X}_n - \\mu\\right| \\geq \\epsilon\\right) = 0$$

此即表示 $\\bar{X}_n$ 依概率收敛于期望值 $\\mu$，记为：

$$\\bar{X}_n \\xrightarrow{P} \\mu$$

定理成立。此式宣告了确定性法则终究会在混沌积累中绝对统治宏观极限。`,
    behaviorExplanation: "大数定律的稳态本质在于求和均值能够将各个方向的偏差在宏观项上进行代数中和，其无偏扰动方差随着项数n递增，以 1/n 的速度不断收缩至零点，形成稳固的极限锚点。",
    realWorldMapping: "从澳门赌场的盈余稳赢数学期望，到各大保险公司利用海量样本池进行的精算定价。在神经网络中，每个 Mini-batch 的样本均值也是利用了大数定律来无偏估计整个数据流层。",
    theoremsRelation: {
      nodes: [
        { id: "markov_ineq", label: "马尔可夫不等式", type: "Condition", description: "一切非负随机变量一阶矩的几何尾部截断基础不等式。" },
        { id: "cheb_ineq", label: "切比雪夫不等式", type: "Theorem", description: "连接二阶矩方差与中心游离概率限制的数理连杆。" },
        { id: "iid", label: "同分布无偏条件 (i.i.d.)", type: "Condition", description: "确保每次采样的期望与方差恒定，方差方能直接除以样本数。" },
        { id: "wlln", label: "弱大数定律 (WLLN)", type: "Theorem", description: "当粒子无限膨胀，波动均值收敛至纯粹确定期望值的绝对法则。" },
        { id: "l2_conv", label: "依概率收敛 ➔ P", type: "ConvergenceType", description: "中等强度收敛模式，表明超出误差限界的路径占比积分在截面上趋于0。" }
      ],
      links: [
        { source: "markov_ineq", target: "cheb_ineq", type: "implies" },
        { source: "cheb_ineq", target: "wlln", type: "implies" },
        { source: "iid", target: "wlln", type: "implies" },
        { source: "wlln", target: "l2_conv", type: "implies" }
      ]
    },
    suggestedSimulation: {
      playgroundType: "lln",
      simulationDescription: "前往大数定律解析舱，配置多次投掷试验。当采样点数 M 增加到数万次时，可以看到大数折线的均值在开始剧烈波动后便乖乖贴着常数中线划行。"
    }
  },

  "Markov_平衡与极限": {
    title: "马尔可夫链的细致平衡条件与平稳分布分析",
    chatReply: "马尔可夫链的稳步对流极具优雅之美。只要转移矩阵处于细致平衡状态，两态之间的对流量就将达成对流守恒。在遍历性、不可约且非周期前提下，系统将会完全耗散掉关于初始微观细节的特异记忆，快速回归到唯一稳固的平稳物理分布位置中。",
    proofMarkdown: `马尔可夫链（Markov Chain）是描述多状态动态时变系统的极佳模型。只要满足遍历性条件，无论其系统初始占比如何偏差，最终都会归于平稳分布状态。

### 1. 马尔可夫转移控制与平稳状态定义

考虑一个具有有限状态空间 $\\mathcal{S} = \\{1, 2, \\dots, K\\}$ 上的齐次马尔可夫链，其一步状态转移矩阵记为 $P \\in \\mathbb{R}^{K \\times K}$，满足：

$$p_{ij} = \\mathbb{P}(X_{n+1} = j \\mid X_n = i) \\geq 0, \\quad \\sum_{j=1}^K p_{ij} = 1$$

设状态概率向量为 $\\pi^{(n)} = (\\pi_1^{(n)}, \\dots, \\pi_K^{(n)})$。如果在迭代中存在一个向量 $\\pi$，使得：

$$\\pi P = \\pi, \\quad \\sum_{i=1}^K \\pi_i = 1$$

则称 $\\pi$ 为该链的 **平稳分布 (Stationary Distribution)**。

---

### 2. 细致平衡条件 (Detailed Balance Condition)

若一个概率分布向量 $\\pi = (\\pi_1, \\dots, \\pi_K)$ 对于一步转移矩阵 $P$ 满足如下关系：

$$\\pi_i p_{ij} = \\pi_j p_{ji}, \\quad \\forall i, j \\in \\mathcal{S}$$

#### 证明其平稳性：
我们验证满足细致平衡的 $\\pi$ 必然是转移矩阵 $P$ 的左特征向量。对任意状态 $j$：

$$(\\pi P)_j = \\sum_{i=1}^K \\pi_i p_{ij} = \\sum_{i=1}^K \\pi_j p_{ji} = \\pi_j \\sum_{i=1}^K p_{ji}$$

由转移概率的性质，对任意行 $\\sum_{i=1}^K p_{ji} = 1$。代入立刻得出：

$$(\\pi P)_j = \\pi_j \\implies \\pi P = \\pi$$

平稳性得证。细致平衡不仅蕴含系统宏观平稳，也标志着微观动力学达到对流对称状态。

---

### 3. 限幅转移极限行为推页

若马氏链同时满足 **不可约性 (Irreducible)**（所有状态互通）和 **非周期性 (Aperiodic)**，则：

$$\\lim_{n \\to \\infty} P^n = \\mathbf{1} \\pi$$

即对任意初始概率分布向量 $\\pi^{(0)}$：

$$\\lim_{n \\to \\infty} \\pi^{(0)} P^n = \\pi$$

这标志着系统摆脱了其对微观初始状态的绝对细节约束。`,
    behaviorExplanation: "马尔可夫链的极限收敛行为本质上是一种自发的热力学稳态耗散。当满足不可约性与非周期特征时，所有初始多余的局部特征全部耗散完毕，系统不留存关于初始位置的特异记忆。",
    realWorldMapping: "从 Google 的 PageRank 链接搜索算法，到现代化学仿真的 Monte Carlo 算法，以及大语言模型 (LLM) 自回归中下一个词语的采样分布平衡，无不包含状态转移的优雅均衡。",
    theoremsRelation: {
      nodes: [
        { id: "detailed_bal", label: "细致平衡关系", type: "Condition", description: "任意两态间微观交换流完全对称的守恒约束条件。" },
        { id: "irreducible", label: "不可约遍历性", type: "Condition", description: "网络具有全局强边连通性，代表任意阶段没有死角，所有状态皆可互通到达。" },
        { id: "aperiodic", label: "非周期波动性", type: "Condition", description: "不存在周期的轨道跳跃屏障，使得时间序列可以实现滑步渐近对流。" },
        { id: "stationary", label: "平稳分布 (Steady π)", type: "Theorem", description: "在转移算子累积作用下完美冻结，作为恒等特征向量的极限分布。" }
      ],
      links: [
        { source: "detailed_bal", target: "stationary", type: "implies" },
        { source: "irreducible", target: "stationary", type: "requires" },
        { source: "aperiodic", target: "stationary", type: "requires" }
      ]
    },
    suggestedSimulation: {
      playgroundType: "markov",
      simulationDescription: "建议前往随机过程实验场，开启一维随机游走或三态马尔可夫模型转移试验。在连续演化下，观察各状态占比如何无视极端的初始不均匀分布，经过几步简单迭代后，迅速趋向平稳。"
    }
  },

  "l2_fail_almost_sure": {
    title: "几乎处处收敛 (a.s.) 且依概率收敛但 L² 收敛宣告失败案例",
    chatReply: "这是一个深入测度拓扑空间核心的经典物理反例。它雄辩地向您阐明了，为何“几乎处处收敛（a.s.）”并不必然导致“均方（$L^2$）能量收敛”：尽管几乎所有轨道在某一时刻起都将永久贴零，但零集测度上具有海啸能级的超高峰值脉冲（$n^4$），直接粉碎破坏了其总能量对全域的积分回归。",
    proofMarkdown: `为了彻底理解测度收敛拓扑中“几乎处处”与“均方均值”的极度不对等差别。我们需要精心构造一个经典的反例：它能在任意点轨线上完成极限收窄，但其总积分波动能却不受约束地爆炸。

### 1. 实概率空间的测度构造

设概率空间为 $([0, 1], \\mathcal{B}, \\mathbb{P})$，其中 $\\mathbb{P}$ 是标准的勒贝格区间测度（对应区间宽度）。

定义实随机变量序列 $X_n(\\omega)$ 在样本轨道点 $\\omega \\in [0, 1]$ 上的映射如下：

$$X_n(\\omega) = \\begin{cases} 
n^2, & \\text{若 } \\omega \\in \\left( 0, \\frac{1}{n} \\right) \\\\
0, & \\text{若 } \\omega \\in \\left[ \\frac{1}{n}, 1 \\right] \\text{ 或 } \\omega = 0
\\end{cases}$$

考虑我们的期望收敛极限定点 $X(\\omega) \\equiv 0$。

---

### 2. 几乎处处收敛证明 ($a.s.$)

对任意固定的非零样本路径点 $\\omega_0 \\in (0, 1]$。必然存在一个取决于 $\\omega_0$ 的正整数 $N = \\lceil \\frac{1}{\\omega_0} \\rceil$：

对所有 $n > N$，由于 $1/n < 1/N \\leq \\omega_0$，因此：

$$\\omega_0 \\in \\left[ \\frac{1}{n}, 1 \\right] \\implies X_n(\\omega_0) = 0$$

这意味着，对于任何大于或等于第 $N$ 步，其后续所有轨道的映射输出数值均将永久性地停留在 0。故此：

$$\\mathbb{P}\\left(\\left\\{ \\omega \\mid \\lim_{n \\to \\infty} X_n(\\omega) = 0 \\right\\}\\right) = \\mathbb{P}((0, 1]) = 1.0$$

这意味着 $X_n$ 逐路径几乎处处收敛（Almost Surely）于 0，记为 $X_n \\xrightarrow{a.s.} 0$。

---

### 3. 均方度量 ($L^2$) 之爆炸分析

我们检验其对 0 的二阶积分值 $\\mathbb{E}[|X_n - 0|^2]$：

$$\\mathbb{E}[|X_n|^2] = \\int_0^1 |X_n(\\omega)|^2 d\\mathbb{P} = \\int_0^{1/n} (n^2)^2 d\\omega + \\int_{1/n}^1 0^2 d\\omega$$

$$\\mathbb{E}[|X_n|^2] = n^4 \\times \\frac{1}{n} = n^3$$

考虑大数项数 $n \\to \\infty$ 的极限行为：

$$\\lim_{n \\to \\infty} \\mathbb{E}[|X_n - 0|^2] = \\lim_{n \\to \\infty} n^3 = +\\infty \\neq 0$$

二阶能量期望泛函非但没有收缩至 0，反而以立方量级发生了无限膨胀。

这就是典型的高峰值窄脉冲“能量泄漏”。尽管尖端发生的测度积分 $1/n$ 缩减为 0，但它的尖峰自乘积高度 $n^4$ 飙升速度过快，从而阻碍了均方积分能量的收缩。`,
    behaviorExplanation: "虽然几乎每一个粒子点在一小段时间后都会恒定贴为 0，但那部分在零集宽度上的极大离群电压，却使得全部方差期望无法回归。这是几近空旷、然而单点海啸对均方能量所制造的毁灭干扰。",
    realWorldMapping: "这正是金融市场的黑天鹅现象，或者特瑞能热浪等小频次、但是携带破坏量级无上限的非均方物理流动，通常需要精密的尾部保护防御。",
    theoremsRelation: {
      nodes: [
        { id: "meas_space", label: "勒贝格测度空间", type: "Condition", description: "具有完备一致实测度的标准数轴抽象区间 [0,1]。" },
        { id: "as_conv", label: "几乎处处收敛 (a.s.)", type: "ConvergenceType", description: "除了测度为 0 的孤立点外，其余处处实现最终稳态路径。" },
        { id: "l2_metric", label: "均方 L² 范数", type: "Theorem", description: "使用平方阶积分法评估全集下无处不在的总物理能量期望值。" },
        { id: "energy_leak", label: "超级能量泄漏", type: "Condition", description: "由于极端尖峰高度以乘幂势头对抗宽度，极大撑开重力总积分。" }
      ],
      links: [
        { source: "meas_space", target: "as_conv", type: "implies" },
        { source: "as_conv", target: "energy_leak", type: "implies" },
        { source: "l2_metric", target: "energy_leak", type: "requires" }
      ]
    },
    suggestedSimulation: {
      playgroundType: "convergence",
      simulationDescription: "建议访问收敛方式探索器，选择“几乎处处收敛 a.s.”或“均方收敛 L²”进行指标对比。动态滑动手柄 N。可以看到当几乎处处彩色轨线完全死死归零时，其平方积分的面积值却发生尖锐爆发的可视化景象。"
    }
  }
};
