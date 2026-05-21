import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, AlertCircle } from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLoginSuccess = async (response) => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      await loginWithGoogle(response.credential);
      navigate('/account');
    } catch (err) {
      setErrorMsg(err.message || 'Google Sign-In failed');
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    const initGoogleSignIn = () => {
        if (!import.meta.env.VITE_GOOGLE_CLIENT_ID) {
          console.error("❌ VITE_GOOGLE_CLIENT_ID is undefined on the client! Please restart your terminal command (npm run dev) and refresh your browser.");
        }
        window.google.accounts.id.initialize({
          client_id: import.meta.env.VITE_GOOGLE_CLIENT_ID,
          callback: handleGoogleLoginSuccess,
        });

        window.google.accounts.id.renderButton(
          document.getElementById('google-signup-btn'),
          { 
            theme: 'outline', 
            size: 'large', 
            width: '382', // Match input box width style
            text: 'signup_with',
            shape: 'rectangular',
          }
        );
    };

    const checkGoogleInterval = setInterval(() => {
      if (window.google && window.google.accounts) {
        initGoogleSignIn();
        clearInterval(checkGoogleInterval);
      }
    }, 100);

    return () => clearInterval(checkGoogleInterval);
  }, []);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);
    try {
      if (name && email && password) {
        await register(name, email, password);
        navigate('/account');
      }
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 flex items-center justify-center bg-background px-6">
      <div className="w-full max-w-md bg-white p-10 border border-border/40 shadow-sm rounded-sm">
        <h1 className="font-headline font-extrabold text-3xl tracking-widest uppercase mb-2 text-center">Join Saajaviii</h1>
        <p className="text-center text-sm text-gray-400 mb-8">Create an account to track your elevated essentials.</p>
        
        <form onSubmit={handleRegister} className="space-y-6">
          {errorMsg && (
            <div className="p-4 bg-red-50 text-red-700 font-headline uppercase tracking-widest text-[10px] flex items-center gap-3">
              <AlertCircle size={16} /> {errorMsg}
            </div>
          )}
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Full Name</label>
            <input 
              type="text" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm"
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Email Address</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">Password</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={isLoading} className="w-full bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-4 hover:bg-primary/90 transition-colors rounded-sm active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2">
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Create Account'}
          </button>
        </form>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-border/60"></span>
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-gray-400 font-headline font-bold tracking-widest text-[9px]">Or Register With</span>
          </div>
        </div>

        <div className="w-full flex justify-center">
          <div id="google-signup-btn"></div>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Already have an account? <Link to="/login" className="font-headline font-bold uppercase tracking-widest text-[10px] text-primary hover:opacity-70 underline underline-offset-4 ml-2">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
