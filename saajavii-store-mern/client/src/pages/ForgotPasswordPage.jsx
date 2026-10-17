import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, CheckCircle, ArrowLeft } from 'lucide-react';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to request password reset');
      }

      setSuccessMsg(data.message || 'If an account exists, a reset link has been emailed.');
      setEmail('');
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md px-6">
      <div className="relative w-full max-w-md bg-white p-10 shadow-2xl rounded-3xl animate-in fade-in zoom-in duration-300">
        <button 
          onClick={() => navigate('/login')} 
          className="absolute top-6 left-6 text-gray-400 hover:text-primary transition-colors flex items-center gap-1 text-xs uppercase tracking-wider font-bold"
        >
          <ArrowLeft size={16} /> Back
        </button>

        <h1 className="font-headline font-extrabold text-2xl tracking-widest uppercase mb-2 text-center mt-4">
          Reset Password
        </h1>
        <p className="text-center text-sm text-gray-400 mb-6">
          Enter your registered email and we'll send you a link to reset your password.
        </p>

        {errorMsg && (
          <div className="p-4 mb-4 bg-red-50 text-red-700 font-headline uppercase tracking-widest text-[10px] flex items-center gap-3 rounded-lg">
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-4 mb-4 bg-green-50 text-green-700 font-headline uppercase tracking-wider text-xs flex items-start gap-3 rounded-lg leading-relaxed">
            <CheckCircle size={18} className="shrink-0 mt-0.5" />
            <div>{successMsg}</div>
          </div>
        )}

        <form onSubmit={handleForgotPassword} className="space-y-6">
          <div>
            <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
              Email Address
            </label>
            <input 
              type="email" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm"
              placeholder="you@example.com"
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading}
            className="w-full bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-4 hover:bg-primary/90 transition-colors rounded-xl active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Send Reset Link'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500">
            Remembered your password?{' '}
            <Link to="/login" className="font-headline font-bold uppercase tracking-widest text-[10px] text-primary hover:opacity-70 underline underline-offset-4 ml-1">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
