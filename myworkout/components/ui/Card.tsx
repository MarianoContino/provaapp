import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({ children, className = '', title, action }) => {
  return (
    <div className={`bg-[#24283b] border border-[#414868] rounded-xl p-5 shadow-lg backdrop-blur-sm bg-opacity-95 ${className}`}>
      {(title || action) && (
        <div className="flex justify-between items-center mb-4">
          {title && <h3 className="text-[#7aa2f7] font-bold text-lg tracking-wide">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="text-[#c0caf5]">
        {children}
      </div>
    </div>
  );
};
