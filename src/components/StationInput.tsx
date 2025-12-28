import React, { useState, useEffect } from 'react';
import { Station } from '../types/Station';
import { StationResolver } from '../services/StationResolver';

interface StationInputProps {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string, station?: Station) => void;
  onError: (error: string | null) => void;
  stationResolver: StationResolver;
  disabled?: boolean;
}

export const StationInput: React.FC<StationInputProps> = ({
  label,
  placeholder,
  value,
  onChange,
  onError,
  stationResolver,
  disabled = false
}) => {
  const [suggestions, setSuggestions] = useState<Station[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isValidStation, setIsValidStation] = useState(false);

  useEffect(() => {
    if (value.length >= 2) {
      try {
        const foundStations = stationResolver.findStation(value);
        setSuggestions(foundStations.slice(0, 5)); // Limit to 5 suggestions
        setShowSuggestions(foundStations.length > 0);
        
        // Check if current value exactly matches a station
        const exactMatch = foundStations.find(station => 
          station.name.toLowerCase() === value.toLowerCase() ||
          station.code.toLowerCase() === value.toLowerCase() ||
          station.aliases.some(alias => alias.toLowerCase() === value.toLowerCase())
        );
        
        setIsValidStation(!!exactMatch);
        
        if (value.length >= 3 && foundStations.length === 0) {
          const similarStations = stationResolver.suggestSimilarStations(value);
          if (similarStations.length > 0) {
            const suggestions = similarStations.map(s => s.name).join(', ');
            onError(`Station "${value}" not found. Did you mean: ${suggestions}?`);
          } else {
            onError(`Station "${value}" not found. Please check the spelling.`);
          }
        } else {
          onError(null);
        }
      } catch (error) {
        onError('Error searching for stations. Please try again.');
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
      setIsValidStation(false);
      onError(null);
    }
  }, [value, stationResolver, onError]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    onChange(newValue);
  };

  const handleSuggestionClick = (station: Station) => {
    onChange(station.name, station);
    setShowSuggestions(false);
    setIsValidStation(true);
    onError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="station-input-container">
      <label htmlFor={`station-${label}`} className="station-input-label">
        {label}
      </label>
      <div className="station-input-wrapper">
        <input
          id={`station-${label}`}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          className={`station-input ${isValidStation ? 'valid' : ''} ${disabled ? 'disabled' : ''}`}
          autoComplete="off"
        />
        {showSuggestions && suggestions.length > 0 && (
          <div className="station-suggestions">
            {suggestions.map((station) => (
              <div
                key={station.id}
                className="station-suggestion"
                onClick={() => handleSuggestionClick(station)}
              >
                <div className="station-name">{station.name}</div>
                <div className="station-details">
                  {station.code} • {station.line} Line
                  {station.aliases.length > 0 && (
                    <span className="station-aliases">
                      {' '}• Also known as: {station.aliases.join(', ')}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};