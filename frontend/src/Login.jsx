import React, { useState } from 'react';
import axios from 'axios';
import { ShieldCheck, Lock, User, ArrowRight } from 'lucide-react';

const Login = ({ onLoginSuccess }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({ username: '', password: '', email: '' });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            if (isLogin) {
                const params = new URLSearchParams();
                params.append('username', formData.username);
                params.append('password', formData.password);

                const res = await axios.post('http://localhost:8000/api/auth/login', params);
                localStorage.setItem('token', res.data.access_token);
                onLoginSuccess();
            } else {
                await axios.post('http://localhost:8000/api/auth/register', {
                    username: formData.username,
                    email: formData.email,
                    password: formData.password
                });
                setIsLogin(true);
                setError('Registration successful! Please login.');
            }
        } catch (err) {
            setError(err.response?.data?.detail || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617] p-4">
            <div className="scanline"></div>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(30,58,138,0.2)_0%,transparent_70%)]"></div>

            <div className="glass w-full max-w-md p-10 rounded-[2.5rem] border border-white/5 glow-card relative overflow-hidden">
                <div className="text-center mb-10">
                    <div className="w-16 h-16 bg-blue-600 rounded-2xl shadow-[0_0_30px_rgba(37,99,235,0.4)] flex items-center justify-center mx-auto mb-6 animate-float">
                        <ShieldCheck className="text-white" size={32} />
                    </div>
                    <h2 className="text-3xl font-black tracking-tighter text-white uppercase italic">
                        MULE_DETECT <span className="text-blue-500 not-italic font-light">SECURE</span>
                    </h2>
                    <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-2">Accessing Neural Monitoring Core v4.2</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-4">
                        <div className="relative">
                            <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                            <input
                                type="text"
                                placeholder="USERNAME"
                                className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-slate-600 text-white font-mono"
                                value={formData.username}
                                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                                required
                            />
                        </div>

                        {!isLogin && (
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                                <input
                                    type="email"
                                    placeholder="EMAIL@SYSTEM.COM"
                                    className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-slate-600 text-white font-mono"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                />
                            </div>
                        )}

                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                            <input
                                type="password"
                                placeholder="SECURE_PASSPHRASE"
                                className="w-full bg-slate-900/50 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-sm focus:border-blue-500 focus:outline-none transition-all placeholder:text-slate-600 text-white font-mono"
                                value={formData.password}
                                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    {error && <p className="text-rose-500 text-[10px] font-bold uppercase text-center tracking-widest">{error}</p>}

                    <button
                        disabled={loading}
                        className="w-full py-4 bg-blue-600 hover:bg-blue-500 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all shadow-[0_0_30px_rgba(37,99,235,0.3)] flex items-center justify-center gap-3 active:scale-95"
                    >
                        {loading ? 'AUTHENTICATING...' : isLogin ? 'BYPASS ACCESS GATE' : 'INITIALIZE CREDENTIALS'}
                        <ArrowRight size={16} />
                    </button>

                    <button
                        type="button"
                        onClick={() => setIsLogin(!isLogin)}
                        className="w-full text-[10px] font-bold text-slate-500 uppercase tracking-widest hover:text-blue-400 transition-colors"
                    >
                        {isLogin ? "Need a neural identity? Register here" : "Already verified? Enter bypass"}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default Login;
