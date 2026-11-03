import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Loader2, AlertCircle } from 'lucide-react';
import { useGoogleLogin } from '@react-oauth/google';

const RegisterPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();

  const loginWithGoogle = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsLoading(true);
      try {
        const userInfo = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        }).then(res => res.json());
        
        await googleLogin(tokenResponse.access_token);
        navigate('/account');
      } catch (err) {
        setErrorMsg('Google Registration failed');
      } finally {
        setIsLoading(false);
      }
    },
    onError: () => setErrorMsg('Google Registration Failed'),
  });

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanedPhone = phone.trim().replace(/\D/g, '');
    if (cleanedPhone && !/^[6-9]\d{9}$/.test(cleanedPhone)) {
      setErrorMsg('Please enter a valid 10-digit Indian mobile number (e.g. 9876543210)');
      return;
    }

    setIsLoading(true);
    try {
      if (name && email && password) {
        await register(name, email, password, cleanedPhone);
        navigate('/account');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const closeOverlay = (e) => {
    if (e.target.id === 'auth-overlay') {
      navigate(-1);
    }
  };

  return (
    <div 
      id="auth-overlay" 
      onClick={closeOverlay} 
      className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm p-3 sm:p-6 flex items-center justify-center min-h-screen py-6"
    >
      <div className="relative w-full max-w-md bg-white p-6 sm:p-8 shadow-2xl rounded-2xl animate-in fade-in zoom-in duration-200 my-auto max-h-[92vh] overflow-y-auto border border-border/40">
        <button 
          onClick={() => navigate(-1)} 
          className="absolute top-4 right-4 sm:top-5 sm:right-5 p-1 text-gray-400 hover:text-primary transition-colors rounded-full hover:bg-gray-100"
          aria-label="Close"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
        <h1 className="font-headline font-extrabold text-2xl sm:text-3xl tracking-widest uppercase mb-1 text-center">Join Saajaviii</h1>
        <p className="text-center text-xs text-gray-400 mb-5">Create an account to track your elevated essentials.</p>
        
        <form onSubmit={handleRegister} className="space-y-3.5">
          {errorMsg && (
            <div className="p-3 bg-red-50 text-red-700 font-headline uppercase tracking-widest text-[10px] flex items-center gap-2 rounded-sm border border-red-200">
              <AlertCircle size={14} className="shrink-0" /> <span>{errorMsg}</span>
            </div>
          )}
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Full Name</label>
            <input 
              type="text" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-border/60 py-2.5 px-3.5 focus:outline-none focus:border-primary text-xs sm:text-sm rounded-sm"
              placeholder="Jane Doe"
            />
          </div>
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Email Address</label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-border/60 py-2.5 px-3.5 focus:outline-none focus:border-primary text-xs sm:text-sm rounded-sm"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500">
                Mobile Number (Optional)
              </label>
              <span className="text-[9px] text-gray-400 font-mono">
                {phone.replace(/\D/g, '').length}/10 digits
              </span>
            </div>
            <div className="flex">
              <span className="inline-flex items-center px-3 border border-r-0 border-border/60 bg-gray-50 text-gray-600 text-xs font-semibold rounded-l-sm select-none">
                +91
              </span>
              <input 
                type="tel" 
                maxLength={10}
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full border border-border/60 py-2.5 px-3.5 focus:outline-none focus:border-primary text-xs sm:text-sm rounded-r-sm font-mono tracking-wider"
                placeholder="9876543210"
              />
            </div>
            <p className="text-[9px] text-gray-400 mt-1">For order status updates & fast courier coordination</p>
          </div>
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-1">Password</label>
            <input 
              type="password" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-border/60 py-2.5 px-3.5 focus:outline-none focus:border-primary text-xs sm:text-sm rounded-sm"
              placeholder="••••••••"
            />
          </div>
          <button type="submit" disabled={isLoading} className="w-full bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-3.5 hover:bg-primary/90 transition-colors rounded-xl active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2 shadow-sm">
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Create Account'}
          </button>
        </form>

        <div className="mt-4 mb-2 flex items-center justify-between">
          <span className="w-1/5 border-b border-border/60"></span>
          <span className="text-[10px] text-center text-gray-400 uppercase tracking-widest font-headline">or</span>
          <span className="w-1/5 border-b border-border/60"></span>
        </div>

        <button 
          onClick={() => loginWithGoogle()} 
          disabled={isLoading}
          className="mt-2 w-full bg-white border border-border/60 text-primary font-headline font-bold uppercase tracking-widest text-xs py-3 hover:bg-gray-50 transition-colors rounded-xl active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-3 shadow-2xs"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
            <path d="M1 1h22v22H1z" fill="none" />
          </svg>
          Sign in with Google
        </button>

        <div className="mt-5 text-center">
          <p className="text-xs text-gray-500">
            Already have an account? <Link to="/login" className="font-headline font-bold uppercase tracking-widest text-[10px] text-primary hover:opacity-70 underline underline-offset-4 ml-2">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
