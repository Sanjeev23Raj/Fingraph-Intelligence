import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    LineChart, Line, AreaChart, Area
} from 'recharts';
import {
    AlertTriangle, ShieldCheck, Activity, Users, LayoutDashboard,
    RefreshCw, LogOut, Terminal, Zap, Fingerprint, Database
} from 'lucide-react';
import NetworkGraph from './NetworkGraph';
import Login from './Login';
import TransactionInput from './TransactionInput';

const API_BASE = "http://localhost:8000/api";

const Dashboard = () => {
    const [summary, setSummary] = useState(null);
    const [trends, setTrends] = useState([]);
    const [graphData, setGraphData] = useState({ nodes: [], links: [] });
    const [alerts, setAlerts] = useState([]);
    const [topNodes, setTopNodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAuthorized, setIsAuthorized] = useState(!!localStorage.getItem('token'));
    const [isTxModalOpen, setIsTxModalOpen] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);

    useEffect(() => {
        if (isAuthorized) {
            fetchData();
            const interval = setInterval(fetchData, 5000);
            return () => clearInterval(interval);
        }
    }, [isAuthorized]);

    const fetchData = async () => {
        setIsRefreshing(true);
        try {
            const [summaryRes, trendsRes, graphRes, alertsRes, topRes] = await Promise.all([
                axios.get(`${API_BASE}/analytics/summary`),
                axios.get(`${API_BASE}/analytics/trends`),
                axios.get(`${API_BASE}/analytics/graph`),
                axios.get(`${API_BASE}/analytics/recent-alerts`),
                axios.get(`${API_BASE}/analytics/top-risky-nodes`)
            ]);
            setSummary(summaryRes.data);
            setTrends(trendsRes.data);
            setGraphData(graphRes.data);
            setAlerts(alertsRes.data);
            setTopNodes(topRes.data);
            setLoading(false);
        } catch (err) {
            console.error("Error fetching dashboard data", err);
            if (err.response?.status === 401) handleLogout();
        } finally {
            setTimeout(() => setIsRefreshing(false), 800);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        setIsAuthorized(false);
    };

    if (!isAuthorized) {
        return <Login onLoginSuccess={() => setIsAuthorized(true)} />;
    }

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-screen bg-[#020617] text-white">
            <motion.div
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="relative"
            >
                <div className="w-24 h-24 border-2 border-blue-500/20 rounded-full animate-ping absolute"></div>
                <div className="w-24 h-24 border-t-2 border-blue-500 rounded-full animate-spin"></div>
            </motion.div>
            <motion.p
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="mt-8 text-blue-400 font-mono tracking-[0.4em] font-bold text-[10px] uppercase animate-pulse"
            >
                Synchronizing Security Grid...
            </motion.p>
        </div>
    );

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1,
                delayChildren: 0.2
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1 }
    };

    return (
        <div className="min-h-screen bg-[#020617] text-slate-100 p-4 lg:p-8 font-sans overflow-x-hidden">
            <div className="scanline"></div>

            <TransactionInput
                isOpen={isTxModalOpen}
                onClose={() => setIsTxModalOpen(false)}
                onTransactionCreated={fetchData}
            />

            {/* Cinematic Navigation */}
            <motion.nav
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6 glass p-6 rounded-[2rem] border border-white/5 glow-card"
            >
                <div className="flex items-center gap-5">
                    <motion.div
                        whileHover={{ rotate: 180 }}
                        className="w-12 h-12 flex items-center justify-center bg-blue-600 rounded-2xl shadow-[0_0_20px_rgba(37,99,235,0.4)]"
                    >
                        <ShieldCheck className="text-white" size={28} />
                    </motion.div>
                    <div>
                        <h1 className="text-2xl font-black tracking-tighter text-white uppercase italic">
                            MULE_DETECT <span className="text-blue-500 not-italic font-light">PRO</span>
                        </h1>
                        <div className="flex items-center gap-2">
                            <div className={`w-1.5 h-1.5 rounded-full ${isRefreshing ? 'bg-blue-400 animate-spin' : 'bg-green-500 animate-pulse'}`}></div>
                            <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-none">
                                {isRefreshing ? 'Updating Neural Feed...' : 'Live Integrity Link Active'}
                            </span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 lg:gap-4">
                    <button
                        onClick={() => setIsTxModalOpen(true)}
                        className="bg-emerald-600/10 hover:bg-emerald-600 text-emerald-400 hover:text-white px-5 py-3 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border border-emerald-500/20 active:scale-95 flex items-center gap-2 group"
                    >
                        <Zap size={14} className="group-hover:animate-pulse" />
                        Inject Transaction
                    </button>
                    <button
                        onClick={handleLogout}
                        className="bg-slate-800/50 hover:bg-rose-600/20 text-slate-400 hover:text-rose-400 px-5 py-3 rounded-2xl text-[9px] font-black uppercase tracking-[0.2em] transition-all border border-white/5 active:scale-95 flex items-center gap-2 group"
                    >
                        <LogOut size={14} />
                        Logout
                    </button>
                    <div className="hidden lg:flex items-center gap-4 pl-4 border-l border-white/5">
                        <div className="w-10 h-10 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-blue-500">
                            <Fingerprint size={20} />
                        </div>
                    </div>
                </div>
            </motion.nav>

            {/* Professional Grid Layout */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="grid grid-cols-12 gap-8"
            >
                {/* Side Intelligence Panel */}
                <div className="col-span-12 lg:col-span-4 space-y-8">
                    <div className="flex flex-col gap-6">
                        <IntelligenceCard
                            icon={<Database size={20} />}
                            label="Data Volume"
                            value={summary?.total_transactions}
                            sub="Global Index"
                            accent="blue"
                        />
                        <IntelligenceCard
                            icon={<AlertTriangle size={20} />}
                            label="Threat Cluster"
                            value={summary?.flagged_count}
                            sub="Nodes Isolated"
                            accent="rose"
                            pulse
                        />
                        <IntelligenceCard
                            icon={<ShieldCheck size={20} />}
                            label="System Health"
                            value={`${(100 - (summary?.average_risk || 0)).toFixed(1)}%`}
                            sub="Network Integrity"
                            accent="emerald"
                        />
                    </div>

                    <motion.div variants={itemVariants} className="glass rounded-[2rem] p-8 border border-white/5 relative overflow-hidden group">
                        <div className="flex justify-between items-center mb-8">
                            <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Risk Profile</h3>
                            <RefreshCw className={`text-slate-700 ${isRefreshing ? 'animate-spin' : ''}`} size={12} />
                        </div>
                        <div className="h-48">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={Object.entries(summary?.risk_distribution || {}).map(([name, value]) => ({ name, value }))} layout="vertical">
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" stroke="#475569" fontSize={9} width={70} tick={{ fontWeight: 'bold' }} />
                                    <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#020617', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '10px' }} />
                                    <Bar dataKey="value" fill="url(#barGradient)" radius={[0, 8, 8, 0]} barSize={15} />
                                    <defs>
                                        <linearGradient id="barGradient" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor="#2563eb" />
                                            <stop offset="100%" stopColor="#60a5fa" />
                                        </linearGradient>
                                    </defs>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants} className="glass rounded-[2rem] p-8 border border-white/5">
                        <div className="flex items-center gap-3 mb-6">
                            <Terminal size={18} className="text-blue-500" />
                            <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em]">Heuristic Logs</h3>
                        </div>
                        <div className="space-y-4 font-mono text-[9px]">
                            <LogLine time="11:42:01" msg="Neural gate alpha recalibrating..." status="DONE" />
                            <LogLine time="11:43:05" msg="Graph cluster analysis initiated." status="PENDING" />
                            <LogLine time="11:44:12" msg="Velocity threshold breach detected." status="FLAGGED" color="text-rose-500" />
                        </div>
                    </motion.div>
                </div>

                <div className="col-span-12 lg:col-span-8 space-y-8">
                    <motion.div variants={itemVariants} className="glass rounded-[2.5rem] border border-white/5 overflow-hidden glow-card relative h-[65vh] min-h-[500px] flex flex-col">
                        <div className="p-8 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center relative z-10 gap-4">
                            <div>
                                <h2 className="text-xl font-black text-white italic tracking-tighter uppercase mb-1">Matrix Neuralis</h2>
                                <p className="text-[9px] font-mono text-slate-500 uppercase tracking-widest leading-none">Scanning Degree Connectivity & Money Loops</p>
                            </div>
                            <div className="flex gap-4">
                                <span className="bg-slate-950/80 px-4 py-2 rounded-xl text-[9px] font-bold text-slate-400 border border-white/5 uppercase">Hubs Analyzed: {graphData.nodes.length}</span>
                            </div>
                        </div>

                        <div className="flex-grow bg-[rgba(2,6,23,0.2)] mx-4 mb-4 rounded-[2rem] border border-white/5 relative overflow-hidden">
                            {graphData.nodes.length > 0 ? (
                                <NetworkGraph data={graphData} />
                            ) : (
                                <div className="flex items-center justify-center h-full">
                                    <div className="text-center animate-pulse">
                                        <Activity className="text-slate-800 mx-auto mb-4" size={48} />
                                        <p className="text-[10px] uppercase font-black text-slate-700 tracking-widest">Awaiting Neural Link...</p>
                                    </div>
                                </div>
                            )}

                            {/* HUD Overlays */}
                            <div className="absolute bottom-6 right-6 flex gap-3">
                                <HudBadge color="bg-blue-500" label="Trusted" />
                                <HudBadge color="bg-rose-500" label="Flagged" pulse />
                                <HudBadge color="bg-purple-500" label="Hub" />
                            </div>
                        </div>
                    </motion.div>

                    {/* Bottom Analytics Row */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <motion.div variants={itemVariants} className="glass rounded-[2rem] p-8 border border-white/5 h-64">
                            <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-8">Velocity Gradient</h3>
                            <ResponsiveContainer width="100%" height="80%">
                                <AreaChart data={trends}>
                                    <defs>
                                        <linearGradient id="areaColor" x1="0" y1="0" x2="0" y2="1">
                                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                        </linearGradient>
                                    </defs>
                                    <Tooltip contentStyle={{ background: '#020617', border: '1px solid #1e293b', fontSize: '10px' }} />
                                    <Area type="monotone" dataKey="count" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#areaColor)" />
                                </AreaChart>
                            </ResponsiveContainer>
                        </motion.div>

                        <motion.div variants={itemVariants} className="glass rounded-[2rem] p-8 border border-white/5 flex flex-col items-center justify-center text-center">
                            <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-4">Threat Vector Alpha</h3>
                            <motion.div
                                key={summary?.average_risk}
                                initial={{ scale: 0.8 }}
                                animate={{ scale: 1 }}
                                className="text-6xl font-black text-white italic tracking-tighter glow-text-blue"
                            >
                                {(summary?.average_risk || 0).toFixed(1)}
                            </motion.div>
                            <div className="mt-6 flex items-center gap-3 w-full max-w-[200px]">
                                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest whitespace-nowrap">Stability</span>
                                <div className="flex-grow h-1 bg-slate-800 rounded-full overflow-hidden">
                                    <motion.div
                                        initial={{ width: 0 }}
                                        animate={{ width: '85%' }}
                                        className="h-full bg-emerald-500"
                                    ></motion.div>
                                </div>
                            </div>
                        </motion.div>
                    </div>

                    {/* NEW: Heuristic Intelligence Feed */}
                    <motion.div variants={itemVariants} className="glass rounded-[2.5rem] p-8 border border-white/5 glow-card">
                        <div className="flex justify-between items-center mb-8">
                            <div>
                                <h3 className="text-[10px] font-black uppercase text-slate-500 tracking-[0.3em] mb-1">Heuristic Intelligence Feed</h3>
                                <p className="text-[9px] font-mono text-slate-600 uppercase">Real-time Risk Attribution Analysis</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <Activity className="text-blue-500 animate-pulse" size={14} />
                                <span className="text-[9px] font-bold text-slate-400 uppercase">Processing</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {alerts.map((alert, idx) => (
                                <div key={alert.id} className="flex flex-col md:flex-row items-center justify-between p-4 bg-slate-900/40 rounded-2xl border border-white/5 hover:border-white/10 transition-all group">
                                    <div className="flex items-center gap-6 mb-4 md:mb-0">
                                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${alert.risk_score > 70 ? 'bg-rose-500/10 text-rose-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                                            <ShieldCheck size={20} />
                                        </div>
                                        <div>
                                            <div className="text-[10px] font-black text-white uppercase tracking-tighter">TX_{alert.id} <span className="text-slate-600 ml-2">ID_{alert.sender_id} → ID_{alert.receiver_id}</span></div>
                                            <div className="text-[9px] font-mono text-slate-500 uppercase mt-1">{new Date(alert.timestamp).toLocaleTimeString()}</div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-8">
                                        <div className="flex gap-4">
                                            <MiniStat label="Rules" val={alert.rule_score} color="blue" />
                                            <MiniStat label="ML" val={alert.ml_score} color="purple" />
                                            <MiniStat label="Graph" val={alert.graph_score} color="emerald" />
                                        </div>
                                        <div className="flex flex-col items-end min-w-[60px]">
                                            <div className={`text-lg font-black italic tracking-tighter ${alert.risk_score > 70 ? 'text-rose-500' : 'text-emerald-500'}`}>
                                                {alert.risk_score.toFixed(1)}
                                            </div>
                                            <div className={`text-[8px] font-black px-1.5 py-0.5 rounded uppercase border ${alert.risk_score > 70 ? 'border-rose-500/30 text-rose-500' : 'border-emerald-500/30 text-emerald-500'}`}>
                                                {alert.status}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>
                </div>
            </motion.div>
        </div>
    );
};

const MiniStat = ({ label, val, color }) => (
    <div className="flex flex-col">
        <span className="text-[8px] font-bold text-slate-600 uppercase tracking-tighter">{label}</span>
        <span className={`text-[10px] font-black text-${color}-400 font-mono`}>{val.toFixed(0)}</span>
    </div>
);

const IntelligenceCard = ({ icon, label, value, sub, accent, pulse }) => {
    const colors = {
        blue: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'bg-blue-500/20', glow: 'shadow-[0_0_20px_rgba(59,130,246,0.2)]', bar: 'bg-blue-500' },
        rose: { bg: 'bg-rose-500/10', text: 'text-rose-400', border: 'bg-rose-500/20', glow: 'shadow-[0_0_20px_rgba(244,63,94,0.2)]', bar: 'bg-rose-500' },
        emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'bg-emerald-500/20', glow: 'shadow-[0_0_20px_rgba(16,185,129,0.2)]', bar: 'bg-emerald-500' }
    };
    const c = colors[accent] || colors.blue;

    return (
        <motion.div
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass rounded-[2.5rem] p-8 border border-white/5 glow-card group relative cursor-pointer overflow-hidden"
        >
            <div className={`absolute top-0 left-0 w-1.5 h-full ${c.border} group-hover:${c.bar} transition-all rounded-l-[2.5rem]`}></div>
            <div className={`w-12 h-12 rounded-2xl ${c.bg} flex items-center justify-center mb-6 border border-white/5 group-hover:${c.glow} transition-all`}>
                {React.cloneElement(icon, { size: 20, className: `${pulse ? 'animate-pulse' : ''} ${c.text}` })}
            </div>
            <p className="text-[9px] font-black uppercase text-slate-500 tracking-[0.3em] mb-1">{label}</p>
            <div className={`text-3xl font-black text-white italic tracking-tighter leading-none glow-text-blue`}>{value || 0}</div>
            <p className="text-[9px] font-bold text-slate-600 uppercase mt-4">{sub}</p>
        </motion.div>
    );
};

const LogLine = ({ time, msg, status, color = "text-slate-400" }) => (
    <div className="flex justify-between items-center group">
        <div className="flex gap-4">
            <span className="text-slate-600">{time}</span>
            <span className={`${color} group-hover:text-blue-400 transition-colors uppercase`}>{msg}</span>
        </div>
        <span className="text-slate-700 font-black">{status}</span>
    </div>
);

const HudBadge = ({ color, label, pulse }) => (
    <div className="flex items-center gap-2 glass px-3 py-1.5 rounded-xl border-white/5">
        <div className={`w-1.5 h-1.5 rounded-full ${color} ${pulse ? 'animate-pulse shadow-[0_0_8px_rgba(244,63,94,1)]' : ''}`}></div>
        <span className="text-[8px] font-black uppercase text-slate-400 tracking-widest">{label}</span>
    </div>
);

export default Dashboard;
