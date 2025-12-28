import React, { useState, useEffect } from 'react';
import './App.css';
import './components/Components.css';
import './demo/Demo.css';
import { DemoInterface } from './demo/DemoInterface';
import { RouteSearch } from './components/RouteSearch';
import { ErrorMessage } from './components/ErrorMessage';
import { StationResolver } from './services/StationResolver';
import { MumbaiRouteService } from './services/RouteService';
import { MumbaiContextService } from './services/ContextService';

function App() {
  const [stationResolver, setStationResolver] = useState<StationResolver | null>(null);
  const [routeService, setRouteService] = useState<MumbaiRouteService | null>(null);
  const [contextService, setContextService] = useState<MumbaiContextService | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDemo, setShowDemo] = useState(true);

  useEffect(() => {
    const initializeServices = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // Initialize services
        const stationResolverInstance = new StationResolver();
        const contextServiceInstance = new MumbaiContextService();
        const routeServiceInstance = new MumbaiRouteService(stationResolverInstance, contextServiceInstance);

        // Load initial data
        await Promise.all([
          stationResolverInstance.initialize(),
          contextServiceInstance.initialize()
        ]);

        setStationResolver(stationResolverInstance);
        setContextService(contextServiceInstance);
        setRouteService(routeServiceInstance);
      } catch (error) {
        console.error('Failed to initialize services:', error);
        setError('Failed to load Mumbai Local Train Guide. Please refresh the page to try again.');
      } finally {
        setIsLoading(false);
      }
    };

    initializeServices();
  }, []);

  if (isLoading) {
    return (
      <div className="App">
        <header className="App-header">
          <h1>Mumbai Local Train Guide</h1>
          <p>Loading Mumbai station data and local context...</p>
          <div className="loading-spinner">🚂</div>
        </header>
      </div>
    );
  }

  if (error || !stationResolver || !routeService || !contextService) {
    return (
      <div className="App">
        <header className="App-header">
          <h1>Mumbai Local Train Guide</h1>
          <ErrorMessage 
            error={error || 'Failed to initialize the application'} 
            type="error" 
          />
          <button 
            onClick={() => window.location.reload()} 
            className="retry-button"
          >
            Retry
          </button>
        </header>
      </div>
    );
  }

  return (
    <div className="App">
      <header className="App-header">
        <h1>Mumbai Local Train Guide</h1>
        <p>Your intelligent companion for navigating Mumbai's local train network</p>
        
        <div className="app-mode-toggle">
          <button
            className={`mode-button ${showDemo ? 'active' : ''}`}
            onClick={() => setShowDemo(true)}
          >
            🎯 Interactive Demo
          </button>
          <button
            className={`mode-button ${!showDemo ? 'active' : ''}`}
            onClick={() => setShowDemo(false)}
          >
            🔍 Simple Search
          </button>
        </div>
      </header>
      
      <main className="App-main">
        {showDemo ? (
          <DemoInterface
            stationResolver={stationResolver}
            routeService={routeService}
            contextService={contextService}
          />
        ) : (
          <RouteSearch
            stationResolver={stationResolver}
            routeService={routeService}
            contextService={contextService}
          />
        )}
      </main>
      
      <footer className="App-footer">
        <p>
          Built with local knowledge • Powered by Mumbai's railway expertise • 
          <a href="https://github.com/your-repo/mumbai-local-guide" target="_blank" rel="noopener noreferrer">
            View on GitHub
          </a>
        </p>
      </footer>
    </div>
  );
}

export default App;