import React from 'react';
import { RouteResult, Route } from '../types/Route';
import { CrowdLevel, TrainType } from '../types/Station';

interface RouteResultsProps {
  results: RouteResult[];
  onError: (error: string | null) => void;
}

export const RouteResults: React.FC<RouteResultsProps> = ({ results, onError }) => {
  if (!results || results.length === 0) {
    return null;
  }

  const formatTime = (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const getCrowdIcon = (crowdLevel: CrowdLevel): string => {
    switch (crowdLevel) {
      case CrowdLevel.LIGHT:
        return '🟢';
      case CrowdLevel.MODERATE:
        return '🟡';
      case CrowdLevel.HEAVY:
        return '🔴';
      case CrowdLevel.EXTREMELY_CROWDED:
        return '🔴🔴';
      default:
        return '⚪';
    }
  };

  const getTrainTypeIcon = (trainType: TrainType): string => {
    switch (trainType) {
      case TrainType.FAST:
        return '⚡';
      case TrainType.SLOW:
        return '🚂';
      case TrainType.SUPER_FAST:
        return '🚄';
      case TrainType.LADIES_SPECIAL:
        return '👩';
      default:
        return '🚂';
    }
  };

  const renderRoute = (route: Route, isAlternative: boolean = false) => (
    <div key={route.id} className={`route-card ${isAlternative ? 'alternative' : 'primary'}`}>
      <div className="route-header">
        <div className="route-path">
          <span className="station-name">{route.source.name}</span>
          <span className="route-arrow">→</span>
          <span className="station-name">{route.destination.name}</span>
        </div>
        <div className="route-badges">
          <span className="train-type-badge">
            {getTrainTypeIcon(route.trainType)} {route.trainType}
          </span>
          <span className="crowd-badge">
            {getCrowdIcon(route.crowdLevel)} {route.crowdLevel}
          </span>
        </div>
      </div>
      
      <div className="route-details">
        <div className="route-timing">
          <span className="travel-time">
            <strong>{formatTime(route.estimatedTime)}</strong> travel time
          </span>
          <span className="distance">
            {route.distance.toFixed(1)} km
          </span>
        </div>
        
        {route.intermediateStations.length > 0 && (
          <div className="intermediate-stations">
            <span className="stations-label">Via: </span>
            <span className="stations-list">
              {route.intermediateStations.slice(0, 3).map(station => station.name).join(' • ')}
              {route.intermediateStations.length > 3 && ` • +${route.intermediateStations.length - 3} more`}
            </span>
          </div>
        )}
        
        {route.recommendations.length > 0 && (
          <div className="route-recommendations">
            {route.recommendations.map((rec, index) => (
              <div key={index} className="recommendation">
                💡 {rec}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  try {
    return (
      <div className="route-results">
        {results.map((result, index) => (
          <div key={index} className="route-result">
            {/* Peak hour warnings */}
            {result.peakHourWarnings && result.peakHourWarnings.length > 0 && (
              <div className="peak-hour-warnings">
                {result.peakHourWarnings.map((warning, idx) => (
                  <div key={idx} className="warning-message">
                    ⚠️ {warning}
                  </div>
                ))}
              </div>
            )}
            
            {/* Primary route */}
            {renderRoute(result.route, false)}
            
            {/* Alternative routes */}
            {result.alternatives.length > 0 && (
              <div className="alternative-routes">
                <h4 className="alternatives-title">Alternative Routes</h4>
                {result.alternatives.slice(0, 2).map(route => renderRoute(route, true))}
              </div>
            )}
            
            {/* Cost information */}
            <div className="cost-info">
              <span className="estimated-cost">
                Estimated cost: ₹{result.estimatedCost}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  } catch (error) {
    onError('Error displaying route results. Please try again.');
    return (
      <div className="error-message">
        Unable to display route results. Please try searching again.
      </div>
    );
  }
};