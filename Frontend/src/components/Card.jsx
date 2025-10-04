import React from 'react';

/**
 * Reusable Card component
 * Props:
 * - children: card content
 * - className: additional classes
 * - padding: 'sm', 'md', 'lg'
 * - hover: boolean for hover effect
 * - onClick: click handler function
 */
const Card = ({ 
  children, 
  className = '', 
  padding = 'md', 
  hover = false,
  onClick,  // ✅ Add this prop
  ...props  // ✅ Add this to catch any other props
}) => {
  const baseClasses = "bg-white rounded-lg shadow-md border border-gray-200 transition-all duration-200";
  
  const paddings = {
    sm: "p-4",
    md: "p-6",
    lg: "p-8"
  };
  
  const hoverClasses = hover ? "hover:shadow-lg hover:border-primary-200 cursor-pointer" : "";
  
  return (
    <div 
      className={`${baseClasses} ${paddings[padding]} ${hoverClasses} ${className}`}
      onClick={onClick}  // ✅ Add this to handle clicks
      {...props}         // ✅ Spread any additional props
    >
      {children}
    </div>
  );
};

export default Card;
