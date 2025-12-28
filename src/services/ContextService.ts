import { Station, TrainType } from '../types/Station';
import { LocalTip, EtiquetteAdvice, UserProfile, Route } from '../types/Route';
import { LocalContext, TravelContext } from '../types/Context';
import { ContextLoader } from '../utils/contextLoader';

export interface ContextService {
  initialize(): Promise<void>;
  resolveStationName(input: string): Station | null;
  getLocalTips(route: Route, userProfile?: UserProfile): LocalTip[];
  getEtiquetteAdvice(context: TravelContext): EtiquetteAdvice[];
  loadSteeringContext(): Promise<LocalContext>;
  getTerminologyExplanations(text: string): { term: string; explanation: string }[];
}

export class MumbaiContextService implements ContextService {
  private localContext: LocalContext | null = null;

  constructor(testContext?: LocalContext) {
    if (testContext) {
      this.localContext = testContext;
    }
  }

  async initialize(): Promise<void> {
    if (this.localContext) {
      // Already initialized with test data
      return;
    }
    
    try {
      this.localContext = await this.loadSteeringContext();
    } catch (error) {
      console.error('Failed to initialize context:', error);
      // Continue with null context - app should still work with reduced functionality
      this.localContext = null;
    }
  }

  resolveStationName(input: string): Station | null {
    if (!this.localContext) {
      return null;
    }
    
    const normalizedInput = input.toLowerCase().trim();
    return this.localContext.stationMappings.get(normalizedInput) || null;
  }

  getLocalTips(route: Route, userProfile?: UserProfile): LocalTip[] {
    if (!this.localContext) {
      return [];
    }

    const tips: LocalTip[] = [];
    const currentTime = new Date();
    const currentHour = currentTime.getHours();
    
    // Peak hour tips
    const isPeakHour = this.isPeakHour(currentTime);
    if (isPeakHour) {
      tips.push({
        category: 'practical',
        message: 'Peak hour detected: Expect heavy crowds. Consider taking slow trains for short distances.',
        priority: 'high'
      });
      
      tips.push({
        category: 'safety',
        message: 'During peak hours, stay away from doors until train stops completely and hold handrails firmly.',
        priority: 'high'
      });
    }

    // Train type specific tips
    if (route.trainType === TrainType.FAST) {
      tips.push({
        category: 'practical',
        message: 'Fast trains skip stations but are more crowded. Ensure you know your stop.',
        priority: 'medium'
      });
    }

    // First-time user tips
    if (userProfile?.isFirstTime) {
      tips.push({
        category: 'cultural',
        message: 'Mumbai locals are helpful - don\'t hesitate to ask fellow passengers for directions.',
        priority: 'medium'
      });
      
      tips.push({
        category: 'etiquette',
        message: 'Let passengers exit before boarding. This is strictly followed in Mumbai.',
        priority: 'high'
      });
    }

    // Compartment-specific tips
    if (userProfile?.preferredCompartment === 'ladies') {
      tips.push({
        category: 'practical',
        message: 'Ladies compartments are in the first 4 coaches. Look for pink signage.',
        priority: 'medium'
      });
    }

    // Add cultural tips from context
    this.localContext.culturalTips.forEach(culturalTip => {
      if (this.shouldIncludeCulturalTip(culturalTip, route, currentTime, userProfile)) {
        tips.push({
          category: culturalTip.category as any,
          message: culturalTip.tip,
          priority: 'medium'
        });
      }
    });

    return tips;
  }

  getEtiquetteAdvice(context: TravelContext): EtiquetteAdvice[] {
    if (!this.localContext) {
      return [];
    }

    const advice: EtiquetteAdvice[] = [];
    const isPeakHour = this.isPeakHour(context.currentTime);

    // Convert etiquette rules to advice based on context
    this.localContext.etiquetteRules.forEach(rule => {
      if (this.shouldIncludeEtiquetteRule(rule, context, isPeakHour)) {
        advice.push({
          situation: rule.situation,
          advice: rule.rule,
          importance: rule.importance
        });
      }
    });

    // Add context-specific advice
    if (isPeakHour) {
      advice.push({
        situation: 'peak_hour_boarding',
        advice: 'Position yourself near the door you need to exit from, but don\'t block the entrance.',
        importance: 'important'
      });
    }

    if (context.isFirstTime) {
      advice.push({
        situation: 'first_time_travel',
        advice: 'Validate your ticket before boarding and keep it handy for inspection.',
        importance: 'critical'
      });
      
      advice.push({
        situation: 'navigation_help',
        advice: 'Ask the ticket collector or fellow passengers if you\'re unsure about your stop.',
        importance: 'helpful'
      });
    }

    return advice;
  }

  getTerminologyExplanations(text: string): { term: string; explanation: string }[] {
    if (!this.localContext) {
      return [];
    }

    const explanations: { term: string; explanation: string }[] = [];
    const lowerText = text.toLowerCase();

    Object.entries(this.localContext.localTerminology).forEach(([term, definition]) => {
      if (lowerText.includes(term.toLowerCase())) {
        explanations.push({
          term: term,
          explanation: `${definition.meaning} - ${definition.usage}`
        });
      }
    });

    return explanations;
  }

  async loadSteeringContext(): Promise<LocalContext> {
    return await ContextLoader.loadMumbaiContext();
  }

  private isPeakHour(time: Date): boolean {
    if (!this.localContext) {
      return false;
    }

    const currentHour = time.getHours();
    const currentMinute = time.getMinutes();
    const currentTimeInMinutes = currentHour * 60 + currentMinute;

    return this.localContext.peakHourPatterns.some(pattern => {
      const [startHour, startMinute] = pattern.startTime.split(':').map(Number);
      const [endHour, endMinute] = pattern.endTime.split(':').map(Number);
      const startTimeInMinutes = startHour * 60 + startMinute;
      const endTimeInMinutes = endHour * 60 + endMinute;

      return currentTimeInMinutes >= startTimeInMinutes && currentTimeInMinutes <= endTimeInMinutes;
    });
  }

  private shouldIncludeCulturalTip(tip: any, route: Route, currentTime: Date, userProfile?: UserProfile): boolean {
    // Include tips based on context
    if (tip.context === 'peak_hours' && this.isPeakHour(currentTime)) {
      return true;
    }
    
    if (tip.context === 'general') {
      return true;
    }
    
    if (tip.context === 'safety' && (this.isPeakHour(currentTime) || userProfile?.isFirstTime)) {
      return true;
    }

    return false;
  }

  private shouldIncludeEtiquetteRule(rule: any, context: TravelContext, isPeakHour: boolean): boolean {
    // Include rules based on situation relevance
    if (rule.situation === 'peak_hours' && isPeakHour) {
      return true;
    }
    
    if (rule.situation === 'boarding_train') {
      return true;
    }
    
    if (rule.situation === 'escalators' && context.isFirstTime) {
      return true;
    }

    return rule.importance === 'critical';
  }
}