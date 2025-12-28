import { MumbaiContextService } from './ContextService';
import { Route, UserProfile, LocalTip, EtiquetteAdvice } from '../types/Route';
import { TravelContext, LocalContext, PeakHourPattern, CulturalTip, TerminologyMap, EtiquetteRule } from '../types/Context';
import { Station, TrainType, CrowdLevel } from '../types/Station';
import * as fc from 'fast-check';

// Test data
const testLocalContext: LocalContext = {
  stationMappings: new Map(),
  peakHourPatterns: [
    {
      startTime: '07:00',
      endTime: '11:00',
      direction: 'towards_cst',
      crowdMultiplier: 2.5,
      description: 'Morning rush'
    },
    {
      startTime: '17:00',
      endTime: '21:00',
      direction: 'away_from_cst',
      crowdMultiplier: 2.8,
      description: 'Evening rush'
    }
  ],
  culturalTips: [
    { context: 'peak_hours', tip: 'Let passengers exit before boarding', category: 'etiquette' },
    { context: 'general', tip: 'Offer seats to elderly and pregnant women', category: 'etiquette' },
    { context: 'safety', tip: 'Hold handrails firmly during peak hours', category: 'safety' }
  ],
  localTerminology: {
    'dabba': {
      meaning: 'Compartment or coach',
      usage: 'Commonly used to refer to train compartments',
      examples: ['Which dabba are you in?']
    },
    'fast': {
      meaning: 'Express trains that skip stations',
      usage: 'Faster but more crowded trains',
      examples: ['Take the fast train to save time']
    },
    'slow': {
      meaning: 'All-station trains that stop everywhere',
      usage: 'Less crowded but slower trains',
      examples: ['Take slow train for short distances']
    },
    'cutting': {
      meaning: 'Half ticket (student/child fare)',
      usage: 'Used for discounted tickets',
      examples: ['I need a cutting ticket']
    },
    'darwaza': {
      meaning: 'Door or entrance',
      usage: 'Used to refer to train doors',
      examples: ['Stand near the darwaza']
    },
    'khidki': {
      meaning: 'Window seat',
      usage: 'Preferred seating position',
      examples: ['I got a khidki seat']
    },
    'up': {
      meaning: 'Direction towards CST/Churchgate',
      usage: 'Railway directional terminology',
      examples: ['Take the up train']
    },
    'down': {
      meaning: 'Direction away from CST/Churchgate',
      usage: 'Railway directional terminology',
      examples: ['Take the down train']
    }
  },
  etiquetteRules: [
    {
      situation: 'boarding_train',
      rule: 'Let passengers exit before boarding',
      importance: 'critical',
      consequences: 'Blocking exits causes delays'
    },
    {
      situation: 'peak_hours',
      rule: 'Keep bags on overhead racks',
      importance: 'important',
      consequences: 'Floor bags take up space'
    }
  ]
};

describe('MumbaiContextService', () => {
  let contextService: MumbaiContextService;

  beforeEach(() => {
    contextService = new MumbaiContextService(testLocalContext);
  });

  describe('Unit Tests', () => {
    test('should provide local tips for peak hour routes', () => {
      const mockRoute: Route = {
        id: 'test-route',
        source: { id: 'CST', name: 'Chhatrapati Shivaji Maharaj Terminus', code: 'CST', aliases: ['CSMT'], line: 'central', zone: 1, facilities: [] },
        destination: { id: 'BDR', name: 'Bandra', code: 'BDR', aliases: [], line: 'western', zone: 2, facilities: [] },
        trainType: 'fast' as TrainType,
        estimatedTime: 45,
        distance: 25,
        intermediateStations: [],
        crowdLevel: 'heavy' as CrowdLevel,
        recommendations: []
      };

      const userProfile: UserProfile = { isFirstTime: true };
      
      const tips = contextService.getLocalTips(mockRoute, userProfile);
      
      expect(tips).toBeInstanceOf(Array);
      expect(tips.length).toBeGreaterThan(0);
      
      // Should have tips for first-time users
      const firstTimeTips = tips.filter(tip => tip.message.includes('first') || tip.message.includes('helpful') || tip.message.includes('Mumbai'));
      expect(firstTimeTips.length).toBeGreaterThan(0);
    });

    test('should provide etiquette advice based on context', () => {
      const travelContext: TravelContext = {
        currentTime: new Date('2024-01-01T08:00:00'), // Peak hour
        isFirstTime: true
      };
      
      const advice = contextService.getEtiquetteAdvice(travelContext);
      
      expect(advice).toBeInstanceOf(Array);
      expect(advice.length).toBeGreaterThan(0);
      
      // Should have critical advice for first-time users
      const criticalAdvice = advice.filter(a => a.importance === 'critical');
      expect(criticalAdvice.length).toBeGreaterThan(0);
    });

    test('should explain local terminology', () => {
      const text = "Take the fast train from the dabba near the darwaza";
      const explanations = contextService.getTerminologyExplanations(text);
      
      expect(explanations).toBeInstanceOf(Array);
      expect(explanations.length).toBeGreaterThan(0);
      
      // Should explain 'dabba', 'fast', and 'darwaza'
      const terms = explanations.map(e => e.term);
      expect(terms).toContain('dabba');
      expect(terms).toContain('fast');
      expect(terms).toContain('darwaza');
    });
  });

  describe('Property-Based Tests', () => {
    /**
     * **Feature: mumbai-local-guide, Property 6: Contextual advice provision**
     * **Validates: Requirements 2.1, 4.2**
     */
    test('Property 6: For any valid route and time combination, system should provide relevant local etiquette tips and cultural context', async () => {
      // Wait for context to load
      await new Promise(resolve => setTimeout(resolve, 200));

      await fc.assert(fc.asyncProperty(
        // Generate valid routes
        fc.record({
          id: fc.string({ minLength: 1, maxLength: 10 }),
          source: fc.record({
            id: fc.constantFrom('CST', 'BDR', 'ANR', 'DNA', 'KRL'),
            name: fc.constantFrom('CST', 'Bandra', 'Andheri', 'Dadar', 'Kurla'),
            code: fc.constantFrom('CST', 'BDR', 'ANR', 'DNA', 'KRL'),
            aliases: fc.array(fc.string(), { maxLength: 3 }),
            line: fc.constantFrom('western', 'central', 'harbor'),
            zone: fc.integer({ min: 1, max: 5 }),
            facilities: fc.array(fc.string(), { maxLength: 2 })
          }),
          destination: fc.record({
            id: fc.constantFrom('CST', 'BDR', 'ANR', 'DNA', 'KRL'),
            name: fc.constantFrom('CST', 'Bandra', 'Andheri', 'Dadar', 'Kurla'),
            code: fc.constantFrom('CST', 'BDR', 'ANR', 'DNA', 'KRL'),
            aliases: fc.array(fc.string(), { maxLength: 3 }),
            line: fc.constantFrom('western', 'central', 'harbor'),
            zone: fc.integer({ min: 1, max: 5 }),
            facilities: fc.array(fc.string(), { maxLength: 2 })
          }),
          trainType: fc.constantFrom('fast', 'slow', 'express'),
          estimatedTime: fc.integer({ min: 10, max: 120 }),
          distance: fc.integer({ min: 5, max: 100 }),
          intermediateStations: fc.array(fc.anything(), { maxLength: 5 }),
          crowdLevel: fc.constantFrom('light', 'moderate', 'heavy'),
          recommendations: fc.array(fc.string(), { maxLength: 3 })
        }),
        // Generate valid times (24-hour format)
        fc.record({
          currentTime: fc.date({ min: new Date('2024-01-01T00:00:00'), max: new Date('2024-01-01T23:59:59') }),
          isFirstTime: fc.boolean()
        }),
        async (route: Route, context: TravelContext) => {
          const tips = contextService.getLocalTips(route);
          const advice = contextService.getEtiquetteAdvice(context);
          
          // Property: Should always provide some form of contextual advice
          expect(tips).toBeInstanceOf(Array);
          expect(advice).toBeInstanceOf(Array);
          
          // Property: Tips should have valid categories
          tips.forEach(tip => {
            expect(['etiquette', 'safety', 'practical', 'cultural']).toContain(tip.category);
            expect(['high', 'medium', 'low']).toContain(tip.priority);
            expect(tip.message).toBeTruthy();
            expect(typeof tip.message).toBe('string');
          });
          
          // Property: Advice should have valid importance levels
          advice.forEach(adv => {
            expect(['critical', 'important', 'helpful']).toContain(adv.importance);
            expect(adv.situation).toBeTruthy();
            expect(adv.advice).toBeTruthy();
            expect(typeof adv.advice).toBe('string');
          });
        }
      ), { numRuns: 100 });
    });

    /**
     * **Feature: mumbai-local-guide, Property 7: Technical term explanation**
     * **Validates: Requirements 2.2, 5.3**
     */
    test('Property 7: For any response containing local terminology or abbreviations, explanations should be provided consistently', async () => {
      // Wait for context to load
      await new Promise(resolve => setTimeout(resolve, 200));

      await fc.assert(fc.property(
        // Generate text containing known Mumbai local terms
        fc.oneof(
          fc.constant("Take the fast train from the dabba"),
          fc.constant("Get a cutting ticket for the slow train"),
          fc.constant("Stand near the darwaza for quick exit"),
          fc.constant("Ladies special trains are less crowded"),
          fc.constant("Take the up train towards CST"),
          fc.constant("First class tickets are expensive"),
          fc.string().map(s => s + " dabba fast slow cutting"),
          fc.string().map(s => s + " darwaza khidki up down")
        ),
        (text: string) => {
          const explanations = contextService.getTerminologyExplanations(text);
          
          // Property: Should return array of explanations
          expect(explanations).toBeInstanceOf(Array);
          
          // Property: Each explanation should have term and explanation
          explanations.forEach(exp => {
            expect(exp.term).toBeTruthy();
            expect(exp.explanation).toBeTruthy();
            expect(typeof exp.term).toBe('string');
            expect(typeof exp.explanation).toBe('string');
            
            // Property: The term should actually appear in the input text (case insensitive)
            expect(text.toLowerCase()).toContain(exp.term.toLowerCase());
          });
          
          // Property: Known terms should be explained when present
          const knownTerms = ['dabba', 'fast', 'slow', 'cutting', 'darwaza', 'khidki', 'up', 'down'];
          const lowerText = text.toLowerCase();
          const explainedTerms = explanations.map(e => e.term.toLowerCase());
          
          knownTerms.forEach(term => {
            if (lowerText.includes(term)) {
              expect(explainedTerms).toContain(term);
            }
          });
        }
      ), { numRuns: 100 });
    });

    /**
     * **Feature: mumbai-local-guide, Property 8: User experience adaptation**
     * **Validates: Requirements 2.5**
     */
    test('Property 8: For any first-time user interaction, additional explanatory context should be provided compared to regular user interactions', async () => {
      // Wait for context to load
      await new Promise(resolve => setTimeout(resolve, 200));

      await fc.assert(fc.asyncProperty(
        // Generate route data
        fc.record({
          id: fc.string({ minLength: 1, maxLength: 10 }),
          source: fc.record({
            id: fc.constantFrom('CST', 'BDR', 'ANR'),
            name: fc.constantFrom('CST', 'Bandra', 'Andheri'),
            code: fc.constantFrom('CST', 'BDR', 'ANR'),
            aliases: fc.array(fc.string(), { maxLength: 2 }),
            line: fc.constantFrom('western', 'central'),
            zone: fc.integer({ min: 1, max: 3 }),
            facilities: fc.array(fc.string(), { maxLength: 2 })
          }),
          destination: fc.record({
            id: fc.constantFrom('DNA', 'KRL', 'BVD'),
            name: fc.constantFrom('Dadar', 'Kurla', 'Borivali'),
            code: fc.constantFrom('DNA', 'KRL', 'BVD'),
            aliases: fc.array(fc.string(), { maxLength: 2 }),
            line: fc.constantFrom('western', 'central'),
            zone: fc.integer({ min: 1, max: 3 }),
            facilities: fc.array(fc.string(), { maxLength: 2 })
          }),
          trainType: fc.constantFrom('fast', 'slow'),
          estimatedTime: fc.integer({ min: 15, max: 90 }),
          distance: fc.integer({ min: 10, max: 80 }),
          intermediateStations: fc.array(fc.anything(), { maxLength: 3 }),
          crowdLevel: fc.constantFrom('light', 'moderate', 'heavy'),
          recommendations: fc.array(fc.string(), { maxLength: 2 })
        }),
        // Generate travel context
        fc.record({
          currentTime: fc.date({ min: new Date('2024-01-01T06:00:00'), max: new Date('2024-01-01T22:00:00') })
        }),
        async (route: Route, baseContext: { currentTime: Date }) => {
          // Get tips for first-time user
          const firstTimeProfile: UserProfile = { isFirstTime: true };
          const firstTimeTips = contextService.getLocalTips(route, firstTimeProfile);
          
          // Get tips for regular user
          const regularProfile: UserProfile = { isFirstTime: false };
          const regularTips = contextService.getLocalTips(route, regularProfile);
          
          // Get advice for first-time user
          const firstTimeContext: TravelContext = { ...baseContext, isFirstTime: true };
          const firstTimeAdvice = contextService.getEtiquetteAdvice(firstTimeContext);
          
          // Get advice for regular user
          const regularContext: TravelContext = { ...baseContext, isFirstTime: false };
          const regularAdvice = contextService.getEtiquetteAdvice(regularContext);
          
          // Property: First-time users should get more or equal tips/advice
          expect(firstTimeTips.length).toBeGreaterThanOrEqual(regularTips.length);
          expect(firstTimeAdvice.length).toBeGreaterThanOrEqual(regularAdvice.length);
          
          // Property: First-time users should get cultural/explanatory tips
          const culturalTips = firstTimeTips.filter(tip => 
            tip.category === 'cultural' || 
            tip.message.toLowerCase().includes('first') ||
            tip.message.toLowerCase().includes('helpful') ||
            tip.message.toLowerCase().includes('ask')
          );
          expect(culturalTips.length).toBeGreaterThan(0);
          
          // Property: First-time users should get critical etiquette advice
          const criticalAdvice = firstTimeAdvice.filter(advice => advice.importance === 'critical');
          expect(criticalAdvice.length).toBeGreaterThan(0);
        }
      ), { numRuns: 50 });
    });
  });
});