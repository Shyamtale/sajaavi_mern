import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Loader2, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch(`/api/auth/reset-password/${token}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password');
      }

      setSuccessMsg(data.message || 'Password successfully reset!');
      setTimeout(() => {
        navigate('/login');
      }, 2500);
    } catch (err) {
      setErrorMsg(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md px-6">
      <div className="relative w-full max-w-md bg-white p-10 shadow-2xl rounded-3xl animate-in fade-in zoom-in duration-300">
        <h1 className="font-headline font-extrabold text-2xl tracking-widest uppercase mb-2 text-center">
          Create New Password
        </h1>
        <p className="text-center text-sm text-gray-400 mb-6">
          Please enter and confirm your new password below.
        </p>

        {errorMsg && (
          <div className="p-4 mb-4 bg-red-50 text-red-700 font-headline uppercase tracking-widest text-[10px] flex items-center gap-3 rounded-lg">
            <AlertCircle size={16} /> {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-4 mb-4 bg-green-50 text-green-700 font-headline uppercase tracking-wider text-xs flex items-start gap-3 rounded-lg leading-relaxed">
            <CheckCircle size={18} className="shrink-0 mt-0.5" />
            <div>
              {successMsg}
              <p className="text-[11px] text-green-600 mt-1">Redirecting to login in a moment...</p>
            </div>
          </div>
        )}

        {!successMsg && (
          <form onSubmit={handleResetPassword} className="space-y-6">
            <div>
              <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                New Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm"
                  placeholder="At least 6 characters"
                />
                <button 
                  type="button" 
                  onClick={() => setShowPassword(!showPassword)} 
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-500"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-headline text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2">
                Confirm Password
              </label>
              <input 
                type={showPassword ? 'text' : 'password'} 
                required 
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full border border-border/60 py-3 px-4 focus:outline-none focus:border-primary text-sm rounded-sm"
                placeholder="Re-enter password"
              />
            </div>

            <button 
              type="submit" 
              disabled={isLoading}
              className="w-full bg-primary text-white font-headline font-bold uppercase tracking-widest text-xs py-4 hover:bg-primary/90 transition-colors rounded-xl active:scale-[0.98] disabled:opacity-70 flex justify-center items-center gap-2"
            >
              {isLoading ? <Loader2 size={16} className="animate-spin" /> : 'Set New Password'}
            </button>
          </form>
        )}

        <div className="mt-8 text-center">
          <Link to="/login" className="font-headline font-bold uppercase tracking-widest text-[10px] text-primary hover:opacity-70 underline underline-offset-4">
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
