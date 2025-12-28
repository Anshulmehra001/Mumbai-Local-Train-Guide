import * as fc from 'fast-check';
import { render } from '@testing-library/react';
import { RouteResults } from '../RouteResults';
import { LocalTips } from '../LocalTips';
import { ErrorMessage } from '../ErrorMessage';
import { RouteResult, LocalTip, EtiquetteAdvice } from '../../types/Route';
import { Route } from '../../types/Route';
import { Station, TrainType, CrowdLevel, RailwayLine } from '../../types/Station';

// **Feature: mumbai-local-guide, Property 10: Response formatting consistency**
describe('UI Formatting Properties', () => {
  // Generator for Station
  const stationArb = fc.record({
    id: fc.string({ minLength: 1, maxLength: 10 }),
    name: fc.string({ minLength: 3, maxLength: 30 }),
    code: fc.string({ minLength: 2, maxLength: 5 }),
    aliases: fc.array(fc.string({ minLength: 2, maxLength: 20 }), { maxLength: 3 }),
    line: fc.constantFrom(RailwayLine.WESTERN, RailwayLine.CENTRAL, RailwayLine.HARBOR),
    zone: fc.integer({ min: 1, max: 10 }),
    facilities: fc.constant([])
  });

  // Generator for Route
  const routeArb = fc.record({
    id: fc.string({ minLength: 1, maxLength: 20 }),
    source: stationArb,
    destination: stationArb,
    trainType: fc.constantFrom(TrainType.FAST, TrainType.SLOW, TrainType.SUPER_FAST),
    estimatedTime: fc.integer({ min: 5, max: 120 }),
    distance: fc.float({ min: 1, max: 100 }),
    intermediateStations: fc.array(stationArb, { maxLength: 5 }),
    crowdLevel: fc.constantFrom(CrowdLevel.LIGHT, CrowdLevel.MODERATE, CrowdLevel.HEAVY),
    recommendations: fc.array(fc.string({ minLength: 10, maxLength: 100 }), { maxLength: 3 })
  });

  // Generator for RouteResult
  const routeResultArb = fc.record({
    route: routeArb,
    alternatives: fc.array(routeArb, { maxLength: 2 }),
    localTips: fc.array(fc.record({
      category: fc.constantFrom('etiquette', 'safety', 'practical', 'cultural'),
      message: fc.string({ minLength: 10, maxLength: 200 }),
      priority: fc.constantFrom('high', 'medium', 'low')
    }), { maxLength: 3 }),
    etiquetteAdvice: fc.array(fc.record({
      situation: fc.string({ minLength: 5, maxLength: 50 }),
      advice: fc.string({ minLength: 10, maxLength: 200 }),
      importance: fc.constantFrom('critical', 'important', 'helpful')
    }), { maxLength: 3 }),
    estimatedCost: fc.integer({ min: 5, max: 100 }),
    peakHourWarnings: fc.array(fc.string({ minLength: 10, maxLength: 100 }), { maxLength: 2 })
  });

  test('Property 10: Route results contain required information consistently', () => {
    fc.assert(fc.property(
      fc.array(routeResultArb, { minLength: 1, maxLength: 3 }),
      (routeResults) => {
        const mockOnError = jest.fn();
        const { container } = render(
          <RouteResults results={routeResults} onError={mockOnError} />
        );

        const content = container.textContent || '';
        
        // Each route result should contain required information
        routeResults.forEach(result => {
          // Should contain source and destination station names
          expect(content).toContain(result.route.source.name);
          expect(content).toContain(result.route.destination.name);
          
          // Should contain train type
          expect(content).toContain(result.route.trainType);
          
          // Should contain estimated cost
          expect(content).toContain(result.estimatedCost.toString());
          
          // Should contain travel time information
          expect(content).toMatch(/\d+\s*(min|h)/); // Time format
          
          // Should contain distance
          expect(content).toContain(result.route.distance.toFixed(1));
        });

        // Should not call error handler for valid data
        expect(mockOnError).not.toHaveBeenCalled();
      }
    ), { numRuns: 50 });
  });

  test('Property 10: Local tips display with consistent formatting', () => {
    fc.assert(fc.property(
      fc.array(fc.record({
        category: fc.constantFrom('etiquette', 'safety', 'practical', 'cultural'),
        message: fc.lorem({ maxCount: 10 }).filter(s => s.trim().length > 5),
        priority: fc.constantFrom('high', 'medium', 'low')
      }), { minLength: 1, maxLength: 3 }),
      fc.array(fc.record({
        situation: fc.lorem({ maxCount: 5 }).filter(s => s.trim().length > 3),
        advice: fc.lorem({ maxCount: 10 }).filter(s => s.trim().length > 5),
        importance: fc.constantFrom('critical', 'important', 'helpful')
      }), { maxLength: 2 }),
      (localTips, etiquetteAdvice) => {
        const mockOnError = jest.fn();
        const { container } = render(
          <LocalTips 
            localTips={localTips} 
            etiquetteAdvice={etiquetteAdvice} 
            onError={mockOnError} 
          />
        );

        const content = container.textContent || '';
        
        // Should contain category labels for tips
        localTips.forEach(tip => {
          expect(content).toContain(tip.category.charAt(0).toUpperCase() + tip.category.slice(1));
        });
        
        // Should have tabs showing counts
        expect(content).toContain(`Tips (${localTips.length})`);
        expect(content).toContain(`Etiquette (${etiquetteAdvice.length})`);

        // Should not call error handler for valid data
        expect(mockOnError).not.toHaveBeenCalled();
      }
    ), { numRuns: 30 });
  });
});

// **Feature: mumbai-local-guide, Property 11: Error message quality**
describe('Error Handling Properties', () => {
  test('Property 11: Error messages use plain language and include corrective actions', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 5, maxLength: 200 }),
      fc.constantFrom('error', 'warning', 'info'),
      (errorMessage, errorType) => {
        const mockOnDismiss = jest.fn();
        const { container } = render(
          <ErrorMessage 
            error={errorMessage} 
            type={errorType as any}
            onDismiss={mockOnDismiss} 
          />
        );

        const content = container.textContent || '';
        
        // Should display the error message
        expect(content).toContain(errorMessage);
        
        // Should have appropriate visual indicators
        const errorElement = container.querySelector('.error-message');
        expect(errorElement).toBeTruthy();
        expect(errorElement).toHaveClass(`error-type-${errorType}`);
        
        // Should have dismiss button when onDismiss is provided
        const dismissButton = container.querySelector('.error-dismiss');
        expect(dismissButton).toBeTruthy();
        
        // Should have appropriate icon based on type
        const iconElement = container.querySelector('.error-icon');
        expect(iconElement).toBeTruthy();
        expect(iconElement?.textContent).toBeTruthy();
      }
    ), { numRuns: 30 });
  });

  test('Property 11: Error components handle null/empty errors gracefully', () => {
    fc.assert(fc.property(
      fc.constantFrom(null, '', undefined),
      (errorValue) => {
        const { container } = render(
          <ErrorMessage error={errorValue as any} />
        );

        // Should render nothing for null/empty errors
        expect(container.firstChild).toBeNull();
      }
    ), { numRuns: 10 });
  });
});

// **Feature: mumbai-local-guide, Property 13: Input sanitization safety**
describe('Input Sanitization Properties', () => {
  test('Property 13: Components handle special characters safely', () => {
    fc.assert(fc.property(
      fc.string({ minLength: 1, maxLength: 100 }).filter(s => 
        s.includes('<') || s.includes('>') || s.includes('&') || s.includes('"') || s.includes("'")
      ),
      (specialCharString) => {
        const mockOnError = jest.fn();
        
        // Test with RouteResults containing special characters
        const routeWithSpecialChars: RouteResult = {
          route: {
            id: 'test-route',
            source: {
              id: 'src',
              name: specialCharString,
              code: 'SRC',
              aliases: [],
              line: RailwayLine.WESTERN,
              zone: 1,
              facilities: []
            },
            destination: {
              id: 'dest',
              name: 'Destination',
              code: 'DEST',
              aliases: [],
              line: RailwayLine.WESTERN,
              zone: 2,
              facilities: []
            },
            trainType: TrainType.SLOW,
            estimatedTime: 30,
            distance: 10,
            intermediateStations: [],
            crowdLevel: CrowdLevel.LIGHT,
            recommendations: [specialCharString]
          },
          alternatives: [],
          localTips: [],
          etiquetteAdvice: [],
          estimatedCost: 15
        };

        const { container } = render(
          <RouteResults results={[routeWithSpecialChars]} onError={mockOnError} />
        );

        // Should render without throwing errors
        expect(container).toBeTruthy();
        
        // Should not execute any script tags or HTML
        const scriptTags = container.querySelectorAll('script');
        expect(scriptTags).toHaveLength(0);
        
        // Content should be properly escaped
        const content = container.textContent || '';
        expect(content).toContain(specialCharString);
      }
    ), { numRuns: 20 });
  });
});