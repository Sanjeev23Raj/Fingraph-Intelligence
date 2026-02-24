import React, { useState } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, DollarSign, User, Globe, Smartphone, X } from 'lucide-react';

const TransactionInput = ({ isOpen, onClose, onTransactionCreated }) => {
    const [formData, setFormData] = useState({
        receiver_id: '',
        amount: '',
        sender_ip: '192.168.1.45',
        device_id: 'DEV_ALPHA_01'
    });
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:8000/api/transactions/', formData, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setResult(res.data);
            onTransactionCreated();
        } catch (err) {
            console.error(err);
            alert("Transaction Failed: Ensure receiver ID exists and you are logged in.");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <div className="glass w-full max-w-lg rounded-[2rem] border border-white/10 glow-card relative overflow-hidden">
                <button onClick={onClose} className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors">
                    <X size={24} />
                </button>

                <div className="p-8">
                    <h2 className="text-2xl font-black text-white italic tracking-tighter mb-2 uppercase">Inject_Transaction</h2>
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em] mb-8">Override Neural Data Stream</p>

                    {!result ? (
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-2">Receiver ID</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                        <input
                                            type="number"
                                            className="w-full bg-slate-900 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none transition-all text-white font-mono"
                                            placeholder="USER_ID"
                                            value={formData.receiver_id}
                                            onChange={(e) => setFormData({ ...formData, receiver_id: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-black uppercase text-slate-500 tracking-widest ml-2">Amount (USD)</label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="w-full bg-slate-900 border border-white/5 rounded-xl py-3 pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none transition-all text-white font-mono"
                                            placeholder="0.00"
                                            value={formData.amount}
                                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <button
                                disabled={loading}
                                className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(37,99,235,0.3)] flex items-center justify-center gap-3 mt-4 active:scale-95"
                            >
                                {loading ? 'NEURAL_COMPUTE...' : 'EXECUTE WIRE TRANSFER'}
                                <Send size={16} />
                            </button>
                        </form>
                    ) : (
                        <div className="space-y-6 text-center py-4">
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                className="relative inline-block"
                            >
                                <div className={`text-6xl font-black italic ${result.risk_score > 70 ? 'text-rose-500' : 'text-emerald-500'} glow-text-blue`}>
                                    {(result.risk_score || 0).toFixed(1)}
                                </div>
                                <div className="absolute -top-4 -right-10 bg-blue-600 text-[8px] font-black px-2 py-1 rounded-md text-white uppercase tracking-tighter shadow-lg shadow-blue-500/40">
                                    Risk Score
                                </div>
                            </motion.div>

                            <p className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.3em] font-bold">Neural Engine Evaluation</p>

                            <div className="grid grid-cols-3 gap-3">
                                <ScoreBox label="Heuristics" score={result.rule_score || 0} />
                                <ScoreBox label="Neural ML" score={result.ml_score || 0} />
                                <ScoreBox label="Topology" score={result.graph_score || 0} />
                            </div>

                            <div className={`p-4 rounded-xl border-2 transition-all ${result.risk_score > 70 ? 'bg-rose-500/10 border-rose-500/40 text-rose-400' : 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400'} text-xs font-black uppercase tracking-[0.3em]`}>
                                {result.status}
                            </div>

                            <button
                                onClick={() => setResult(null)}
                                className="w-full py-3 bg-slate-800 hover:bg-slate-700 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all mt-4 border border-white/5"
                            >
                                Inject New Transaction
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const ScoreBox = ({ label, score }) => (
    <div className="bg-slate-900 p-3 rounded-xl border border-white/5">
        <div className="text-[8px] font-bold text-slate-500 uppercase mb-1">{label}</div>
        <div className="text-sm font-black text-white">{score.toFixed(0)}</div>
    </div>
);

export default TransactionInput;
