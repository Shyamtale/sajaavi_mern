import React from 'react';

export const Button = React.forwardRef(({ className = '', variant = 'primary', size = 'default', children, ...props }, ref) => {
  const variants = {
    primary: 'bg-primary text-white dark:bg-[#262424] dark:text-white dark:border dark:border-white/20 hover:bg-opacity-90 hover:dark:bg-[#353333] active:scale-[0.98]',
    outline: 'border border-border text-primary hover:bg-gray-50 active:scale-[0.98]',
    ghost: 'text-primary hover:bg-gray-100',
  };

  const sizes = {
    default: 'py-4 px-8',
    sm: 'py-2 px-4',
    icon: 'p-2',
  };

  return (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center font-headline font-bold tracking-[0.1em] text-xs uppercase rounded-sm transition-all duration-300 disabled:opacity-50 disabled:pointer-events-none ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
});

Button.displayName = 'Button';
export default Button;
