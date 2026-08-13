import React from 'react';

export default function Button({
  children,
  onClick,
  disabled,
  variant = 'primary', // 'primary', 'secondary', 'danger', 'success', 'outline'
  size = 'md', // 'sm', 'md', 'lg'
  style = {},
  className = '',
  ...props
}) {
  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    borderRadius: '8px',
    cursor: disabled ? 'not-allowed' : 'pointer',
    transition: 'all 0.2s',
    border: 'none',
    opacity: disabled ? 0.7 : 1,
    gap: '8px',
    boxSizing: 'border-box',
  };

  const variants = {
    primary: {
      backgroundColor: '#4f46e5', // indigo-600
      color: 'white',
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
    },
    secondary: {
      backgroundColor: 'white',
      color: '#374151',
      border: '1px solid #d1d5db',
    },
    danger: {
      backgroundColor: '#ef4444',
      color: 'white',
    },
    success: {
      backgroundColor: '#10b981', // emerald-500
      color: 'white',
    },
    outline: {
      backgroundColor: 'transparent',
      color: '#4f46e5',
      border: '1px solid #4f46e5',
    }
  };

  const sizes = {
    sm: { padding: '6px 12px', fontSize: '0.875rem' },
    md: { padding: '10px 16px', fontSize: '1rem' },
    lg: { padding: '14px 24px', fontSize: '1.125rem' },
  };

  const buttonStyle = {
    ...baseStyle,
    ...variants[variant],
    ...sizes[size],
    ...style
  };

  return (
    <button 
      onClick={onClick} 
      disabled={disabled} 
      style={buttonStyle}
      className={className}
      {...props}
    >
      {children}
    </button>
  );
}
