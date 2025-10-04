import React from 'react';

/**
 * Switch component for semester toggle
 * Props:
 * - options: array of {value, label} objects
 * - value: current selected value
 * - onChange: change handler
 * - disabled: boolean or array of disabled values
 * - className: additional classes
 */
const Switch = ({ 
  options = [], 
  value, 
  onChange, 
  disabled = false,
  className = '' 
}) => {
  const isOptionDisabled = (optionValue) => {
    if (Array.isArray(disabled)) {
      return disabled.includes(optionValue);
    }
    return disabled;
  };
  
  return (
    <div className={`flex bg-gray-100 rounded-lg p-1 ${className}`}>
      {options.map((option) => {
        const isSelected = value === option.value;
        const isDisabled = isOptionDisabled(option.value);
        
        return (
          <button
            key={option.value}
            onClick={() => !isDisabled && onChange(option.value)}
            disabled={isDisabled}
            className={`
              px-4 py-2 rounded-md text-sm font-medium transition-all duration-200
              ${isSelected 
                ? 'bg-primary-600 text-white shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
              }
              ${isDisabled 
                ? 'opacity-50 cursor-not-allowed' 
                : 'cursor-pointer hover:bg-gray-50'
              }
              ${!isSelected && !isDisabled ? 'hover:bg-gray-50' : ''}
            `}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
};

export default Switch;