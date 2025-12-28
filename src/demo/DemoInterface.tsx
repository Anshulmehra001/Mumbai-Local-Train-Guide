import React, { useState } from 'react';
import { RouteSearch } from '../components/RouteSearch';
import { StationResolver } from '../services/StationResolver';
import { MumbaiRouteService } from '../services/RouteService';
import { MumbaiContextService } from '../services/ContextService';

interface DemoInterfaceProps {
  stationResolver: StationResolver;
  routeService: MumbaiRouteService;
  contextService: MumbaiContextService;
}

export const DemoInterface: React.FC<DemoInterfaceProps> = ({
  stationResolver,
  routeService,
  contextService
}) => {
  const [activeDemo, setActiveDemo] = useState<'search' | 'features' | 'context'>('search');

  const demoQueries = [
    { from: 'CST', to: 'Bandra', description: 'Popular route from South Mumbai to Western suburbs' },
    { from: 'Andheri', to: 'Churchgate', description: 'Reverse commute during evening rush' },
    { from: 'Kalyan', to: 'CSMT', description: 'Long distance Central line journey' },
    { from: 'Borivali', to: 'Dadar', description: 'Western line to major junction' }
  ];

  const handleDemoQuery = (from: string, to: string) => {
    // This would trigger the search in the RouteSearch component
    // For demo purposes, we'll just show the interface
  };

  const renderFeatureShowcase = () => (
    <div className="demo-features">
      <h3>Key Features Demonstration</h3>
      
      <div className="feature-grid">
        <div className="feature-card">
          <h4>🚂 Intelligent Station Resolution</h4>
          <p>Understands multiple station names, codes, and local aliases:</p>
          <ul>
            <li><strong>CST</strong> → Chhatrapati Shivaji Maharaj Terminus</li>
            <li><strong>VT</strong> → Victoria Terminus (old name)</li>
            <li><strong>ANR</strong> → Andheri</li>
            <li><strong>BDR</strong> → Bandra</li>
          </ul>
        </div>

        <div className="feature-card">
          <h4>⏰ Peak Hour Intelligence</h4>
          <p>Provides crowd level estimates and timing recommendations:</p>
          <ul>
            <li>Morning Rush: 7:00 AM - 11:00 AM</li>
            <li>Evening Rush: 5:00 PM - 9:00 PM</li>
            <li>Crowd level indicators: 🟢 🟡 🔴</li>
            <li>Fast vs Slow train recommendations</li>
          </ul>
        </div>

        <div className="feature-card">
          <h4>🎯 Local Context Integration</h4>
          <p>Leverages Mumbai-specific knowledge:</p>
          <ul>
            <li>Local terminology explanations</li>
            <li>Cultural etiquette tips</li>
            <li>Safety recommendations</li>
            <li>First-time user guidance</li>
          </ul>
        </div>

        <div className="feature-card">
          <h4>🗺️ Multi-Line Coverage</h4>
          <p>Comprehensive Mumbai suburban network:</p>
          <ul>
            <li><strong>Western Line:</strong> Churchgate to Borivali</li>
            <li><strong>Central Line:</strong> CSMT to Kalyan</li>
            <li><strong>Harbor Line:</strong> CSMT to Panvel</li>
            <li>Major junctions and connections</li>
          </ul>
        </div>
      </div>
    </div>
  );

  const renderContextShowcase = () => (
    <div className="demo-context">
      <h3>Mumbai Local Context Integration</h3>
      
      <div className="context-sections">
        <div className="context-section">
          <h4>📚 Local Terminology</h4>
          <div className="terminology-grid">
            <div className="term-card">
              <strong>Dabba</strong>
              <p>Compartment or coach - "Which dabba are you in?"</p>
            </div>
            <div className="term-card">
              <strong>Fast/Slow</strong>
              <p>Express vs All-station trains - "Take fast to save time"</p>
            </div>
            <div className="term-card">
              <strong>Cutting</strong>
              <p>Half ticket (student fare) - "Show ID for cutting"</p>
            </div>
            <div className="term-card">
              <strong>Up/Down</strong>
              <p>Direction terminology - "Up towards CST, Down to suburbs"</p>
            </div>
          </div>
        </div>

        <div className="context-section">
          <h4>🤝 Cultural Etiquette</h4>
          <div className="etiquette-list">
            <div className="etiquette-item critical">
              <span className="importance">🚨 Critical</span>
              <p>Let passengers exit before boarding</p>
            </div>
            <div className="etiquette-item important">
              <span className="importance">⚠️ Important</span>
              <p>Keep bags on overhead racks during peak hours</p>
            </div>
            <div className="etiquette-item helpful">
              <span className="importance">💡 Helpful</span>
              <p>Stand on left side of escalators</p>
            </div>
          </div>
        </div>

        <div className="context-section">
          <h4>🛡️ Safety Tips</h4>
          <div className="safety-tips">
            <p>• Stay away from doors until train stops completely</p>
            <p>• Hold handrails firmly during peak hours</p>
            <p>• Keep valuables secure in crowded areas</p>
            <p>• Be careful of platform gap</p>
            <p>• Don't lean out of moving trains</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="demo-interface">
      <div className="demo-header">
        <h2>Mumbai Local Train Guide - Interactive Demo</h2>
        <p>Experience intelligent navigation with local Mumbai knowledge</p>
        
        <div className="demo-tabs">
          <button 
            className={`demo-tab ${activeDemo === 'search' ? 'active' : ''}`}
            onClick={() => setActiveDemo('search')}
          >
            🔍 Route Search
          </button>
          <button 
            className={`demo-tab ${activeDemo === 'features' ? 'active' : ''}`}
            onClick={() => setActiveDemo('features')}
          >
            ⚡ Features
          </button>
          <button 
            className={`demo-tab ${activeDemo === 'context' ? 'active' : ''}`}
            onClick={() => setActiveDemo('context')}
          >
            🏛️ Local Context
          </button>
        </div>
      </div>

      <div className="demo-content">
        {activeDemo === 'search' && (
          <div className="demo-search">
            <div className="demo-suggestions">
              <h3>Try These Popular Routes</h3>
              <div className="suggestion-grid">
                {demoQueries.map((query, index) => (
                  <div key={index} className="suggestion-card">
                    <div className="route-preview">
                      <span className="station">{query.from}</span>
                      <span className="arrow">→</span>
                      <span className="station">{query.to}</span>
                    </div>
                    <p className="route-description">{query.description}</p>
                    <button 
                      className="try-route-btn"
                      onClick={() => handleDemoQuery(query.from, query.to)}
                    >
                      Try This Route
                    </button>
                  </div>
                ))}
              </div>
            </div>
            
            <RouteSearch
              stationResolver={stationResolver}
              routeService={routeService}
              contextService={contextService}
            />
          </div>
        )}

        {activeDemo === 'features' && renderFeatureShowcase()}
        {activeDemo === 'context' && renderContextShowcase()}
      </div>
    </div>
  );
};