import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  size = 'md', 
  className = '', 
  loading = false,
  disabled,
  ...props 
}) => {
  const sizeStyles = { 
    sm: "px-2 py-1 text-sm", 
    md: "px-4 py-2", 
    lg: "px-6 py-3 text-lg" 
  };
  
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 shadow-sm disabled:bg-blue-300",
    secondary: "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 disabled:bg-gray-100",
    danger: "bg-red-500 text-white hover:bg-red-600 shadow-sm",
    success: "bg-green-600 text-white hover:bg-green-700 shadow-sm",
    ghost: "text-gray-600 hover:bg-gray-100 border-transparent",
  };

  return (
    <button 
      disabled={disabled || loading} 
      className={`rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${sizeStyles[size]} ${variants[variant]} ${className}`} 
      {...props}
    >
      {loading && <Loader2 className="animate-spin" size={16} />}
      {children}
    </button>
  );
};

export default Button;
