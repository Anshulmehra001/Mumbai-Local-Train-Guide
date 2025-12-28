import React, { useState, useEffect } from 'react';
import { StationInput } from './StationInput';
import { RouteResults } from './RouteResults';
import { LocalTips } from './LocalTips';
import { ErrorMessage } from './ErrorMessage';
import { Station } from '../types/Station';
import { RouteResult, RouteOptions, UserProfile } from '../types/Route';
import { StationResolver } from '../services/StationResolver';
import { MumbaiRouteService } from '../services/RouteService';
import { MumbaiContextService } from '../services/ContextService';

interface RouteSearchProps {
  stationResolver: StationResolver;
  routeService: MumbaiRouteService;
  contextService: MumbaiContextService;
}

export const RouteSearch: React.FC<RouteSearchProps> = ({
  stationResolver,
  routeService,
  contextService
}) => {
  const [sourceValue, setSourceValue] = useState('');
  const [destinationValue, setDestinationValue] = useState('');
  const [sourceStation, setSourceStation] = useState<Station | null>(null);
  const [destinationStation, setDestinationStation] = useState<Station | null>(null);
  const [routeResults, setRouteResults] = useState<RouteResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sourceError, setSourceError] = useState<string | null>(null);
  const [destinationError, setDestinationError] = useState<string | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile>({
    isFirstTime: true,
    preferredCompartment: 'general'
  });

  const handleSourceChange = (value: string, station?: Station) => {
    setSourceValue(value);
    setSourceStation(station || null);
    if (routeResults.length > 0) {
      setRouteResults([]); // Clear results when input changes
    }
  };

  const handleDestinationChange = (value: string, station?: Station) => {
    setDestinationValue(value);
    setDestinationStation(station || null);
    if (routeResults.length > 0) {
      setRouteResults([]); // Clear results when input changes
    }
  };

  const validateInputs = (): boolean => {
    let isValid = true;

    if (!sourceValue.trim()) {
      setSourceError('Please enter a source station');
      isValid = false;
    } else if (!sourceStation) {
      setSourceError('Please select a valid source station from the suggestions');
      isValid = false;
    }

    if (!destinationValue.trim()) {
      setDestinationError('Please enter a destination station');
      isValid = false;
    } else if (!destinationStation) {
      setDestinationError('Please select a valid destination station from the suggestions');
      isValid = false;
    }

    if (sourceStation && destinationStation && sourceStation.id === destinationStation.id) {
      setError('Source and destination cannot be the same station');
      isValid = false;
    }

    return isValid;
  };

  const handleSearch = async () => {
    setError(null);
    setSourceError(null);
    setDestinationError(null);

    if (!validateInputs()) {
      return;
    }

    if (!sourceStation || !destinationStation) {
      setError('Please select valid stations from the suggestions');
      return;
    }

    setIsLoading(true);

    try {
      const options: RouteOptions = {
        preferFast: true,
        departureTime: new Date(),
        userProfile
      };

      const routes = await routeService.calculateRoute(
        sourceStation.name,
        destinationStation.name,
        options
      );

      if (!routes || routes.length === 0) {
        setError('No routes found between the selected stations. Please check if the stations are connected.');
        setRouteResults([]);
        return;
      }

      // Get alternatives
      const alternatives = await routeService.getAlternativeRoutes(
        sourceStation.name,
        destinationStation.name
      );

      // Get local tips and etiquette advice
      const localTips = contextService.getLocalTips(routes[0].route, userProfile);
      const etiquetteAdvice = contextService.getEtiquetteAdvice({
        currentTime: new Date(),
        route: routes[0].route,
        userProfile,
        isFirstTime: userProfile.isFirstTime
      });

      const results: RouteResult[] = routes.map(routeResult => ({
        ...routeResult,
        localTips,
        etiquetteAdvice,
        estimatedCost: calculateEstimatedCost(routeResult.route),
        peakHourWarnings: getPeakHourWarnings(routeResult.route)
      }));

      setRouteResults(results);
    } catch (error) {
      console.error('Route search error:', error);
      setError('Unable to find routes. Please check your internet connection and try again.');
      setRouteResults([]);
    } finally {
      setIsLoading(false);
    }
  };

  const calculateEstimatedCost = (route: any): number => {
    // Basic cost calculation - in real implementation this would be more sophisticated
    const baseFare = 5;
    const distanceFare = Math.ceil(route.distance / 5) * 5;
    return baseFare + distanceFare;
  };

  const getPeakHourWarnings = (route: any): string[] => {
    const currentHour = new Date().getHours();
    const warnings: string[] = [];

    if ((currentHour >= 7 && currentHour <= 11) || (currentHour >= 17 && currentHour <= 21)) {
      warnings.push('Peak hour detected - expect heavy crowds and longer boarding times');
      
      if (route.trainType === 'Fast') {
        warnings.push('Fast trains are extremely crowded during peak hours - consider slow trains for short distances');
      }
    }

    return warnings;
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSearch();
    }
  };

  return (
    <div className="route-search" onKeyPress={handleKeyPress}>
      <div className="search-form">
        <div className="station-inputs">
          <StationInput
            label="From"
            placeholder="Enter source station (e.g., CST, Bandra, Andheri)"
            value={sourceValue}
            onChange={handleSourceChange}
            onError={setSourceError}
            stationResolver={stationResolver}
            disabled={isLoading}
          />
          
          <div className="swap-button-container">
            <button
              className="swap-button"
              onClick={() => {
                const tempValue = sourceValue;
                const tempStation = sourceStation;
                handleSourceChange(destinationValue, destinationStation || undefined);
                handleDestinationChange(tempValue, tempStation || undefined);
              }}
              disabled={isLoading}
              title="Swap source and destination"
            >
              ⇄
            </button>
          </div>

          <StationInput
            label="To"
            placeholder="Enter destination station (e.g., Churchgate, Borivali)"
            value={destinationValue}
            onChange={handleDestinationChange}
            onError={setDestinationError}
            stationResolver={stationResolver}
            disabled={isLoading}
          />
        </div>

        <div className="user-preferences">
          <label className="preference-label">
            <input
              type="checkbox"
              checked={userProfile.isFirstTime}
              onChange={(e) => setUserProfile(prev => ({ ...prev, isFirstTime: e.target.checked }))}
            />
            First time using Mumbai locals
          </label>
          
          <select
            value={userProfile.preferredCompartment}
            onChange={(e) => setUserProfile(prev => ({ 
              ...prev, 
              preferredCompartment: e.target.value as 'general' | 'ladies' | 'first_class'
            }))}
            className="compartment-select"
          >
            <option value="general">General Compartment</option>
            <option value="ladies">Ladies Compartment</option>
            <option value="first_class">First Class</option>
          </select>
        </div>

        <ErrorMessage error={sourceError} type="error" />
        <ErrorMessage error={destinationError} type="error" />
        <ErrorMessage error={error} type="error" onDismiss={() => setError(null)} />

        <button
          className={`search-button ${isLoading ? 'loading' : ''}`}
          onClick={handleSearch}
          disabled={isLoading || !sourceValue.trim() || !destinationValue.trim()}
        >
          {isLoading ? 'Finding Routes...' : 'Find Routes'}
        </button>
      </div>

      {routeResults.length > 0 && (
        <div className="search-results">
          <RouteResults results={routeResults} onError={setError} />
          
          {(routeResults[0]?.localTips?.length > 0 || routeResults[0]?.etiquetteAdvice?.length > 0) && (
            <LocalTips
              localTips={routeResults[0].localTips}
              etiquetteAdvice={routeResults[0].etiquetteAdvice}
              onError={setError}
            />
          )}
        </div>
      )}
    </div>
  );
};