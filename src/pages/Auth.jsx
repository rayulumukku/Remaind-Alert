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
    document.title = "Sign In | StillPoint";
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
      <div className="glass-panel w-full max-w-md p-8 rounded-2xl border border-white/10 relative z-10 space-y-6">
        <div className="text-center flex flex-col items-center gap-2">
          <img src={logoImg} className="w-14 h-14 object-contain mb-1 rounded-xl" alt="StillPoint Logo" />
          <span 
            onClick={() => navigate('/')} 
            className="font-display-lg text-2xl font-semibold text-[#FFFFFF] cursor-pointer"
          >
            StillPoint
          </span>
          <p className="text-xs text-[rgba(255,255,255,0.75)] mt-1">
            {isLogin ? 'Enter your focus recovery workspace' : 'Create your StillPoint workspace'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[rgba(255,255,255,0.75)] mb-1.5">Email address</label>
            <input 
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@stillpoint.app"
              className="w-full bg-[#19191B] border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:border-[#2BEE34] focus:outline-none"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[rgba(255,255,255,0.75)] mb-1.5">Password</label>
            <input 
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-[#19191B] border border-white/10 rounded-lg px-4 py-2.5 text-sm focus:border-[#2BEE34] focus:outline-none"
              required
            />
          </div>

          <button 
            type="submit"
            className="w-full py-3 electric-flow text-[#141414] font-semibold rounded-xl active:scale-[0.98] transition-[filter,transform] duration-150 text-sm cursor-pointer mt-2"
          >
            {isLogin ? 'Sign in' : 'Create account'}
          </button>
        </form>

        <div className="text-center pt-2">
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-xs text-[rgba(255,255,255,0.75)] hover:text-[#2BEE34] transition-colors cursor-pointer"
          >
            {isLogin ? "Don't have an account? Create one" : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    </div>
  );
}

