import React, { useState } from 'react';
import { LocalTip, EtiquetteAdvice } from '../types/Route';

interface LocalTipsProps {
  localTips: LocalTip[];
  etiquetteAdvice: EtiquetteAdvice[];
  onError: (error: string | null) => void;
}

export const LocalTips: React.FC<LocalTipsProps> = ({ 
  localTips, 
  etiquetteAdvice, 
  onError 
}) => {
  const [activeTab, setActiveTab] = useState<'tips' | 'etiquette'>('tips');

  if (!localTips?.length && !etiquetteAdvice?.length) {
    return null;
  }

  const getCategoryIcon = (category: string): string => {
    switch (category) {
      case 'etiquette':
        return '🤝';
      case 'safety':
        return '🛡️';
      case 'practical':
        return '💡';
      case 'cultural':
        return '🏛️';
      default:
        return 'ℹ️';
    }
  };

  const getPriorityClass = (priority: string): string => {
    switch (priority) {
      case 'high':
      case 'critical':
        return 'priority-high';
      case 'medium':
      case 'important':
        return 'priority-medium';
      case 'low':
      case 'helpful':
        return 'priority-low';
      default:
        return 'priority-medium';
    }
  };

  const getImportanceIcon = (importance: string): string => {
    switch (importance) {
      case 'critical':
        return '🚨';
      case 'important':
        return '⚠️';
      case 'helpful':
        return '💡';
      default:
        return 'ℹ️';
    }
  };

  try {
    return (
      <div className="local-tips-container">
        <div className="tips-header">
          <h3>Local Insights</h3>
          <div className="tips-tabs">
            <button
              className={`tab-button ${activeTab === 'tips' ? 'active' : ''}`}
              onClick={() => setActiveTab('tips')}
              disabled={!localTips?.length}
            >
              Tips ({localTips?.length || 0})
            </button>
            <button
              className={`tab-button ${activeTab === 'etiquette' ? 'active' : ''}`}
              onClick={() => setActiveTab('etiquette')}
              disabled={!etiquetteAdvice?.length}
            >
              Etiquette ({etiquetteAdvice?.length || 0})
            </button>
          </div>
        </div>

        <div className="tips-content">
          {activeTab === 'tips' && localTips?.length > 0 && (
            <div className="local-tips">
              {localTips
                .sort((a, b) => {
                  const priorityOrder = { high: 3, medium: 2, low: 1 };
                  return (priorityOrder[b.priority as keyof typeof priorityOrder] || 2) - 
                         (priorityOrder[a.priority as keyof typeof priorityOrder] || 2);
                })
                .map((tip, index) => (
                  <div key={index} className={`tip-card ${getPriorityClass(tip.priority)}`}>
                    <div className="tip-header">
                      <span className="tip-icon">
                        {getCategoryIcon(tip.category)}
                      </span>
                      <span className="tip-category">
                        {tip.category.charAt(0).toUpperCase() + tip.category.slice(1)}
                      </span>
                      <span className={`tip-priority ${getPriorityClass(tip.priority)}`}>
                        {tip.priority}
                      </span>
                    </div>
                    <div className="tip-message">
                      {tip.message}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'etiquette' && etiquetteAdvice?.length > 0 && (
            <div className="etiquette-advice">
              {etiquetteAdvice
                .sort((a, b) => {
                  const importanceOrder = { critical: 3, important: 2, helpful: 1 };
                  return (importanceOrder[b.importance as keyof typeof importanceOrder] || 2) - 
                         (importanceOrder[a.importance as keyof typeof importanceOrder] || 2);
                })
                .map((advice, index) => (
                  <div key={index} className={`etiquette-card ${getPriorityClass(advice.importance)}`}>
                    <div className="etiquette-header">
                      <span className="etiquette-icon">
                        {getImportanceIcon(advice.importance)}
                      </span>
                      <span className="etiquette-situation">
                        {advice.situation}
                      </span>
                      <span className={`etiquette-importance ${getPriorityClass(advice.importance)}`}>
                        {advice.importance}
                      </span>
                    </div>
                    <div className="etiquette-advice-text">
                      {advice.advice}
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === 'tips' && (!localTips || localTips.length === 0) && (
            <div className="no-content">
              <p>No local tips available for this route.</p>
            </div>
          )}

          {activeTab === 'etiquette' && (!etiquetteAdvice || etiquetteAdvice.length === 0) && (
            <div className="no-content">
              <p>No etiquette advice available for this route.</p>
            </div>
          )}
        </div>
      </div>
    );
  } catch (error) {
    onError('Error displaying local tips. Please refresh the page.');
    return (
      <div className="error-message">
        Unable to display local insights. Please try again.
      </div>
    );
  }
};