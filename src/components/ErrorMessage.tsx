import React from 'react';

interface ErrorMessageProps {
  error: string | null;
  onDismiss?: () => void;
  type?: 'error' | 'warning' | 'info';
}

export const ErrorMessage: React.FC<ErrorMessageProps> = ({ 
  error, 
  onDismiss, 
  type = 'error' 
}) => {
  if (!error) {
    return null;
  }

  const getIcon = (type: string): string => {
    switch (type) {
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '❌';
    }
  };

  const getTypeClass = (type: string): string => {
    switch (type) {
      case 'error':
        return 'error-type-error';
      case 'warning':
        return 'error-type-warning';
      case 'info':
        return 'error-type-info';
      default:
        return 'error-type-error';
    }
  };

  return (
    <div className={`error-message ${getTypeClass(type)}`} role="alert">
      <div className="error-content">
        <span className="error-icon">{getIcon(type)}</span>
        <span className="error-text">{error}</span>
      </div>
      {onDismiss && (
        <button 
          className="error-dismiss" 
          onClick={onDismiss}
          aria-label="Dismiss error"
        >
          ✕
        </button>
      )}
    </div>
  );
};