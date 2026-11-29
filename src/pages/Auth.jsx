import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIntent } from '../context/IntentContext';
import logoImg from '../assets/logo.png';


export default function Auth() {
  const navigate = useNavigate();
  const { addNotification } = useIntent();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    document.title = "Portal Uplink | ResumeFlow";
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    
    // Simulate successful authentication
    addNotification(`Authenticated user: ${email}`);
    navigate('/dashboard');
  };

  return (
    <div className="bg-[#141414] text-[#FFFFFF] min-h-screen relative font-body-md flex items-center justify-center p-6">
      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border border-white/10 shadow-2xl relative z-10 space-y-6">
        <div className="text-center flex flex-col items-center gap-2">
          <img src={logoImg} className="w-16 h-16 object-contain mb-2" alt="ResumeFlow Logo" />
          <span 
            onClick={() => navigate('/')} 
            className="font-display-lg text-2xl font-black text-[#2BEE34] tracking-tighter  cursor-pointer"
          >
            ResumeFlow
          </span>
          <p className="text-xs text-[rgba(255,255,255,0.75)] mt-2">
            {isLogin ? 'Enter intent recovery portal' : 'Create new security node'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-label-mono text-[rgba(255,255,255,0.75)] uppercase mb-1 tracking-wider">Email Address</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="architect@resumeflow.io"
              className="w-full bg-[#141414] border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-[#2BEE34] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-label-mono text-[rgba(255,255,255,0.75)] uppercase mb-1 tracking-wider">Password</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#141414] border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-[#2BEE34] focus:outline-none"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full py-4 electric-flow text-[#141414] font-bold rounded-xl active:scale-[0.98] transition-transform text-sm cursor-pointer mt-2"
          >
            {isLogin ? 'Establish Uplink' : 'Initialize Node'}
          </button>
        </form>

        <div className="text-center pt-2">
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-xs text-[rgba(255,255,255,0.75)] hover:text-[#2BEE34] transition-colors cursor-pointer"
          >
            {isLogin ? "Don't have a node? Register here" : "Already have a node? Log in"}
          </button>
        </div>
      </div>
    </div>
  );
}

