import React from 'react';

/**
 * Reusable Button component with red theme
 * Props:
 * - children: button content
 * - onClick: click handler
 * - variant: 'primary', 'secondary', 'outline', 'ghost'
 * - size: 'sm', 'md', 'lg'
 * - disabled: boolean
 * - className: additional classes
 */
const Button = ({ 
  children, 
  onClick, 
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  type = 'button',
  className = '' 
}) => {
  const baseClasses = "font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed";
  
  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 active:bg-primary-800",
    secondary: "bg-gray-600 text-white hover:bg-gray-700 active:bg-gray-800",
    outline: "border-2 border-primary-600 text-primary-600 hover:bg-primary-50 active:bg-primary-100",
    ghost: "text-primary-600 hover:bg-primary-50 active:bg-primary-100"
  };
  
  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg"
  };
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;