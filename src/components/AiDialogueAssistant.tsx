/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Sparkles, AlertCircle, Check, Eye, EyeOff, Settings, 
  RefreshCw, MessageCircle, BookOpen, Layers, Info, Trash2, ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import katex from 'katex';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  modelUsed?: string;
  timestamp: string;
  reasoning?: string; // DeepSeek R1 reasoning text
}

const PRESET_ISSUES = [
  {
    topic: "大数定律说明",
    question: "什么是大数定律（LLN）？它在这个项目中是如何通过可视化展示的？",
    answer: `**大数定律（Law of Large Numbers）**是概率论的基石。其核心内涵是：当重复进行同一试验的次数足够多时，所有试验结果的算术平均值会极大概率逼近其理论上的数学期望。

在 LimitVerse 的**【大数定律解析舱】**中，该法则通过如下机制被可视化展现：
1. **样本路径追踪（Sample Paths）**：当你增加样本数时，那条波折起伏的“累积实验平均值”曲线（强/弱收敛曲线）在面临少量样本时可能震荡剧烈；
2. **渐近收敛信道（Convergence Funnel）**：随着时间步数 $N \to \infty$，不同试验轨道会像百川归海一样，最终极其平滑而准确地收纳、收敛于那条代表真理期望的**水平中线值**上。这正是由于独立同分布（I.I.D）噪声在累加求均值过程中以 $1/N$ 的速度迅速被对冲抹平。`
  },
  {
    topic: "中心极限定理魔力",
    question: "为什么中心极限定理（CLT）中，不管原来的分布分布有多奇异，最后均值总能呈现正态分布？",
    answer: `这是自然界最奇幻的统计规律之一。**中心极限定理（Central Limit Theorem, CLT）**表明：大量独立随机变量之和，在其方差有限的前提下，经过适当的标准化（减去均值、除以标准差）后，其渐近分布总会无条件收敛到**标准正态高斯分布** $\\mathcal{N}(0, 1)$。

在**【中心极限定理剧场】**中，这一美妙转换被赋予实体：
- **无视源分布**：无论你设计的是极其倾斜的伯努利单边期望、对称的均匀分布，甚至是不连续的极化双峰（Bimodal）分布；
- **采样波动卷积化**：伴随求和项数 $n$ 的递增，均值频数直方图会开始经历**对称化、去峰化与高斯化**的连续演变。通过跌落仿真和即时拟合，你会亲手模拟一万组均值卷积，最后目睹源混沌被抹干净，生动绽放出那道纯美无瑕的“钟形正态对称山峰”分布。`
  },
  {
    topic: "测度收敛深度辨析",
    question: "强收敛（几乎处处收敛 Almost Sure）与弱收敛（依概率收敛 In Probability）有什么本质区别？",
    answer: `在极限测度论中，这两种收敛定义具有本质上的层级递进关系：

1. **依概率收敛（Convergence in Probability）**：
   - **文字定义**：在第 $n$ 步，随机变量 $X_n$ 与真实值 $X$ 的偏离程度大于任意微小量 $\\epsilon$ 的概率趋于零。
   - **公式表述**：$\\lim_{n \\to \\infty} P(|X_n - X| > \\epsilon) = 0$。
   - **直观理解**：如果我们画出大量独立的采样路线。在任意指定的足够遥远的特定横坐标 $n$，越界的路线在“占全体总路线的比例”上趋于消失。

2. **几乎处处收敛（Almost Sure Convergence）**：
   - **文字定义**：在样本空间内，除了测度为零的特例事件外，每一个随机路径 $X_n(\\omega)$ 作为具体的数列，都会随着 $n \\to \\infty$ 最终真正收缩并契合于真实值 $X(\\omega)$。
   - **公式表述**：$P(\\lim_{n \\to \\infty} X_n = X) = 1$。
   - **直观理解**：这是一项比依概率收敛严格得多的条件。它强制要求对于“几乎每条具体轨迹”，它的物理路线一旦跨过某个界限之后，就**终身不再逃跑**，不允许发生无尽的单点反复越界。

在 LimitVerse 的**【收敛方式探索器】**中，你可以观察到通过特殊构造的“间歇震荡游荡脉冲”，体会几乎处处收敛失败但依概率收敛（L²收敛）却成功的精巧反例案例。`
  },
  {
    topic: "随机游走的奥秘",
    question: "对称随机游走（Random Walk）在长期观测下一定会回到起点吗？",
    answer: `这是一道充满哲学和几何魅力的数学命题，也就是著名的**波利亚定理（Pólya's Theorem）**。

其结论优雅而严厉：
- **一维与二维空间**：简单对称随机游走是**常返的（Recurrent）**。这意味着，只要时间足够长，游走点回到初始点（零点）的概率是 **$100\\%$**。并且，不仅会回来，它还会以概率 $1$ 产生无穷多次返回起点的交点。
- **三维及以上空间**：由于几何自由度爆炸，随机游走变为了**非常返的（Transient）**。当空间达到三维，游走点仿佛滑落入虚空的高维深渊，它一旦离去，能够再次顺利返家敲门的理论概率暴跌至大约 **$34.05\\%$**。

在项目的**【随机过程实验场】**中，当您点选一维随机游走模拟时，哪怕均值离散呈现剧烈的根号级发散 $\\sim \\sqrt{t}$，轨迹曲线仍会像钟摆一样不停地反复拉扯、反复穿越那条零中线，在画布上留下纵横交错的交汇针迹。`
  }
];

// Helper to render inline/block KaTeX formatted equations inside dialogue bubbles safely
function renderParagraphWithMath(text: string): React.ReactNode[] {
  if (!text) return [];
  
  // Split by inline $$ for blocks and $ for inline Math
  const blocks = text.split(/(\$\$.*?\$\$)/gs);
  
  return blocks.map((block, bIdx) => {
    if (block.startsWith('$$') && block.endsWith('$$')) {
      const mathContent = block.slice(2, -2).trim();
      try {
        const html = katex.renderToString(mathContent, { displayMode: true, throwOnError: false });
        return (
          <div 
            key={`math-block-${bIdx}`} 
            dangerouslySetInnerHTML={{ __html: html }} 
            className="my-3 overflow-x-auto text-center py-2 bg-slate-50/50 rounded-xl"
          />
        );
      } catch (err) {
        return <pre key={bIdx} className="text-rose-600 font-mono text-xs my-2 text-center">{mathContent}</pre>;
      }
    }
    
    // Process inline $...$
    const inlines = block.split(/(\$.*?\$)/g);
    const inlinesRendered = inlines.map((part, pIdx) => {
      if (part.startsWith('$') && part.endsWith('$')) {
        const mathContent = part.slice(1, -1).trim();
        try {
          const html = katex.renderToString(mathContent, { displayMode: false, throwOnError: false });
          return (
            <span 
              key={`math-inline-${pIdx}`} 
              dangerouslySetInnerHTML={{ __html: html }} 
              className="inline-block px-1 select-all align-middle font-serif text-slate-900"
            />
          );
        } catch (err) {
          return <code key={pIdx} className="bg-slate-100 text-rose-500 px-1 py-0.5 rounded text-[10px]">{mathContent}</code>;
        }
      }
      return <span key={`text-part-${pIdx}`} className="whitespace-pre-line leading-relaxed font-sans">{part}</span>;
    });

    return <span key={`block-elem-${bIdx}`}>{inlinesRendered}</span>;
  });
}

export default function AiDialogueAssistant() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  
  // Model Settings
  const [activeModel, setActiveModel] = useState<'gemini' | 'deepseek'>(() => {
    return (localStorage.getItem('lim_model_family') as 'gemini' | 'deepseek') || 'gemini';
  });
  
  const [apiKey, setApiKey] = useState<string>(() => {
    return localStorage.getItem('lim_model_apikey') || '';
  });
  
  const [showApiKey, setShowApiKey] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [saveStatus, setSaveStatus] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to chat bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  // Load welcome dialogue on clean install
  useEffect(() => {
    const welcomeId = 'welcome-msg';
    setMessages([
      {
        id: welcomeId,
        role: 'assistant',
        content: `您好！我是 **LimitVerse AI 智能洞察助手**。🔬
        
本模块将专门辅助您解开关于本物理模拟器或概率极限理论（大数法则、中心极限定理、概率强弱收敛）的全部数理学术疑问。

您可以：
1. **直接点选下方提供的经典问题面板**，免 API 密钥即可直接获取极限论领域高精密学术级解释；
2. **在上方 LLM 配置齿轮中配置您的 API 密钥**，切换到 **Gemini 3.5 Flash** 或 **DeepSeek-V4-Pro** 双旗舰学术大模型进行高度自由对话。

今天有什么我可以为您效劳的？`,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, []);

  const handleSaveConfig = () => {
    localStorage.setItem('lim_model_family', activeModel);
    localStorage.setItem('lim_model_apikey', apiKey);
    setSaveStatus(true);
    setTimeout(() => {
      setSaveStatus(false);
      setShowConfig(false);
    }, 1500);
  };

  const clearDialogue = () => {
    if (window.confirm('您确定要清空当前的全部对话记录吗？')) {
      setMessages([
        {
          id: Date.now().toString(),
          role: 'assistant',
          content: '对话记录已全部重置。请输入新问题或点选下方预置课题开始。',
          timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }
  };

  const fetchAIResponse = async (userPrompt: string): Promise<{ replyText: string; r1Reasoning?: string }> => {
    if (!apiKey.trim()) {
      // Local fallback for preset phrases if match is detected in keyword
      const matchedPreset = PRESET_ISSUES.find(item => 
        userPrompt.toLowerCase().includes(item.topic.toLowerCase()) || 
        userPrompt.toLowerCase().includes(item.question.toLowerCase()) ||
        (userPrompt.length > 3 && item.question.toLowerCase().includes(userPrompt.toLowerCase()))
      );

      if (matchedPreset) {
        return {
          replyText: `【本地离线智能库深度解答】\n\n${matchedPreset.answer}\n\n*(提示：由于检测到当前本地未接入大模型 API 密钥，本次回答使用了项目预置的高精密数理知识库解答。您也可以配置真实的 API 密钥以体验自由漫无边际学术解答。)*`
        };
      }

      throw new Error("⚠️ 未配置 API 密钥：在 GitHub Pages 及静态浏览器端进行自由提问需要调用第三方接口。请点击右上角【设置/LLM Settings】配置您的个人 Gemini 或 DeepSeek API Key。如果您只是体验，也可以点选下方的【经典对话预置模板】免配密钥秒级流畅测试！");
    }

    if (activeModel === 'gemini') {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent?key=${apiKey}`;
      const systemInstruction = `You are LimitVerse AI, a rigorous, friendly, world-class probability theory professor and mathematical visualization expert.
Your goal is to answer developer and student inquiries regarding probability theory, the Law of Large Numbers, the Central Limit Theorem, measure-theoretic stochastic convergence types (almost sure convergence, L2, convergence in probability), and random walks.
Write responses in precise, simplified Chinese. Always explain with high-quality math derivations using appropriate inline LaTeX $...$ or blocks $$. Be friendly, concise, and academically sound. Keep your replies structured with headings and bullet points.`;

      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: userPrompt }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: {
            temperature: 0.35,
          }
        })
      });

      if (!response.ok) {
        let errDesc = "请求 Gemini 接口失败 (Request Failed)";
        try {
          const errData = await response.json();
          errDesc = errData.error?.message || errDesc;
        } catch (_) {}
        throw new Error(`${errDesc} (HTTP ${response.status})`);
      }

      const resData = await response.json();
      const text = resData?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) {
        throw new Error("Gemini AI 返回了空报文，可能因服务调用额度已用满。");
      }
      return { replyText: text };
    } else {
      // DeepSeek
      const url = "https://api.deepseek.com/v1/chat/completions";
      const systemInstruction = `You are LimitVerse AI, a world-class statistics professor. Explain with strict measure theory accuracy and delightful intuition. Use Chinese and LaTeX formatted output.`;
      
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: "deepseek-v4-pro", // DeepSeek-V4-Pro Model
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: userPrompt }
          ]
        })
      });

      if (!response.ok) {
        let errDesc = "API 请求异常 (DeepSeek Connection Blocked)";
        try {
          const errData = await response.json();
          errDesc = errData.error?.message || errDesc;
        } catch (_) {}
        throw new Error(`${errDesc} (HTTP ${response.status})`);
      }

      const resData = await response.json();
      const message = resData?.choices?.[0]?.message;
      const text = message?.content;
      const reasoning = message?.reasoning_content;

      if (!text) {
        throw new Error("DeepSeek-V4-Pro 未能输出答复文本。请检查当前账户余额是否充足。");
      }

      return { 
        replyText: text, 
        r1Reasoning: reasoning 
      };
    }
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || inputValue;
    if (!textToSend.trim()) return;

    setErrorMsg(null);
    setLoading(true);

    const userMsgId = Date.now().toString() + "-user";
    const userMsg: Message = {
      id: userMsgId,
      role: 'user',
      content: textToSend,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!customText) {
      setInputValue('');
    }

    try {
      const response = await fetchAIResponse(textToSend);
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString() + "-assistant",
        role: 'assistant',
        content: response.replyText,
        modelUsed: apiKey.trim() ? (activeModel === 'gemini' ? "Gemini 3.5 Flash" : "DeepSeek-V4-Pro") : "本地离线专家库",
        reasoning: response.r1Reasoning,
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || "网络传输时遇到位置错误，请稍后刷新重试。");
    } finally {
      setLoading(false);
    }
  };

  const loadPresetChoice = (pIssue: typeof PRESET_ISSUES[0]) => {
    setErrorMsg(null);
    const userMsgId = Date.now().toString() + "-preset-user";
    const userMsg: Message = {
      id: userMsgId,
      role: 'user',
      content: pIssue.question,
      timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setLoading(true);

    setTimeout(() => {
      const assistantMsg: Message = {
        id: (Date.now() + 1).toString() + "-preset-assist",
        role: 'assistant',
        content: pIssue.answer,
        modelUsed: "本地极速学术馆 (免密钥)",
        timestamp: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, assistantMsg]);
      setLoading(false);
    }, 400);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm relative overflow-hidden flex flex-col md:min-h-[580px]" id="ai-dialog-panel">
      
      {/* Decorative glass header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
        
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
            <MessageCircle size={18} />
          </div>
          <div>
            <h3 className="text-sm font-black text-slate-850 flex items-center gap-2">
              <span>AI 极致洞察助手 (Intel Dialogue Core)</span>
              <span className="text-[8px] tracking-wider uppercase bg-emerald-50 text-emerald-800 font-mono px-1.5 py-0.5 rounded font-black">
                Static Pages Enabled
              </span>
            </h3>
            <p className="text-[10px] text-slate-500 font-sans mt-0.5">
              支持在 GitHub Pages 纯前端端直接解释大数、正态、游走等数理精髓与实现技术疑点。
            </p>
          </div>
        </div>

        {/* Action button controls */}
        <div className="flex items-center gap-2">
          
          <button
            type="button"
            onClick={() => setShowConfig(!showConfig)}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 hover:bg-slate-100 text-[10px] text-slate-600 hover:text-slate-900 border border-slate-200 transition duration-200 font-mono font-bold cursor-pointer flex items-center gap-1.5 shadow-xs"
            title="选择大模型及填写API Key"
          >
            <Settings size={12} className={showConfig ? "animate-spin text-emerald-600" : ""} />
            <span>LLM 设置 & 选择</span>
          </button>

          <button
            type="button"
            onClick={clearDialogue}
            className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition border border-slate-200 cursor-pointer"
            title="清空当前消息"
          >
            <Trash2 size={13} />
          </button>

        </div>
      </div>

      {/* Model Parameter Configuration Area */}
      <AnimatePresence>
        {showConfig && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden bg-slate-50 border border-slate-200/80 rounded-xl p-4 mb-4"
          >
            <p className="text-[10px] font-bold text-slate-700 uppercase tracking-widest font-mono flex items-center gap-1 mb-3">
              <Info size={11} className="text-emerald-600" />
              <span>1. 大模型直连配制体系 (储存本地，绝不上报)</span>
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Family choosing */}
              <div>
                <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  智能核心型号
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModel('gemini')}
                    className={`py-1 rounded-lg text-xs font-black transition cursor-pointer text-center border ${
                      activeModel === 'gemini'
                        ? 'bg-emerald-100 border-emerald-400 text-emerald-800'
                        : 'bg-white border-slate-200 text-slate-605 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    Gemini 3.5 Flash
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveModel('deepseek')}
                    className={`py-1 rounded-lg text-xs font-black transition cursor-pointer text-center border ${
                      activeModel === 'deepseek'
                        ? 'bg-indigo-100 border-indigo-400 text-indigo-800'
                        : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    DeepSeek-V4-Pro
                  </button>
                </div>
              </div>

              {/* API Key */}
              <div>
                <label className="text-[9px] font-extrabold text-slate-400 uppercase tracking-wider block mb-1.5">
                  对应大模型 API-Key
                </label>
                <div className="relative">
                  <input
                    type={showApiKey ? "text" : "password"}
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={
                      activeModel === 'gemini' 
                        ? 'AI Studio 的 Gemini 密钥' 
                        : 'DeepSeek API 密钥 (Bearer Token)'
                    }
                    className="w-full bg-white border border-slate-200 focus:border-emerald-500 rounded-lg py-1.5 pl-3 pr-8.5 text-xs text-slate-800 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowApiKey(!showApiKey)}
                    className="absolute right-2 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    {showApiKey ? <EyeOff size={13} /> : <Eye size={13} />}
                  </button>
                </div>
              </div>

            </div>

            <div className="flex items-center justify-between gap-4 mt-3 pt-3 border-t border-slate-200/80">
              <span className="text-[8px] text-slate-400 leading-normal max-w-md font-sans">
                * 静态网络环境 (GitHub Pages) 下所有请求均通过您的 API 密钥直接与官方接口通信。
              </span>
              <button
                type="button"
                onClick={handleSaveConfig}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer transition shadow-xs"
              >
                {saveStatus ? <Check size={11} /> : null}
                <span>{saveStatus ? "保存成功" : "保存并确定"}</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Dialog Stream Area */}
      <div className="flex-1 min-h-[300px] max-h-[460px] overflow-y-auto mb-4 border border-slate-100 rounded-xl p-4 bg-slate-50/40 space-y-4 scrollbar-thin scroll-smooth" id="dialog-stream-scroller">
        
        {messages.map((item, idx) => {
          const isUser = item.role === 'user';
          return (
            <div 
              key={item.id || idx} 
              className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar circle */}
              <div className={`w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 select-none ${
                isUser 
                  ? "bg-slate-200 text-slate-700 border border-slate-350" 
                  : "bg-emerald-600 text-white shadow-sm"
              }`}>
                {isUser ? "用" : "学"}
              </div>

              {/* Message body balloon */}
              <div className={`max-w-[85%] rounded-2xl p-3.5 relative ${
                isUser 
                  ? "bg-slate-100 border border-slate-200 text-slate-800 rounded-tr-none text-right" 
                  : "bg-white border border-slate-150/80 text-slate-850 rounded-tl-none text-left shadow-xs"
              }`}>
                
                {/* User/AI Subtitles metadata */}
                {!isUser && (
                  <div className="flex items-center gap-2 mb-1.5 border-b border-slate-100 pb-1.5">
                    <span className="text-[8px] font-black tracking-widest text-emerald-700 uppercase font-mono">
                      {item.modelUsed || "LimitVerse AI 智能学者"}
                    </span>
                    <span className="text-[8.5px] font-mono text-slate-400 font-bold ml-auto leading-none">
                      {item.timestamp}
                    </span>
                  </div>
                )}
                
                {/* R1 Deep reasoning bubble section */}
                {item.reasoning && (
                  <div className="mb-3 p-2.5 bg-slate-50 border-l-[3px] border-indigo-400 rounded-lg text-[10.5px] text-slate-500 font-mono select-none">
                    <div className="font-extrabold uppercase text-[8.5px] tracking-wider text-indigo-750 mb-1">
                      Thinking process (DeepSeek-V4-Pro 深度推导轨迹):
                    </div>
                    <div className="whitespace-pre-line leading-relaxed italic">{item.reasoning}</div>
                  </div>
                )}

                {/* LaTeX-Math parsed output rendering */}
                <div className="text-xs space-y-1 select-text">
                  {renderParagraphWithMath(item.content)}
                </div>

                {isUser && (
                  <span className="text-[8px] font-mono font-bold text-slate-400 block mt-1 leading-none text-right">
                    {item.timestamp}
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {/* Streaming / loading placeholder */}
        {loading && (
          <div className="flex items-start gap-2.5">
            <div className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow-sm shrink-0 select-none animate-pulse">
              <Sparkles size={11} className="animate-spin text-white" />
            </div>
            <div className="bg-white border border-slate-200 text-slate-600 text-xs rounded-2xl rounded-tl-none p-3.5 shadow-xs max-w-[80%] flex items-center gap-2 animate-pulse">
              <RefreshCw size={13} className="animate-spin text-emerald-500" />
              <span className="font-sans">大模型正在认真梳理命题理论，请稍候...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {errorMsg && (
        <div className="p-3 mb-3 bg-rose-50 border border-rose-150 text-rose-850 text-xs rounded-xl flex items-start gap-2 animate-fade-in font-sans leading-relaxed">
          <AlertCircle size={14} className="text-rose-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="font-extrabold text-rose-950 flex justify-between items-center mb-0.5">
              <span>提问遇到状况 (Dialogue Interrupted)：</span>
              <button 
                type="button" 
                onClick={() => setErrorMsg(null)} 
                className="text-[9px] text-slate-400 hover:text-slate-600 underline font-mono cursor-pointer"
              >
                关闭警告
              </button>
            </div>
            <p className="text-[11px]">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* Preset Topics Quick Panel for extreme simple usage */}
      <div className="border-t border-slate-100 pt-3.5 mb-3" id="preset-issues-panel">
        <p className="text-[9px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2 font-mono flex items-center gap-1 select-none">
          <BookOpen size={11} className="text-purple-500" />
          <span>💡 极简经典课题咨询面板 (点击即刻获取学者级答疑 - 免配密钥)</span>
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRESET_ISSUES.map((issue, idx) => (
            <button
              key={idx}
              type="button"
              disabled={loading}
              onClick={() => loadPresetChoice(issue)}
              className="px-3 py-2 text-left bg-slate-50 hover:bg-slate-100 border border-slate-200/80 hover:border-slate-300 rounded-xl transition duration-200 text-[10.5px] text-slate-650 hover:text-slate-800 cursor-pointer flex justify-between items-center group shadow-xs disabled:opacity-50"
            >
              <div className="truncate pr-2">
                <span className="text-emerald-650 font-bold mr-1.5 font-mono select-none">#{issue.topic}</span>
                <span className="font-medium font-sans">{issue.question}</span>
              </div>
              <ChevronRight size={12} className="text-slate-400 group-hover:text-slate-700 transition shrink-0 transform translate-x-0.5" />
            </button>
          ))}
        </div>
      </div>

      {/* Text form submittals */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendMessage();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={apiKey.trim() ? "在此输入您任何学术公式、项目逻辑、技术疑问..." : "在此输入自由提问 (输入后需在设置键入您的 API-Key) ..."}
          className="flex-1 border border-slate-200 hover:border-slate-350 focus:border-emerald-500/80 rounded-xl px-4 py-2 text-xs text-slate-850 placeholder-slate-400 outline-none transition"
          disabled={loading}
          id="dialogue-chat-input"
        />
        <button
          type="submit"
          disabled={loading || !inputValue.trim()}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-bold text-xs px-4 rounded-xl transition flex items-center gap-1 shrink-0 shadow-sm cursor-pointer"
        >
          <span>发送</span>
          <Send size={11} />
        </button>
      </form>
    </div>
  );
}
