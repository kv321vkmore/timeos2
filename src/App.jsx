import React, { useState, useEffect, useRef } from 'react';
import { Mic, CheckCircle2, Circle, Clock, LayoutDashboard, User, Edit3, Bell, BellOff, ArrowUp, Sparkles, RefreshCw, TrendingUp, Zap, Target, Award, Calendar, Sun, Moon, Plus, Trash2, X, Settings, Shield, Share2, ChevronLeft, ChevronRight, BarChart3, PieChart, LogOut, Info, Send, Crown, GripVertical, Bot, ChevronDown, ChevronUp, Check, Play, BrainCircuit, CalendarDays, MousePointer2, Lightbulb, AlertCircle, Activity, Repeat, Goal } from 'lucide-react';

/**
 * TIMEOS v6.4 (Fix)
 * 修复：补全 renderDailySchedule 函数，确保计划页日程视图正常渲染
 */

// --- 工具函数 ---

const useSpeechRecognition = (onResult, onEnd, isSimulation = true) => {
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const simulationInterval = useRef(null);

  const startListening = () => {
    setIsListening(true);

    if (!isSimulation && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = 'zh-CN';
      recognition.continuous = true;
      recognition.interimResults = true;

      let finalTranscript = '';

      recognition.onresult = (event) => {
        let interimTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
            onResult(finalTranscript);
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
      };

      recognition.onerror = () => { setIsListening(false);
        onEnd(finalTranscript); };
      recognition.onend = () => { setIsListening(false);
        onEnd(finalTranscript); };
      recognitionRef.current = recognition;
      recognition.start();

    } else {
      const targetText = "上午10点做项目汇报，需要准备PPT和数据，然后下午2点团队头脑风暴，接着晚上8点去健身房";
      let currentIndex = 0;
      if (simulationInterval.current) clearInterval(simulationInterval.current);
      simulationInterval.current = setInterval(() => {
        currentIndex++;
        const currentChunk = targetText.substring(0, currentIndex);
        onResult(currentChunk);
        if (currentIndex >= targetText.length) {
          clearInterval(simulationInterval.current);
          setTimeout(() => { setIsListening(false);
            onEnd(targetText); }, 800);
        }
      }, 100);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    if (simulationInterval.current) clearInterval(simulationInterval.current);
    setIsListening(false);
    onEnd("");
  };

  return { isListening, startListening, stopListening };
};

const parseToSchedule = (text) => {
  if (!text) return [];
  const newTasks = [];
  const segments = text.split(/[,，。.;；?？!！\n\s]+|然后|接着|还有|以及|顺便|之后/);

  let lastHour = 9;

  segments.forEach((seg, index) => {
    if (seg.length < 2) return;
    let timeStr = "09:00";
    let sortTime = 540;
    let hour = -1;
    let minute = 0;

    if (seg.includes("早上") || seg.includes("上午")) {
      const match = seg.match(/(\d+)/);
      if (match) hour = parseInt(match[1]);
    } else if (seg.includes("中午")) {
      const match = seg.match(/(\d+)/);
      hour = match ? (parseInt(match[1]) < 12 ? parseInt(match[1]) + 12 : 12) : 12;
    } else if (seg.includes("下午") || seg.includes("晚上")) {
      const match = seg.match(/(\d+)/);
      if (match) {
        let h = parseInt(match[1]);
        if (h < 12) h += 12;
        hour = h;
      }
    } else {
      const match = seg.match(/(\d+)(:|点)/);
      if (match) hour = parseInt(match[1]);
    }

    const minMatch = seg.match(/(\d+)分/);
    if (minMatch) minute = parseInt(minMatch[1]);
    else if (seg.includes(":")) {
      const parts = seg.split(":");
      if (parts.length > 1) {
        const m = parseInt(parts[1]);
        if (!isNaN(m)) minute = m;
      }
    }

    if (hour !== -1) {
      if (hour >= 24) hour = hour % 24;
      lastHour = hour;
    } else {
      hour = lastHour + 1;
      lastHour = hour;
    }

    timeStr = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    sortTime = hour * 60 + minute;

    const content = seg.replace(/早上|上午|中午|下午|晚上|\d+[:点]\d*|分|去|有个|一个|做|准备/g, '').trim();

    const mockSubtasks = [];
    let tags = [];
    let insight = "";
    let duration = 60;

    if (content.includes("汇报") || content.includes("PPT")) {
      mockSubtasks.push({ id: Date.now() + Math.random(), content: `梳理核心数据指标`, time: '15m', completed: false });
      mockSubtasks.push({ id: Date.now() + Math.random() + 1, content: `制作幻灯片大纲`, time: '20m', completed: false });
      tags = ["🔥 核心攻坚", "💼 工作"];
      insight = "建议在上午精力最充沛时进行。";
      duration = 90;
    } else if (content.includes("头脑风暴") || content.includes("会议")) {
      mockSubtasks.push({ id: Date.now() + Math.random(), content: `准备会议议程`, time: '10m', completed: false });
      tags = ["⚡️ 动能充沛"];
      insight = "适合发散性思维。";
      duration = 60;
    } else {
      mockSubtasks.push({ id: Date.now() + Math.random(), content: `执行步骤一`, time: '10m', completed: false });
      tags = ["📅 待办"];
      insight = "常规任务，保持专注即可。";
      duration = 30;
    }

    if (content && content.length > 1) {
      newTasks.push({
        id: Date.now() + Math.random(),
        time: timeStr,
        sortTime: sortTime,
        content: content,
        completed: false,
        reminder: false,
        expanded: false,
        subtasks: mockSubtasks,
        tags: tags,
        insight: insight,
        duration: duration,
        type: 'new'
      });
    }
  });
  return newTasks.sort((a, b) => (a.sortTime || 9999) - (b.sortTime || 9999));
};

const playSound = (type = 'tick') => {
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);
    const now = ctx.currentTime;

    if (type === 'tick') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.05);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      osc.connect(gainNode);
      osc.start();
      osc.stop(now + 0.1);
    } else if (type === 'bell') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(2000, now);
      osc.frequency.exponentialRampToValueAtTime(1500, now + 0.15);
      gainNode.gain.setValueAtTime(0, now);
      gainNode.gain.linearRampToValueAtTime(0.3, now + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.connect(gainNode);
      osc.start();
      osc.stop(now + 0.5);
    } else if (type === 'delete') {
      const bufferSize = ctx.sampleRate * 0.2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 800;
      gainNode.gain.setValueAtTime(0.4, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
      noise.connect(filter);
      filter.connect(gainNode);
      noise.start();
    } else if (type === 'success') {
      const freqs = [523.25, 659.25, 783.99, 1046.50];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(f, now + i * 0.04);
        const oscGain = ctx.createGain();
        oscGain.connect(ctx.destination);
        oscGain.gain.setValueAtTime(0, now);
        oscGain.gain.linearRampToValueAtTime(0.1, now + i * 0.04 + 0.05);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 1.2);
        osc.connect(oscGain);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 1.5);
      });
    } else if (type === 'ambient') {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(400, now);
      gainNode.gain.setValueAtTime(0.03, now);
      gainNode.gain.linearRampToValueAtTime(0, now + 0.15);
      osc.connect(gainNode);
      osc.start();
      osc.stop(now + 0.15);
    }
  } catch (e) {}
};

// --- 可视化组件 ---

const RadarChart = ({ data, size = 200, isDarkMode }) => {
  const center = size / 2;
  const radius = size * 0.4;
  const categories = ['专注', '效率', '平衡', '休息', '成长'];
  const values = data || [80, 70, 60, 90, 75];
  const getPoint = (value, index, total) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (value / 100) * radius;
    return { x: center + r * Math.cos(angle), y: center + r * Math.sin(angle) };
  };
  const points = values.map((v, i) => getPoint(v, i, 5)).map(p => `${p.x},${p.y}`).join(' ');
  const axisColor = isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.1)";
  const textColor = isDarkMode ? "#94a3b8" : "#64748b";
  return (
    <svg width={size} height={size} className="overflow-visible">
      {[100, 75, 50, 25].map((level, i) => (
        <polygon key={i} points={Array(5).fill(level).map((v, i) => getPoint(v, i, 5)).map(p => `${p.x},${p.y}`).join(' ')} fill="none" stroke={axisColor} strokeWidth="1" />
      ))}
      {Array(5).fill(0).map((_, i) => { const p = getPoint(100, i, 5); return <line key={i} x1={center} y1={center} x2={p.x} y2={p.y} stroke={axisColor} strokeWidth="1" />; })}
      <polygon points={points} fill="rgba(245, 158, 11, 0.2)" stroke="#f59e0b" strokeWidth="2" className="drop-shadow-lg animate-fade-in" />
      {categories.map((cat, i) => { const p = getPoint(120, i, 5); return <text key={i} x={p.x} y={p.y} fill={textColor} fontSize="10" textAnchor="middle" alignmentBaseline="middle">{cat}</text>; })}
    </svg>
  );
};

const EnergyWaveChart = ({ isDarkMode }) => {
  const points = [
    { h: 8, v: 30 }, { h: 9, v: 60 }, { h: 10, v: 90 }, { h: 11, v: 85 }, { h: 12, v: 50 },
    { h: 13, v: 40 }, { h: 14, v: 70 }, { h: 15, v: 95 }, { h: 16, v: 80 }, { h: 17, v: 60 },
    { h: 18, v: 50 }, { h: 19, v: 75 }, { h: 20, v: 60 }, { h: 21, v: 40 }
  ];
  const width = 300;
  const height = 100;
  const maxVal = 100;
  const mappedPoints = points.map((p, i) => ({
    x: (i / (points.length - 1)) * width,
    y: height - (p.v / maxVal) * height
  }));

  let d = `M ${mappedPoints[0].x} ${mappedPoints[0].y}`;
  for (let i = 0; i < mappedPoints.length - 1; i++) {
    const p0 = mappedPoints[i];
    const p1 = mappedPoints[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` Q ${p0.x} ${p0.y} ${midX} ${(p0.y + p1.y) / 2} T ${p1.x} ${p1.y}`;
  }

  const fillD = `${d} L ${width} ${height} L 0 ${height} Z`;
  const gradientId = "energyGradientSmooth";

  return (
    <div className="w-full relative h-[120px] flex items-end">
            <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
                <defs>
                    <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                    </linearGradient>
                </defs>
                <path d={fillD} fill={`url(#${gradientId})`} className="animate-fade-in" />
                <path d={d} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="animate-fade-in drop-shadow-md" />
                {points.map((p, i) => {
                    if ((i > 0 && i < points.length - 1 && p.v > points[i-1].v && p.v > points[i+1].v) || p.v > 90) {
                        const x = (i / (points.length - 1)) * 100;
                        const y = 100 - p.v;
                        return (
                            <g key={i}>
                                <circle cx={`${x}%`} cy={`${y}%`} r="6" fill="#f59e0b" opacity="0.3" className="animate-ping" />
                                <circle cx={`${x}%`} cy={`${y}%`} r="3" fill="#fff" stroke="#f59e0b" strokeWidth="2" />
                            </g>
                        )
                    }
                    return null;
                })}
            </svg>
            <div className={`absolute bottom-0 w-full flex justify-between text-[9px] ${isDarkMode ? 'text-slate-500' : 'text-slate-400'} font-mono`}>
                <span>08:00</span>
                <span>12:00</span>
                <span>16:00</span>
                <span>20:00</span>
            </div>
            <div className={`absolute top-0 left-2 text-[9px] ${isDarkMode ? 'text-amber-500' : 'text-amber-600'} font-bold`}>ENERGY LEVEL</div>
        </div>
  )
};

const PeriodStats = ({ type, isDarkMode }) => {
  const weekData = [2, 4.5, 3, 7.5, 6, 2.5, 1]; // Mon-Sun
  const monthData = [
    { label: 'Work', val: 45, color: '#3b82f6', glow: 'rgba(59,130,246,0.6)' },
    { label: 'Meet', val: 20, color: '#a855f7', glow: 'rgba(168,85,247,0.6)' },
    { label: 'Grow', val: 15, color: '#10b981', glow: 'rgba(16,185,129,0.6)' },
    { label: 'Rest', val: 20, color: '#f59e0b', glow: 'rgba(245,158,11,0.6)' },
  ];

  if (type === 'week') {
    const width = 300;
    const height = 100;
    const maxVal = 10;
    const points = weekData.map((val, i) => ({
      x: (i / (weekData.length - 1)) * width,
      y: height - (val / maxVal) * height
    }));

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i];
      const p1 = points[i + 1];
      const cp1x = p0.x + (p1.x - p0.x) / 2;
      const cp1y = p0.y;
      const cp2x = p1.x - (p1.x - p0.x) / 2;
      const cp2y = p1.y;
      d += ` C ${cp1x} ${cp1y} ${cp2x} ${cp2y} ${p1.x} ${p1.y}`;
    }

    const fillD = `${d} L ${width} ${height} L 0 ${height} Z`;

    return (
      <div className="w-full h-32 relative">
                <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="overflow-visible">
                    <defs>
                        <linearGradient id="weekGradient" x1="0" x2="0" y1="0" y2="1">
                            <stop offset="0%" stopColor={isDarkMode ? "#f59e0b" : "#f59e0b"} stopOpacity="0.5" />
                            <stop offset="100%" stopColor={isDarkMode ? "#f59e0b" : "#f59e0b"} stopOpacity="0" />
                        </linearGradient>
                    </defs>
                    <path d={fillD} fill="url(#weekGradient)" className="animate-fade-in" />
                    <path d={d} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" className="animate-fade-in" />
                    {points.map((p, i) => (
                        <circle key={i} cx={p.x} cy={p.y} r="3" fill="#0f1115" stroke="#f59e0b" strokeWidth="2" className="transition-all hover:r-4" />
                    ))}
                </svg>
                <div className="flex justify-between mt-2 text-[10px] font-mono opacity-50 px-1">
                    {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d,i) => <span key={i}>{d}</span>)}
                </div>
            </div>
    )
  }

  if (type === 'month') {
    const size = 200;
    const center = size / 2;
    const radius = 70;
    let startAngle = 0;

    const polarToCartesian = (centerX, centerY, radius, angleInDegrees) => {
      const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
      return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
      };
    }

    const describeArc = (x, y, radius, startAngle, endAngle) => {
      const start = polarToCartesian(x, y, radius, endAngle);
      const end = polarToCartesian(x, y, radius, startAngle);
      const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
      const d = [
        "M", start.x, start.y,
        "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y
      ].join(" ");
      return d;
    }

    return (
      <div className="flex flex-col items-center">
                <div className="relative w-48 h-48 flex items-center justify-center my-2">
                    <div className={`absolute inset-0 rounded-full blur-[40px] opacity-20 bg-gradient-to-tr from-blue-500 via-purple-500 to-amber-500 animate-pulse`}></div>
                    
                    <svg width="100%" height="100%" viewBox={`0 0 ${size} ${size}`} className="overflow-visible animate-spin-slow">
                        <circle cx={center} cy={center} r={radius} fill="none" stroke={isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.05)"} strokeWidth="1" />
                        {monthData.map((item, index) => {
                            const angle = (item.val / 100) * 360;
                            const gap = 10; 
                            const endAngle = startAngle + angle - gap;
                            const path = describeArc(center, center, radius, startAngle, endAngle > startAngle ? endAngle : startAngle + 0.1);
                            startAngle += angle;
                            return (
                                <g key={index}>
                                    <path 
                                        d={path} 
                                        fill="none" 
                                        stroke={item.color} 
                                        strokeWidth="8" 
                                        strokeLinecap="round"
                                        className="opacity-90 hover:opacity-100 transition-opacity"
                                    />
                                </g>
                            );
                        })}
                    </svg>

                    <div className="absolute flex flex-col items-center justify-center z-10 pointer-events-none">
                         <span className={`text-[10px] ${isDarkMode ? 'text-slate-400' : 'text-slate-500'} uppercase tracking-widest`}>Total</span>
                         <span className={`text-2xl font-light ${isDarkMode ? 'text-white' : 'text-slate-800'} tabular-nums`}>186<span className="text-xs ml-0.5">h</span></span>
                    </div>
                </div>
            </div>
    )
  }
  return null;
}

// --- 主应用组件 ---

export default function App() {
  const [activeTab, setActiveTab] = useState('plan');
  const [planView, setPlanView] = useState('schedule');
  const [reviewView, setReviewView] = useState('daily');
  const [showSettings, setShowSettings] = useState(false);
  const [inputText, setInputText] = useState('');

  // Tasks state
  const [tasks, setTasks] = useState([
    { id: 1, time: '07:30', sortTime: 450, content: '晨间冥想 & 唤醒', completed: true, reminder: true, expanded: false, tags: ['✨ 晨间例行', '💤 深度睡眠'], duration: 30, insight: '良好的睡眠是高效的一天之始。', subtasks: [{ id: 100, content: '记录睡眠质量', time: '5m', completed: true }] },
    { id: 2, time: '09:00', sortTime: 540, content: '晨会 / 目标对齐', completed: true, reminder: false, expanded: false, tags: ['🔥 核心攻坚'], duration: 45, insight: '会议前建议深呼吸调整状态。', subtasks: [{ id: 101, content: '同步昨日进度', time: '10m', completed: true }] },
    { id: 3, time: '14:00', sortTime: 840, content: '项目方案评审', completed: false, reminder: false, expanded: false, tags: ['⚡️ 动能充沛'], duration: 60, insight: '与跨部门协作的高效时段。', subtasks: [] },
    { id: 4, time: '14:00', sortTime: 840, content: '客户电话沟通', completed: false, reminder: false, expanded: false, tags: ['📞 沟通'], duration: 30, insight: '保持耐心。', subtasks: [] },
  ]);

  const [coachTasks, setCoachTasks] = useState([]);
  const [reviewLogs, setReviewLogs] = useState([]);
  const [aiFeedback, setAiFeedback] = useState(null);
  const [timeRange, setTimeRange] = useState('week');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [showConfirmation, setShowConfirmation] = useState(false);

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [editContent, setEditContent] = useState('');

  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [passwordProtection, setPasswordProtection] = useState(false);

  const [draggedItemIndex, setDraggedItemIndex] = useState(null);

  // Swipe State
  const [touchStart, setTouchStart] = useState(null);
  const [touchEnd, setTouchEnd] = useState(null);

  // 粒子背景
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let width = window.innerWidth > 450 ? 450 : window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;
    const particles = Array(30).fill().map(() => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      size: Math.random() * 1.5 + 0.5,
      alpha: Math.random() * 0.5 + 0.1
    }));
    let animationId;
    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 0.5;
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
        ctx.fillStyle = isDarkMode ? `rgba(251, 191, 36, ${p.alpha})` : `rgba(217, 119, 6, ${p.alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        for (let j = i; j < particles.length; j++) {
          const dx = p.x - particles[j].x,
            dy = p.y - particles[j].y,
            d = Math.sqrt(dx * dx + dy * dy);
          if (d < 80) {
            ctx.strokeStyle = isDarkMode ? `rgba(255, 255, 255, ${0.08 - d/1000})` : `rgba(0, 0, 0, ${0.05 - d/1000})`;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      });
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationId);
  }, [isDarkMode]);

  useEffect(() => { const hour = new Date().getHours();
    setIsDarkMode(hour < 6 || hour >= 18); }, []);

  // Voice Inputs (Plan Input) - 保持实时更新
  const { isListening: isPlanListening, startListening: startPlanListening } = useSpeechRecognition((text) => {
    setInputText(text); // 实时显示在输入框
  }, () => { playSound('ambient'); });

  // Voice Inputs (Coach) - 移至 onEnd
  const { isListening: isCoachListening, startListening: startCoachListening } = useSpeechRecognition(
    (text) => {}, // 忽略流式
    (finalText) => {
      if (!finalText) return;
      const newProposed = parseToSchedule("修改后：" + finalText);
      setCoachTasks(prev => [...prev, ...newProposed].sort((a, b) => (a.sortTime || 9999) - (b.sortTime || 9999)));
      playSound('success');
    }
  );

  // Voice Inputs (Review) - 移至 onEnd
  const { isListening: isReviewListening, startListening: startReviewListening } = useSpeechRecognition(
    (text) => {}, // 忽略流式
    (finalText) => {
      if (finalText && finalText.length > 2) {
        setReviewLogs(prev => [{ id: Date.now(), time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), content: finalText }, ...prev]);
        playSound('success');
      }
    }
  );

  // VIEW SWITCHING - SYNC LOGIC
  const switchToCoachView = (proposedTasks = []) => {
    const pendingTasks = tasks.filter(t => !t.completed);
    const merged = [...pendingTasks, ...proposedTasks].sort((a, b) => (a.sortTime || 9999) - (b.sortTime || 9999));
    setCoachTasks(merged);
    setPlanView('coach');
    playSound('ambient');
  };

  const handleInputConfirm = () => {
    if (inputText.length > 0) {
      const proposed = parseToSchedule(inputText);
      switchToCoachView(proposed);
      setInputText('');
      playSound('success');
    }
  };

  const handleAdoptSchedule = () => {
    const completedTasks = tasks.filter(t => t.completed);
    const newSchedule = [...completedTasks, ...coachTasks].sort((a, b) => (a.sortTime || 9999) - (b.sortTime || 9999));
    setTasks(newSchedule);
    setCoachTasks([]);
    setPlanView('schedule');
    playSound('success');
  };

  const handleMicClick = () => { playSound('ambient');
    startPlanListening(); };

  const applyInsight = (taskId) => {
    playSound('success');
    setShowConfirmation(true);
    setTimeout(() => setShowConfirmation(false), 3000);
  };

  const getActiveList = () => planView === 'coach' ? coachTasks : tasks;
  const updateActiveList = (newList) => planView === 'coach' ? setCoachTasks(newList) : setTasks(newList);

  const toggleTask = (id) => {
    if (planView === 'coach') return;
    const list = getActiveList();
    updateActiveList(list.map(t => { if (t.id === id) t.completed ? playSound('tick') : playSound('success'); return t.id === id ? { ...t, completed: !t.completed } : t }));
  };

  const toggleSubtask = (taskId, subtaskId) => {
    const list = getActiveList();
    updateActiveList(list.map(t => { if (t.id === taskId) { return { ...t, subtasks: t.subtasks.map(st => st.id === subtaskId ? { ...st, completed: !st.completed } : st) }; } return t; }));
    playSound('tick');
  };

  const toggleExpand = (id) => {
    const list = getActiveList();
    updateActiveList(list.map(t => t.id === id ? { ...t, expanded: !t.expanded } : t));
    playSound('ambient');
  };

  const toggleReminder = (id) => {
    const list = getActiveList();
    const task = list.find(t => t.id === id);
    if (task) {!task.reminder ? playSound('bell') : playSound('tick'); }
    updateActiveList(list.map(t => t.id === id ? { ...t, reminder: !t.reminder } : t));
  };

  const deleteTask = (id) => {
    const list = getActiveList();
    playSound('delete');
    updateActiveList(list.filter(t => t.id !== id));
  };

  const startEditing = (task) => { setEditingTaskId(task.id);
    setEditContent(task.content); };
  const saveEditing = () => {
    if (editingTaskId) {
      const list = getActiveList();
      updateActiveList(list.map(t => t.id === editingTaskId ? { ...t, content: editContent } : t));
      setEditingTaskId(null);
      playSound('tick');
    }
  };

  const addManualTask = () => {
    const list = getActiveList();
    const lastTask = list[list.length - 1];
    let nextTime = "09:00";
    let nextSortTime = 540;
    if (lastTask) {
      nextSortTime = (lastTask.sortTime || 540) + 60;
      const h = Math.floor(nextSortTime / 60) % 24;
      const m = nextSortTime % 60;
      nextTime = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    }

    const newTask = {
      id: Date.now(),
      time: nextTime,
      sortTime: nextSortTime,
      content: "新日程",
      completed: false,
      reminder: false,
      expanded: true,
      tags: ["手动"],
      subtasks: [{ id: Date.now() + 1, content: "准备工作", time: "10m", completed: false }, { id: Date.now() + 2, content: "核心事项", time: "30m", completed: false }],
      type: 'new'
    };
    updateActiveList([...list, newTask]);
    playSound('success');
  };

  const onDragStart = (e, index) => { setDraggedItemIndex(index);
    e.dataTransfer.effectAllowed = "move"; };
  const onDragOver = (e, index) => {
    e.preventDefault();
    if (draggedItemIndex === index || draggedItemIndex === null) return;

    const list = [...getActiveList()];
    const timeAnchors = list.map(t => ({ time: t.time, sortTime: t.sortTime }));
    const itemToMove = list[draggedItemIndex];
    list.splice(draggedItemIndex, 1);
    list.splice(index, 0, itemToMove);
    const anchoredList = list.map((task, i) => ({ ...task, time: timeAnchors[i].time, sortTime: timeAnchors[i].sortTime }));

    updateActiveList(anchoredList);
    setDraggedItemIndex(index);
  };
  const onDragEnd = () => setDraggedItemIndex(null);

  // Swipe Logic
  const onTouchStart = (e) => { setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientX); };
  const onTouchMove = (e) => setTouchEnd(e.targetTouches[0].clientX);

  const handlePlanSwipe = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (planView === 'input' && isLeftSwipe) { switchToCoachView(); } else if (planView === 'coach') {
      if (isRightSwipe) { setPlanView('input');
        playSound('ambient'); }
      if (isLeftSwipe) { handleAdoptSchedule(); }
    } else if (planView === 'schedule') {
      if (isRightSwipe) { switchToCoachView(); }
    }
  };

  const handleReviewSwipe = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const views = ['daily', 'goals', 'habits'];
    const currentIndex = views.indexOf(reviewView);
    if (distance > 50 && currentIndex < views.length - 1) { setReviewView(views[currentIndex + 1]);
      playSound('ambient'); }
    if (distance < -50 && currentIndex > 0) { setReviewView(views[currentIndex - 1]);
      playSound('ambient'); }
  };

  const generateReview = () => { playSound('success');
    setAiFeedback({ score: 88, radarData: [85, 75, 70, 90, 80], analysis: "今天的状态不错，心流时间充足。", energyPeak: "high" }); };

  const theme = { bg: isDarkMode ? 'bg-[#0f1115]' : 'bg-[#f8f9fa]', text: isDarkMode ? 'text-slate-200' : 'text-slate-700', textMuted: isDarkMode ? 'text-slate-500' : 'text-slate-400', cardBg: isDarkMode ? 'bg-[#161920]' : 'bg-white', cardBorder: isDarkMode ? 'border-slate-800' : 'border-slate-200', accent: isDarkMode ? 'text-amber-500' : 'text-amber-600', navBg: isDarkMode ? 'bg-[#1a1d26]/90' : 'bg-white/90', settingGroupBg: isDarkMode ? 'bg-[#161920]' : 'bg-white' };

  // --- Components ---

  const TaskItem = ({ task, index, isCoachMode = false, groupInfo }) => (
    <div 
        className={`relative group select-none transition-all duration-300 mb-5`}
        draggable="true"
        onDragStart={(e) => onDragStart(e, index)}
        onDragOver={(e) => onDragOver(e, index)}
        onDragEnd={onDragEnd}
      >
        <div className="absolute left-0 top-0 bottom-0 w-[50px] flex flex-col items-center cursor-grab active:cursor-grabbing rounded-l-xl transition-colors">
            {groupInfo.isFirst && (
                <div className={`mt-3 text-xs font-mono tracking-tighter ${task.completed ? 'text-slate-500' : theme.accent} absolute top-0 z-20 bg-[#0f1115] py-1`}>
                    {task.time}
                </div>
            )}
            
            {groupInfo.count > 1 && (
                <div className={`absolute w-[2px] bg-amber-500/50 left-[24px] z-0
                    ${groupInfo.isFirst ? 'top-6 bottom-[-20px]' : ''}
                    ${groupInfo.isLast ? 'top-[-20px] bottom-6' : ''}
                    ${!groupInfo.isFirst && !groupInfo.isLast ? 'top-[-20px] bottom-[-20px]' : ''}
                `}></div>
            )}

            <div className="mt-8 text-slate-600 opacity-0 group-hover:opacity-50 transition-opacity">
                <GripVertical size={12} />
            </div>
        </div>

        <div className={`absolute left-[48px] top-[14px] w-[9px] h-[9px] rounded-full border ${isDarkMode ? 'border-[#0f1115]' : 'border-white'} z-10 ${task.completed ? 'bg-emerald-500/50 scale-90' : 'bg-amber-500'} ${draggedItemIndex === index ? 'scale-125 shadow-[0_0_15px_rgba(245,158,11,0.8)]' : ''}`}></div>
        
        <div className={`ml-[65px] p-4 rounded-xl border backdrop-blur-md transition-all duration-200 shadow-sm
            ${editingTaskId === task.id ? 'ring-1 ring-amber-500' : 'hover:border-amber-500/30'}
            ${task.completed ? (isDarkMode ? 'bg-slate-900/20 border-slate-800/30 opacity-60' : 'bg-slate-100 border-slate-200 opacity-60') : (isDarkMode ? 'bg-[#161920] border-slate-800' : 'bg-white border-slate-200')}`
        }>
          <div className="flex justify-between items-start gap-3">
            <div className="flex-1">
                {task.tags && task.tags.length > 0 && (
                    <div className="flex flex-row items-center gap-2 mb-1.5 overflow-hidden">
                        <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider ${task.tags[0].includes('核心') ? 'bg-red-500/10 text-red-400' : 'bg-slate-700/30 text-slate-400'}`}>
                            {task.tags[0]}
                        </span>
                        {task.tags.length > 1 && (
                            <span className="text-[9px] text-slate-600">+{task.tags.length - 1}</span>
                        )}
                    </div>
                )}
                
                <div className="cursor-text" onClick={() => !task.completed && startEditing(task)}>
                  {editingTaskId === task.id ? (
                      <input 
                        autoFocus
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        onBlur={saveEditing}
                        onKeyDown={(e) => e.key === 'Enter' && saveEditing()}
                        className={`w-full bg-transparent border-none outline-none ${theme.text} text-sm p-0 m-0`}
                      />
                  ) : (
                      <h3 className={`text-sm font-normal tracking-wide leading-relaxed ${task.completed ? 'text-slate-500 line-through' : theme.text}`}>
                        {task.content}
                      </h3>
                  )}
                </div>
            </div>

            <div className="flex items-center gap-2 shrink-0 pt-1">
              <button 
                onClick={(e) => {e.stopPropagation(); toggleReminder(task.id)}} 
                className={`text-slate-500 hover:text-amber-500 p-1 transition-colors ${task.reminder ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]' : ''}`}
              >
                  <Bell size={14} fill={task.reminder ? "currentColor" : "none"} />
              </button>
              
              {(task.subtasks && task.subtasks.length > 0 || task.insight) && (
                  <button onClick={(e) => {e.stopPropagation(); toggleExpand(task.id)}} className="text-slate-500 hover:text-amber-500 p-1">
                      {task.expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </button>
              )}
              
              {!isCoachMode && (
                  <button onClick={() => toggleTask(task.id)} className="text-slate-400 hover:text-emerald-500">
                      {task.completed ? <CheckCircle2 size={20} className="text-emerald-500" /> : <Circle size={20} />}
                  </button>
              )}

              <button onClick={(e) => {e.stopPropagation(); deleteTask(task.id)}} className="text-slate-500 hover:text-red-500 p-1"><X size={14} /></button>
            </div>
          </div>

          {task.expanded && (
              <div className="mt-3 pt-3 border-t border-slate-700/30 space-y-3 animate-fade-in">
                  {task.subtasks && task.subtasks.length > 0 && (
                      <div className="space-y-2">
                          {task.subtasks.map(st => (
                              <div key={st.id} className="flex justify-between items-center pl-2 pr-1 py-1 rounded hover:bg-white/5 group/sub">
                                  <div className="flex items-center gap-2 flex-1">
                                      <div className={`w-1 h-1 rounded-full ${st.completed ? 'bg-emerald-500' : 'bg-slate-500'}`}></div>
                                      <span className={`text-xs ${st.completed ? 'text-slate-500 line-through' : theme.text}`}>{st.content}</span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                      <span className="text-[10px] font-mono text-slate-500 bg-slate-800/50 px-1.5 rounded">{st.time}</span>
                                      {!isCoachMode && (
                                          <button onClick={() => toggleSubtask(task.id, st.id)} className="opacity-0 group-hover/sub:opacity-100 transition-opacity text-slate-400 hover:text-emerald-500">
                                              <Check size={12} />
                                          </button>
                                      )}
                                  </div>
                              </div>
                          ))}
                      </div>
                  )}

                  {task.insight && (
                      <div className="bg-gradient-to-r from-amber-500/10 to-transparent p-3 rounded-lg border border-amber-500/20 mt-2">
                          <div className="flex items-start gap-2">
                              <Lightbulb size={14} className="text-amber-500 shrink-0 mt-0.5" />
                              <div className="flex-1">
                                  <p className="text-[10px] text-amber-200/80 leading-relaxed mb-2">{task.insight}</p>
                                  <button 
                                    onClick={() => applyInsight(task.id)}
                                    className="text-[10px] font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1"
                                  >
                                      <Sparkles size={10} /> 应用洞察优化
                                  </button>
                              </div>
                          </div>
                      </div>
                  )}
              </div>
          )}
        </div>
      </div>
  );

  const renderSettingsPanel = () => (
    <div className={`absolute inset-0 z-50 ${isDarkMode ? 'bg-[#000]' : 'bg-[#f2f2f7]'} animate-fade-in flex flex-col`}>
          <div className={`pt-safe-top px-4 pb-3 flex items-center gap-2 ${isDarkMode ? 'bg-[#161920]' : 'bg-white'} border-b ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}><button onClick={() => {setShowSettings(false); playSound('ambient');}} className={`p-2 -ml-2`}><ChevronLeft size={24} className={theme.text} /></button><h2 className={`text-base font-medium ${theme.text}`}>设置</h2></div>
          <div className="flex-1 overflow-y-auto">
              <div className={`mt-6 mb-6 ${theme.settingGroupBg} px-4 py-8 flex items-center gap-4 border-y ${theme.cardBorder}`}><div className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-amber-500 flex items-center justify-center text-white shadow-lg relative overflow-hidden group"><div className="absolute inset-0 bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity"></div><Crown size={32} strokeWidth={1.5} className="drop-shadow-md" /></div><div className="flex-1"><div className={`text-xl font-bold ${theme.text} mb-1 flex items-center gap-2`}>Nevermore <span className="bg-amber-500/20 text-amber-500 text-[10px] px-1.5 py-0.5 rounded font-normal">PRO</span></div><div className={`text-xs ${theme.textMuted}`}>TimeOS ID: 8829 3012</div></div><div className={`${theme.textMuted} opacity-50`}><ChevronRight size={20} /></div></div>
              <div className={`${theme.settingGroupBg} border-y ${theme.cardBorder} mb-6`}><div className="pl-4"><div className={`py-4 pr-4 flex justify-between items-center border-b ${theme.cardBorder}`}><span className={theme.text}>消息通知</span><button onClick={() => {setNotificationsEnabled(!notificationsEnabled); playSound('tick');}} className={`w-12 h-7 rounded-full p-1 transition-colors duration-300 ${notificationsEnabled ? 'bg-[#07c160]' : 'bg-slate-400/30'}`}><div className={`w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300 ${notificationsEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div></button></div><div className={`py-4 pr-4 flex justify-between items-center`}><span className={theme.text}>隐私与安全</span><div className="flex items-center gap-2"><span className="text-xs text-slate-500">{passwordProtection ? '已开启' : '未开启'}</span><ChevronRight size={16} className="text-slate-500 opacity-50" /></div></div></div></div>
              <div className={`${theme.settingGroupBg} border-y ${theme.cardBorder} mb-8 py-4 flex items-center justify-center cursor-pointer active:bg-slate-500/10`}><span className="text-red-500 font-medium">退出登录</span></div>
          </div>
      </div>
  );

  // --- REVIEW TAB RENDERERS ---

  const renderDailyReview = () => (
    <div className="flex flex-col h-full animate-fade-in relative px-5 pt-4 pb-28" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={() => handleReviewSwipe()}>
          {!aiFeedback ? (
            <div className="space-y-6">
               <div className={`${theme.cardBg} p-5 rounded-2xl border ${theme.cardBorder} shadow-lg relative overflow-hidden`}><div className="absolute top-0 right-0 w-20 h-20 bg-amber-500/5 rounded-full -mr-10 -mt-10"></div><h3 className={`${theme.textMuted} text-xs font-bold uppercase tracking-widest mb-3 flex items-center gap-2`}><Edit3 size={12} /> 碎片化复盘流</h3><p className={`${theme.text} text-sm mb-4 font-light`}>记录每一刻的灵感与得失。</p><button onClick={() => { playSound('ambient'); startReviewListening(); }} className={`w-full py-4 rounded-xl border border-dashed border-amber-500/30 flex flex-col items-center justify-center gap-2 transition-all active:scale-95 overflow-hidden relative ${isReviewListening ? 'bg-amber-500/10' : 'hover:bg-amber-500/5'}`}>{isReviewListening ? <div className="flex items-center gap-2 text-amber-500 relative z-10"><Mic size={20} className="animate-pulse" /> 正在记录...</div> : <div className="flex items-center gap-2 text-amber-500 relative z-10"><Mic size={20} /> 点击语音记录</div>}</button></div>
               <div className="space-y-3">{reviewLogs.map(log => (<div key={log.id} className={`${theme.cardBg} px-4 py-3 rounded-xl border ${theme.cardBorder} flex justify-between items-center animate-fade-in`}><div><div className="text-[10px] text-amber-500 font-mono mb-1">{log.time}</div><div className={`${theme.text} text-sm font-light`}>{log.content}</div></div><button onClick={() => setReviewLogs(reviewLogs.filter(l => l.id !== log.id))} className="text-slate-500 hover:text-red-400 p-2"><Trash2 size={16} /></button></div>))}</div>
               <div className="pt-4"><button onClick={generateReview} className="w-full py-4 bg-gradient-to-r from-amber-600 to-amber-500 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2"><Zap size={18} fill="currentColor" /> 生成深度分析</button></div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className={`relative overflow-hidden p-6 rounded-3xl border ${isDarkMode ? 'border-white/10' : 'border-black/5'} shadow-2xl backdrop-blur-xl bg-opacity-30 ${isDarkMode ? 'bg-slate-800/40' : 'bg-white/40'}`}>
                 <div className="absolute -top-10 -right-10 w-40 h-40 bg-amber-500/30 rounded-full blur-[60px] animate-pulse"></div>
                 <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500/20 rounded-full blur-[60px]"></div>
                 <div className="relative z-10">
                     <div className="flex justify-between items-start mb-4"><div className={`${theme.textMuted} text-xs tracking-[0.2em] uppercase font-bold`}>Efficiency Score</div><div className="bg-amber-500/20 px-2 py-1 rounded-full text-amber-500 text-[10px] font-bold">+12% vs Yesterday</div></div>
                     <div className="flex items-baseline gap-2"><span className="text-6xl font-thin tracking-tighter bg-gradient-to-br from-amber-400 to-amber-600 bg-clip-text text-transparent drop-shadow-sm">{aiFeedback.score}</span><span className={`text-xl font-light ${theme.textMuted}`}>/100</span></div>
                     <div className="mt-6"><div className="h-1 w-full bg-slate-500/20 rounded-full overflow-hidden"><div className="h-full bg-gradient-to-r from-amber-500 to-yellow-300 shadow-[0_0_10px_rgba(245,158,11,0.5)]" style={{width: `${aiFeedback.score}%`}}></div></div></div>
                 </div>
              </div>
              <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.cardBorder}`}><h3 className={`${theme.accent} text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2`}><TrendingUp size={14} /> 精力峰值曲线</h3><EnergyWaveChart isDarkMode={isDarkMode} /></div>
              <div className={`${theme.cardBg} px-4 py-3 rounded-xl border ${theme.cardBorder} flex items-start gap-3`}><Info size={16} className="text-amber-500 shrink-0 mt-0.5" /><p className={`text-xs ${theme.textMuted} leading-relaxed`}>你的精力在上午 10:00 达到峰值，这是一天中处理最困难任务的黄金时间。</p></div>
              <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.cardBorder} flex flex-col items-center`}><div className={`${theme.textMuted} text-xs tracking-widest uppercase w-full text-left mb-4`}>五维图谱</div><RadarChart data={aiFeedback.radarData} size={200} isDarkMode={isDarkMode} /></div>
              <button onClick={() => setAiFeedback(null)} className={`w-full py-3 ${theme.textMuted} text-xs hover:${theme.accent} transition-colors flex items-center justify-center gap-2`}><RefreshCw size={12} /> 重新分析</button>
            </div>
          )}
      </div>
  );

  const renderGoalManagement = () => (
    <div className="flex flex-col h-full animate-fade-in relative px-5 pt-4 pb-28" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={() => handleReviewSwipe()}>
          <div className="mb-6">
              <h2 className={`text-xl font-light ${theme.text} mb-2`}>Goal Tracker</h2>
              <p className={`text-xs ${theme.textMuted}`}>专注长期主义的胜利</p>
          </div>
          <div className="grid grid-cols-2 gap-3 mb-6">
              <div className={`${theme.cardBg} p-4 rounded-xl border ${theme.cardBorder} flex flex-col items-center justify-center h-40 relative overflow-hidden`}>
                  <div className="absolute inset-0 bg-blue-500/5"></div>
                  <div className="relative w-24 h-24 rounded-full border-4 border-blue-500/20 flex items-center justify-center">
                      <div className="absolute top-0 left-0 w-full h-full rounded-full border-4 border-blue-500 border-t-transparent border-l-transparent rotate-45"></div>
                      <span className="text-2xl font-bold text-blue-500">75%</span>
                  </div>
                  <span className={`text-[10px] mt-2 uppercase tracking-widest ${theme.textMuted}`}>年度目标达成</span>
              </div>
              <div className="flex flex-col gap-3">
                  <div className={`${theme.cardBg} flex-1 rounded-xl border ${theme.cardBorder} p-4 flex flex-col justify-center`}>
                      <span className={`text-[10px] ${theme.textMuted} uppercase`}>本月关键</span>
                      <span className={`text-lg font-medium ${theme.text}`}>产品上线</span>
                  </div>
                  <div className={`${theme.cardBg} flex-1 rounded-xl border ${theme.cardBorder} p-4 flex flex-col justify-center`}>
                      <span className={`text-[10px] ${theme.textMuted} uppercase`}>下个里程碑</span>
                      <span className={`text-lg font-medium ${theme.text}`}>12天后</span>
                  </div>
              </div>
          </div>
          <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.cardBorder}`}>
              <h3 className={`${theme.accent} text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2`}><Goal size={14} /> 目标拆解</h3>
              <div className="space-y-4">
                  <div>
                      <div className="flex justify-between text-xs mb-1"><span className={theme.text}>全栈技能进阶</span><span className="text-slate-500">60%</span></div>
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-blue-500 w-[60%]"></div></div>
                  </div>
                  <div>
                      <div className="flex justify-between text-xs mb-1"><span className={theme.text}>阅读 50 本书</span><span className="text-slate-500">42%</span></div>
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-emerald-500 w-[42%]"></div></div>
                  </div>
                  <div>
                      <div className="flex justify-between text-xs mb-1"><span className={theme.text}>体重管理</span><span className="text-slate-500">85%</span></div>
                      <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden"><div className="h-full bg-amber-500 w-[85%]"></div></div>
                  </div>
              </div>
          </div>
      </div>
  );

  const renderHabitManagement = () => (
    <div className="flex flex-col h-full animate-fade-in relative px-5 pt-4 pb-28" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={() => handleReviewSwipe()}>
          <div className="mb-6">
              <h2 className={`text-xl font-light ${theme.text} mb-2`}>Habit Loops</h2>
              <p className={`text-xs ${theme.textMuted}`}>微小的坚持，巨大的改变</p>
          </div>
          
          <div className="space-y-4">
              {[{name: '早起冥想', streak: 12, color: 'bg-indigo-500'}, {name: '阅读30分钟', streak: 5, color: 'bg-emerald-500'}, {name: '无糖饮食', streak: 21, color: 'bg-rose-500'}].map((habit, idx) => (
                  <div key={idx} className={`${theme.cardBg} p-4 rounded-xl border ${theme.cardBorder} flex flex-col gap-3`}>
                      <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                              <div className={`w-2 h-2 rounded-full ${habit.color}`}></div>
                              <span className={`text-sm font-medium ${theme.text}`}>{habit.name}</span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-slate-500">
                              <Repeat size={12} />
                              <span className="font-mono text-amber-500 font-bold">{habit.streak}</span> 天连胜
                          </div>
                      </div>
                      <div className="flex justify-between gap-1">
                          {[...Array(7)].map((_, i) => (
                              <div key={i} className={`h-8 flex-1 rounded-md ${i < 5 ? habit.color + '/80' : 'bg-slate-700/30'}`}></div>
                          ))}
                      </div>
                  </div>
              ))}
          </div>
          
          <div className={`${theme.cardBg} mt-6 p-6 rounded-2xl border ${theme.cardBorder}`}>
             <h3 className={`${theme.accent} text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2`}><Activity size={14} /> 习惯强度热力图</h3>
             <div className="grid grid-cols-7 gap-2">
                 {[...Array(28)].map((_, i) => (
                     <div key={i} className={`aspect-square rounded-sm ${Math.random() > 0.3 ? 'bg-amber-500/40' : 'bg-slate-800/50'}`}></div>
                 ))}
             </div>
          </div>
      </div>
  );

  const renderProfile = () => (
    <div className="px-5 py-6 animate-fade-in pb-28 relative z-10">
      <div className="flex items-center justify-between mb-8"><h2 className={`text-2xl font-thin ${theme.text} tracking-[0.2em]`}>我的状态</h2><div className={`${isDarkMode ? 'bg-slate-800' : 'bg-slate-200'} p-1 rounded-lg`}><button onClick={() => { setTimeRange('week'); playSound('ambient'); }} className={`px-3 py-1 text-xs rounded-md transition-all ${timeRange === 'week' ? (isDarkMode ? 'bg-slate-600 text-white' : 'bg-white text-slate-800 shadow-sm') : theme.textMuted}`}>周</button><button onClick={() => { setTimeRange('month'); playSound('ambient'); }} className={`px-3 py-1 text-xs rounded-md transition-all ${timeRange === 'month' ? (isDarkMode ? 'bg-slate-600 text-white' : 'bg-white text-slate-800 shadow-sm') : theme.textMuted}`}>月</button></div></div>
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className={`${theme.cardBg} p-5 rounded-2xl border ${theme.cardBorder} flex flex-col justify-between h-32`}><div className="flex justify-between items-start"><Clock size={16} className="text-amber-500" /><span className="text-[10px] text-emerald-500 bg-emerald-500/10 px-1.5 py-0.5 rounded flex items-center"><ArrowUp size={8} className="mr-0.5" /> {timeRange === 'week' ? '8%' : '12%'}</span></div><div><div className={`text-2xl font-light ${theme.text} mb-1`}>{timeRange === 'week' ? '42.5h' : '186h'}</div><div className={`text-[10px] ${theme.textMuted} uppercase`}>专注时长</div></div></div>
        <div className={`${theme.cardBg} p-5 rounded-2xl border ${theme.cardBorder} flex flex-col justify-between h-32`}><div className="flex justify-between items-start"><Target size={16} className="text-blue-500" /><span className={`text-[10px] ${theme.textMuted}`}>达标率</span></div><div><div className={`text-2xl font-light ${theme.text} mb-1`}>92<span className={`text-sm ${theme.textMuted}`}>%</span></div><div className={`text-[10px] ${theme.textMuted} uppercase`}>时间利用率</div></div></div>
      </div>
      <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.cardBorder} mb-6`}><div className="flex justify-between items-center mb-6"><h3 className={`${theme.textMuted} text-xs font-bold uppercase tracking-widest flex items-center gap-2`}>{timeRange === 'week' ? <BarChart3 size={14} /> : <PieChart size={14} />} {timeRange === 'week' ? '本周专注趋势' : '本月时间分布'}</h3></div><PeriodStats type={timeRange} isDarkMode={isDarkMode} /></div>
      <div className={`${theme.cardBg} p-6 rounded-2xl border ${theme.cardBorder}`}><h3 className={`${theme.accent} text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2`}><Zap size={14} /> {timeRange === 'week' ? '本周教练洞察' : '月度深度复盘'}</h3><ul className="space-y-4"><li className="flex gap-3"><div className={`w-1 h-full min-h-[40px] ${isDarkMode ? 'bg-slate-700' : 'bg-slate-200'} rounded-full`}></div><div><h4 className={`${theme.text} text-sm mb-1`}>{timeRange === 'week' ? '周二效率最高' : '工作占比健康'}</h4><p className={`text-xs ${theme.textMuted} leading-relaxed`}>{timeRange === 'week' ? '数据显示你在周二的深度工作时长达到 7.5 小时。建议下周将最核心的攻坚任务安排在周二上午。' : '本月工作时间占比 45%，符合预设的“平衡生活”目标。'}</p></div></li></ul></div>
    </div>
  );

  // --- Sub-View Renders for PLAN Tab ---

  const renderPlanInput = () => (
    <div className="flex flex-col h-full animate-fade-in px-4 pt-10" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={() => handlePlanSwipe()}>
          <div className="text-2xl font-light text-center mb-10 tracking-widest">What's on your mind?</div>
          
          <div className="flex-1 flex flex-col justify-center items-center">
              <div className={`relative w-40 h-40 rounded-full flex items-center justify-center transition-all duration-500 cursor-pointer group ${isPlanListening ? 'scale-110 shadow-[0_0_50px_rgba(245,158,11,0.3)]' : 'hover:scale-105'}`}
                   onClick={handleMicClick}>
                  <div className={`absolute inset-0 rounded-full border border-amber-500/20 ${isPlanListening ? 'animate-ping' : ''}`}></div>
                  <div className={`absolute inset-4 rounded-full border border-amber-500/40 ${isPlanListening ? 'animate-pulse' : ''}`}></div>
                  <div className="relative z-10 bg-gradient-to-br from-amber-500 to-amber-600 w-24 h-24 rounded-full flex items-center justify-center shadow-lg text-white">
                      <Mic size={32} />
                  </div>
              </div>
              <div className="mt-8 w-full max-w-xs relative">
                  <textarea 
                    value={inputText} 
                    onChange={(e) => setInputText(e.target.value)} 
                    placeholder="输入或语音..." 
                    className={`w-full h-32 ${theme.bg} ${theme.cardBorder} border rounded-2xl p-4 ${theme.text} text-sm focus:outline-none focus:border-amber-500/50 transition-all resize-none placeholder:text-slate-500 font-light text-center`} 
                  />
                  {isPlanListening && (
                      <div className="absolute bottom-2 right-2 flex gap-1">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce"></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce delay-100"></span>
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-bounce delay-200"></span>
                      </div>
                  )}
              </div>
          </div>

          <div className="pb-24 px-4">
              <button 
                onClick={handleInputConfirm}
                disabled={inputText.length === 0}
                className={`w-full py-4 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-white font-bold rounded-xl shadow-lg active:scale-95 transition-all flex items-center justify-center gap-2 ${inputText.length === 0 ? 'opacity-50 grayscale' : ''}`}
              >
                  <Sparkles size={18} /> 生成智能排程
              </button>
          </div>
      </div>
  );

  const renderCoachView = () => (
    <div className="flex flex-col h-full animate-fade-in relative" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={() => handlePlanSwipe()}>
          <div className="px-6 pt-4 pb-2">
              <div className="text-xs text-amber-500 font-bold tracking-widest uppercase mb-1">AI Coach Recommendation</div>
              <div className={`text-sm ${theme.textMuted}`}>为您规划的最佳日程，请确认或微调。</div>
          </div>

          <div className="flex-1 overflow-y-auto px-4 pt-2 pb-40 no-scrollbar relative">
              <div className="absolute left-[34px] top-0 bottom-0 w-[1px] bg-gradient-to-b from-amber-500/40 via-slate-500/10 to-transparent"></div>
              {coachTasks.length === 0 ? (
                  <div className="text-center text-slate-500 mt-20">暂无推荐，请先输入计划</div>
              ) : (
                  // Group tasks for rendering
                  (() => {
                      const groups = [];
                      coachTasks.forEach((task, index) => {
                          const lastGroup = groups[groups.length - 1];
                          if (lastGroup && lastGroup.time === task.time) {
                              lastGroup.tasks.push({ ...task, originalIndex: index });
                          } else {
                              groups.push({ time: task.time, tasks: [{ ...task, originalIndex: index }] });
                          }
                      });

                      return groups.map((group, groupIndex) => (
                          <div key={groupIndex} className="relative">
                              {group.tasks.map((task, i) => (
                                  <TaskItem 
                                      key={task.id} 
                                      task={task} 
                                      index={task.originalIndex} 
                                      isCoachMode={true} 
                                      groupInfo={{
                                          isFirst: i === 0,
                                          isLast: i === group.tasks.length - 1,
                                          count: group.tasks.length
                                      }}
                                  />
                              ))}
                          </div>
                      ));
                  })()
              )}
          </div>

          {/* Coach Bottom Actions - New Design */}
          <div className="absolute bottom-10 left-0 right-0 flex justify-center items-center gap-6 pb-8 pointer-events-auto">
              <button 
                onClick={() => isCoachListening ? null : startCoachListening()}
                className={`w-12 h-12 rounded-full ${theme.cardBg} border ${theme.cardBorder} ${theme.text} flex items-center justify-center shadow-lg active:scale-90 transition-all`}
              >
                  {isCoachListening ? <span className="animate-pulse text-amber-500">...</span> : <Mic size={20} />}
              </button>
              
              <button 
                onClick={addManualTask}
                className={`w-12 h-12 rounded-full ${theme.cardBg} border ${theme.cardBorder} text-slate-400 hover:${theme.text} flex items-center justify-center shadow-lg active:scale-90 transition-all`}
              >
                  <Plus size={24} />
              </button>

              <button 
                onClick={handleAdoptSchedule}
                className="w-14 h-14 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 text-white flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.4)] active:scale-90 transition-all"
              >
                  <Check size={28} />
              </button>
          </div>
      </div>
  );

  const renderDailySchedule = () => {
    const completedCount = tasks.filter(t => t.completed).length;
    const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

    return (
      <div className="flex flex-col h-full animate-fade-in relative px-4" onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={() => handlePlanSwipe()}>
              {/* Progress Header */}
              <div className="pt-4 pb-6">
                  <div className="flex justify-between items-end mb-2">
                      <div className={`text-2xl font-light ${theme.text}`}>Today</div>
                      <div className={`text-xs ${theme.textMuted}`}>{Math.round(progress)}% Completed</div>
                  </div>
                  <div className="h-1 w-full bg-slate-700/20 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-amber-500 to-amber-300 transition-all duration-700" style={{width: `${progress}%`}}></div>
                  </div>
              </div>

              <div className="flex-1 overflow-y-auto pb-24 no-scrollbar relative">
                  <div className="absolute left-[34px] top-0 bottom-0 w-[1px] bg-gradient-to-b from-amber-500/40 via-slate-500/10 to-transparent"></div>
                  {tasks.length === 0 ? (
                      <div className="text-center text-slate-500 mt-20 font-light">今天暂无日程，去制定计划吧</div>
                  ) : (
                      // Grouping Logic for Schedule View
                      (() => {
                          const groups = [];
                          tasks.forEach((task, index) => {
                              const lastGroup = groups[groups.length - 1];
                              if (lastGroup && lastGroup.time === task.time) {
                                  lastGroup.tasks.push({ ...task, originalIndex: index });
                              } else {
                                  groups.push({ time: task.time, tasks: [{ ...task, originalIndex: index }] });
                              }
                          });

                          return groups.map((group, groupIndex) => (
                              <div key={groupIndex} className="relative">
                                  {group.tasks.map((task, i) => (
                                      <TaskItem 
                                          key={task.id} 
                                          task={task} 
                                          index={task.originalIndex} 
                                          groupInfo={{
                                              isFirst: i === 0,
                                              isLast: i === group.tasks.length - 1,
                                              count: group.tasks.length
                                          }}
                                      />
                                  ))}
                              </div>
                          ));
                      })()
                  )}
              </div>
          </div>
    );
  };

  return (
    <div className="w-full h-screen bg-slate-900 flex items-center justify-center p-0 md:p-8">
      <div className={`relative w-full h-full md:max-w-[400px] md:max-h-[850px] md:rounded-[40px] overflow-hidden shadow-2xl transition-colors duration-500 ${theme.bg} ${isDarkMode ? 'md:border-slate-800' : 'md:border-slate-200'} md:border-[8px]`}>
        <div className="hidden md:block absolute top-0 left-1/2 -translate-x-1/2 w-[120px] h-[30px] bg-black/90 rounded-b-3xl z-50"></div>
        <canvas ref={canvasRef} className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-50" />
        
        {showSettings && renderSettingsPanel()}
        
        {/* Confirmation Banner */}
        {showConfirmation && (
            <div className="absolute top-24 left-1/2 -translate-x-1/2 z-50 bg-emerald-500/90 text-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 animate-fade-in">
                <CheckCircle2 size={16} /> 已自动优化排程
            </div>
        )}

        {/* Dynamic Header */}
        <div className={`pt-safe-top px-6 pb-2 bg-gradient-to-b ${isDarkMode ? 'from-[#0f1115] to-[#0f1115]/80' : 'from-[#f8f9fa] to-[#f8f9fa]/80'} backdrop-blur-sm z-30 shrink-0`}>
          <div className="pt-8 flex justify-between items-center">
            <div><div className="text-[10px] text-amber-500 tracking-[0.3em] font-bold mb-1 opacity-80 animate-pulse">TIMEOS</div></div>
            {activeTab === 'plan' ? (
                <div className="flex bg-slate-800/50 rounded-full p-1 border border-white/5">
                    <button onClick={() => { setPlanView('input'); playSound('ambient'); }} className={`p-2 rounded-full transition-all ${planView==='input' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500'}`}><MousePointer2 size={14} /></button>
                    <button onClick={() => { switchToCoachView(); playSound('ambient'); }} className={`p-2 rounded-full transition-all ${planView==='coach' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500'}`}><Bot size={14} /></button>
                    <button onClick={() => { setPlanView('schedule'); playSound('ambient'); }} className={`p-2 rounded-full transition-all ${planView==='schedule' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500'}`}><CalendarDays size={14} /></button>
                </div>
            ) : activeTab === 'review' ? (
                <div className="flex bg-slate-800/50 rounded-full p-1 border border-white/5">
                    <button onClick={() => { setReviewView('daily'); playSound('ambient'); }} className={`p-2 rounded-full transition-all ${reviewView==='daily' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500'}`}><Zap size={14} /></button>
                    <button onClick={() => { setReviewView('goals'); playSound('ambient'); }} className={`p-2 rounded-full transition-all ${reviewView==='goals' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500'}`}><Goal size={14} /></button>
                    <button onClick={() => { setReviewView('habits'); playSound('ambient'); }} className={`p-2 rounded-full transition-all ${reviewView==='habits' ? 'bg-amber-500 text-white shadow-lg' : 'text-slate-500'}`}><Repeat size={14} /></button>
                </div>
            ) : (
                <div className="flex items-center gap-3">
                    <button onClick={() => setIsDarkMode(!isDarkMode)} className={`p-2 rounded-full ${isDarkMode ? 'bg-slate-800 text-amber-500' : 'bg-slate-200 text-amber-600'}`}>{isDarkMode ? <Sun size={14} /> : <Moon size={14} />}</button>
                    <button onClick={() => {setShowSettings(true); playSound('ambient');}} className={`w-9 h-9 rounded-full border ${isDarkMode ? 'border-white/10 bg-white/5' : 'border-slate-200 bg-white'} flex items-center justify-center shadow-lg active:scale-95 transition-transform`}><User size={16} className={theme.textMuted} /></button>
                </div>
            )}
          </div>
        </div>

        {/* Content Area */}
        <div className="flex-1 h-[calc(100%-160px)] overflow-hidden relative z-20">
          {activeTab === 'plan' && (
              <>
                {planView === 'input' && renderPlanInput()}
                {planView === 'coach' && renderCoachView()}
                {planView === 'schedule' && renderDailySchedule()}
              </>
          )}
          {activeTab === 'review' && (
              <>
                {reviewView === 'daily' && renderDailyReview()}
                {reviewView === 'goals' && renderGoalManagement()}
                {reviewView === 'habits' && renderHabitManagement()}
              </>
          )}
          {activeTab === 'profile' && renderProfile()}
        </div>

        {/* Bottom Nav */}
        <div className={`absolute bottom-0 left-0 w-full pt-10 pb-6 px-6 z-30 flex justify-center bg-gradient-to-t ${isDarkMode ? 'from-[#0f1115] via-[#0f1115] to-transparent' : 'from-[#f8f9fa] via-[#f8f9fa] to-transparent'}`}>
          <div className={`flex items-center gap-2 ${theme.navBg} backdrop-blur-xl border ${isDarkMode ? 'border-white/5 ring-1 ring-white/5' : 'border-slate-200 shadow-xl'} rounded-full p-1.5`}>
            {[{ id: 'plan', icon: Clock, label: 'PLAN' }, { id: 'review', icon: Edit3, label: 'REVIEW' }, { id: 'profile', icon: LayoutDashboard, label: 'MY' }].map((tab) => (
              <button key={tab.id} onClick={() => { setActiveTab(tab.id); playSound('ambient'); }} className={`relative px-5 py-2.5 rounded-full transition-all duration-300 flex items-center justify-center gap-2 min-w-[90px] ${activeTab === tab.id ? `${theme.accentBg} bg-opacity-10 ${theme.accent}` : theme.textMuted}`}><tab.icon size={18} strokeWidth={activeTab === tab.id ? 2.5 : 2} />{activeTab === tab.id && <span className="text-[10px] font-bold tracking-wider animate-fade-in">{tab.label}</span>}</button>
            ))}
          </div>
        </div>
        <style>{`.pt-safe-top { padding-top: max(20px, env(safe-area-inset-top)); } .no-scrollbar::-webkit-scrollbar { display: none; } .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; } @keyframes fade-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } } .animate-fade-in { animation: fade-in 0.6s ease-out forwards; } @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } } .animate-spin-slow { animation: spin-slow 60s linear infinite; }`}</style>
      </div>
    </div>
  );
}