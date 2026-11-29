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
    <div className="bg-[#1D1D1D] text-[#FFFFFF] min-h-screen relative font-body-md flex items-center justify-center p-6">
      {/* Background Glows */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] bg-[#25D162]/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="fixed bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-[#25D162]/5 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="glass-panel w-full max-w-md p-8 rounded-3xl border border-white/10 shadow-2xl relative z-10 space-y-6">
        <div className="text-center flex flex-col items-center gap-2">
          <img src={logoImg} className="w-16 h-16 object-contain mb-2" alt="ResumeFlow Logo" />
          <span 
            onClick={() => navigate('/')} 
            className="font-display-lg text-2xl font-black text-[#25D162] tracking-tighter drop-shadow-[0_0_8px_rgba(37,209,98,0.4)] cursor-pointer"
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
              className="w-full bg-[#2B2B2B] border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-[#25D162] focus:outline-none"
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
              className="w-full bg-[#2B2B2B] border border-white/10 rounded-lg px-4 py-3 text-sm focus:border-[#25D162] focus:outline-none"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full py-4 electric-flow text-[#1D1D1D] font-bold rounded-xl active:scale-[0.98] transition-transform text-sm cursor-pointer mt-2"
          >
            {isLogin ? 'Establish Uplink' : 'Initialize Node'}
          </button>
        </form>

        <div className="text-center pt-2">
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-xs text-[rgba(255,255,255,0.75)] hover:text-[#25D162] transition-colors cursor-pointer"
          >
            {isLogin ? "Don't have a node? Register here" : "Already have a node? Log in"}
          </button>
        </div>
      </div>
    </div>
  );
}

