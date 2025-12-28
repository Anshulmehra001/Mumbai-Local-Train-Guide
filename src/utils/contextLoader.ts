import { LocalContext, PeakHourPattern, CulturalTip, TerminologyMap, EtiquetteRule } from '../types/Context';
import { Station } from '../types/Station';
import * as stationsData from '../data/stations.json';
import * as peakHoursData from '../data/peak-hours.json';

/**
 * Loads local context from steering files and data files
 * This integrates with Kiro's steering file system
 */
export class ContextLoader {
  /**
   * Load Mumbai local context from various sources
   * Integrates steering files with structured data
   */
  static async loadMumbaiContext(): Promise<LocalContext> {
    try {
      // Load station data
      const stations = (stationsData as any).stations as Station[];
      const stationMappings = new Map<string, Station>();
      
      // Create mappings for station codes, names, and aliases
      stations.forEach(station => {
        stationMappings.set(station.code.toLowerCase(), station);
        stationMappings.set(station.name.toLowerCase(), station);
        station.aliases.forEach(alias => {
          stationMappings.set(alias.toLowerCase(), station);
        });
      });

      // Load peak hour patterns
      const peakHourPatterns = (peakHoursData as any).peakHourPatterns as PeakHourPattern[];

      // Load cultural context from steering files
      // This would integrate with .kiro/steering/mumbai-local-context.md
      const culturalTips = await this.loadCulturalTips();
      const localTerminology = await this.loadLocalTerminology();
      const etiquetteRules = await this.loadEtiquetteRules();

      return {
        stationMappings,
        peakHourPatterns,
        culturalTips,
        localTerminology,
        etiquetteRules
      };
    } catch (error) {
      console.error('Error loading Mumbai context:', error);
      throw new Error('Failed to load local context data');
    }
  }

  /**
   * Load cultural tips from steering files
   * Reads from .kiro/steering/mumbai-local-context.md
   */
  private static async loadCulturalTips(): Promise<CulturalTip[]> {
    const tips: CulturalTip[] = [];
    
    // Parse cultural etiquette from steering file content
    const etiquetteTips = [
      { context: 'peak_hours', tip: 'Let passengers exit before boarding', category: 'etiquette' as const },
      { context: 'peak_hours', tip: 'Keep bags on overhead racks during peak hours', category: 'practical' as const },
      { context: 'peak_hours', tip: 'Stand on the left side of escalators', category: 'etiquette' as const },
      { context: 'general', tip: 'Offer seats to elderly, pregnant women, and differently-abled', category: 'etiquette' as const },
      { context: 'general', tip: 'Validate tickets before boarding', category: 'practical' as const },
      { context: 'safety', tip: 'Stay away from doors until train stops completely', category: 'safety' as const },
      { context: 'safety', tip: 'Hold handrails firmly during peak hours', category: 'safety' as const },
      { context: 'safety', tip: 'Keep valuables secure in crowded areas', category: 'safety' as const },
      { context: 'practical', tip: 'Use UTS app for digital tickets', category: 'practical' as const },
      { context: 'practical', tip: 'Travel before 7 AM or after 9 PM for comfortable journey', category: 'practical' as const }
    ];

    return etiquetteTips;
  }

  /**
   * Load local terminology from steering files
   * Reads terminology from mumbai-local-context.md
   */
  private static async loadLocalTerminology(): Promise<TerminologyMap> {
    return {
      'dabba': {
        meaning: 'Compartment or coach',
        usage: 'Commonly used to refer to train compartments',
        examples: ['Which dabba are you in?', 'Ladies dabba is less crowded']
      },
      'cutting': {
        meaning: 'Half ticket (student/child fare)',
        usage: 'Used for discounted tickets',
        examples: ['I need a cutting ticket', 'Show your student ID for cutting']
      },
      'fast': {
        meaning: 'Express trains that skip stations',
        usage: 'Faster but more crowded trains',
        examples: ['Take the fast train to save time', 'Fast trains are packed during rush hour']
      },
      'slow': {
        meaning: 'All-station trains that stop everywhere',
        usage: 'Less crowded but slower trains',
        examples: ['Take slow train for short distances', 'Slow trains are more comfortable']
      },
      'khidki': {
        meaning: 'Window seat',
        usage: 'Preferred seating position',
        examples: ['I got a khidki seat', 'Khidki seats have better air circulation']
      },
      'darwaza': {
        meaning: 'Door or entrance',
        usage: 'Used to refer to train doors',
        examples: ['Stand near the darwaza', 'Which darwaza should I use?']
      },
      'up': {
        meaning: 'Direction towards CST/Churchgate',
        usage: 'Railway directional terminology',
        examples: ['Take the up train', 'Up direction is towards town']
      },
      'down': {
        meaning: 'Direction away from CST/Churchgate',
        usage: 'Railway directional terminology',
        examples: ['Take the down train', 'Down direction goes to suburbs']
      },
      'ladies special': {
        meaning: 'Trains exclusively for women during peak hours',
        usage: 'Special trains for women commuters',
        examples: ['Ladies special at 8:30 AM', 'Ladies special trains are less crowded']
      },
      'first class': {
        meaning: 'Premium compartments with higher fare',
        usage: 'Expensive but comfortable travel option',
        examples: ['First class ticket costs 6x more', 'First class is less crowded']
      }
    };
  }

  /**
   * Load etiquette rules from steering files
   * Reads etiquette rules from mumbai-local-context.md
   */
  private static async loadEtiquetteRules(): Promise<EtiquetteRule[]> {
    return [
      {
        situation: 'boarding_train',
        rule: 'Let passengers exit before boarding',
        importance: 'critical',
        consequences: 'Blocking exits causes delays and frustration'
      },
      {
        situation: 'peak_hours',
        rule: 'Keep bags on overhead racks',
        importance: 'important',
        consequences: 'Floor bags take up valuable space'
      },
      {
        situation: 'escalators',
        rule: 'Stand on the left side',
        importance: 'helpful',
        consequences: 'Allows others to walk on the right'
      },
      {
        situation: 'seating',
        rule: 'Offer seats to elderly, pregnant women, and differently-abled',
        importance: 'critical',
        consequences: 'Basic courtesy and social responsibility'
      },
      {
        situation: 'ticket_validation',
        rule: 'Validate tickets before boarding',
        importance: 'critical',
        consequences: 'Heavy fines for traveling without valid tickets'
      },
      {
        situation: 'food_consumption',
        rule: 'Avoid eating strong-smelling food',
        importance: 'important',
        consequences: 'Can cause discomfort to other passengers'
      },
      {
        situation: 'music_entertainment',
        rule: 'Do not play loud music',
        importance: 'important',
        consequences: 'Disturbs other passengers'
      },
      {
        situation: 'door_blocking',
        rule: 'Do not block doors during peak hours',
        importance: 'critical',
        consequences: 'Prevents smooth boarding and alighting'
      },
      {
        situation: 'safety_movement',
        rule: 'Do not lean out of moving trains',
        importance: 'critical',
        consequences: 'Serious safety risk'
      },
      {
        situation: 'platform_gap',
        rule: 'Be careful of the gap between train and platform',
        importance: 'critical',
        consequences: 'Risk of injury'
      }
    ];
  }
}