import { Route, RouteResult, RouteOptions } from '../types/Route';
import { CrowdLevel, TrainType, Station } from '../types/Station';
import { PeakHourPattern } from '../types/Context';
import { MumbaiStationResolver } from './StationResolver';

export interface RouteService {
  calculateRoute(source: string, destination: string, options?: RouteOptions): Promise<RouteResult[]>;
  getAlternativeRoutes(source: string, destination: string): Promise<RouteResult[]>;
  estimateCrowdLevel(route: Route, currentTime: Date): CrowdLevel;
}

export class MumbaiRouteService implements RouteService {
  private stationResolver: MumbaiStationResolver;
  private contextService: any; // Will be properly typed when ContextService is imported
  private testPeakHourPatterns?: PeakHourPattern[];

  constructor(stationResolver: MumbaiStationResolver, contextServiceOrPeakHours?: any) {
    this.stationResolver = stationResolver;
    
    // Support both context service and test peak hour patterns
    if (Array.isArray(contextServiceOrPeakHours)) {
      this.testPeakHourPatterns = contextServiceOrPeakHours;
      this.contextService = null;
    } else {
      this.contextService = contextServiceOrPeakHours;
    }
  }

  private get peakHourPatterns(): PeakHourPattern[] {
    // Use test patterns if provided
    if (this.testPeakHourPatterns) {
      return this.testPeakHourPatterns;
    }
    
    // Get peak hour patterns from context service or use defaults
    if (this.contextService?.localContext?.peakHourPatterns) {
      return this.contextService.localContext.peakHourPatterns;
    }
    
    // Default peak hour patterns
    return [
      {
        startTime: '07:00',
        endTime: '11:00',
        direction: 'towards_cst',
        crowdMultiplier: 2.5,
        description: 'Morning rush towards CST'
      },
      {
        startTime: '17:00',
        endTime: '21:00',
        direction: 'away_from_cst',
        crowdMultiplier: 2.5,
        description: 'Evening rush away from CST'
      }
    ];
  }

  async calculateRoute(source: string, destination: string, options?: RouteOptions): Promise<RouteResult[]> {
    // Find source and destination stations
    const sourceStations = this.stationResolver.findStation(source);
    const destStations = this.stationResolver.findStation(destination);

    if (sourceStations.length === 0) {
      throw new Error(`Source station "${source}" not found. Did you mean: ${this.stationResolver.suggestSimilarStations(source).map(s => s.name).join(', ')}?`);
    }

    if (destStations.length === 0) {
      throw new Error(`Destination station "${destination}" not found. Did you mean: ${this.stationResolver.suggestSimilarStations(destination).map(s => s.name).join(', ')}?`);
    }

    const sourceStation = sourceStations[0];
    const destStation = destStations[0];

    if (sourceStation.id === destStation.id) {
      throw new Error('Source and destination cannot be the same station');
    }

    // Calculate routes
    const routes = this.calculatePossibleRoutes(sourceStation, destStation, options);
    
    // Create route results with additional information
    const routeResults: RouteResult[] = [];
    
    for (const route of routes) {
      const currentTime = options?.departureTime || new Date();
      const crowdLevel = this.estimateCrowdLevel(route, currentTime);
      const updatedRoute = { ...route, crowdLevel };
      
      const result: RouteResult = {
        route: updatedRoute,
        alternatives: [],
        localTips: this.generateLocalTips(updatedRoute, currentTime, options?.userProfile),
        etiquetteAdvice: this.generateEtiquetteAdvice(updatedRoute, currentTime),
        estimatedCost: this.calculateCost(updatedRoute),
        peakHourWarnings: this.generatePeakHourWarnings(updatedRoute, currentTime)
      };
      
      routeResults.push(result);
    }

    // Sort by estimated time, considering user preferences
    return this.sortRoutes(routeResults, options);
  }

  async getAlternativeRoutes(source: string, destination: string): Promise<RouteResult[]> {
    return this.calculateRoute(source, destination);
  }

  estimateCrowdLevel(route: Route, currentTime: Date): CrowdLevel {
    const hour = currentTime.getHours();
    const minute = currentTime.getMinutes();
    const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
    
    // Determine direction based on stations
    const direction = this.getRouteDirection(route);
    
    // Find applicable peak hour pattern
    const applicablePattern = this.peakHourPatterns.find(pattern => {
      return this.isTimeInRange(timeString, pattern.startTime, pattern.endTime) &&
             (pattern.direction === direction || pattern.direction === 'both');
    });

    if (applicablePattern) {
      const multiplier = applicablePattern.crowdMultiplier;
      
      if (multiplier >= 2.5) return CrowdLevel.EXTREMELY_CROWDED;
      if (multiplier >= 1.8) return CrowdLevel.HEAVY;
      if (multiplier >= 1.2) return CrowdLevel.MODERATE;
    }

    return CrowdLevel.LIGHT;
  }

  private calculatePossibleRoutes(source: Station, destination: Station, options?: RouteOptions): Route[] {
    const routes: Route[] = [];
    
    // Same line direct route
    if (source.line === destination.line) {
      routes.push(this.createDirectRoute(source, destination, options));
    } else {
      // Inter-line routes via major junctions
      const viaRoutes = this.createViaRoutes(source, destination, options);
      routes.push(...viaRoutes);
      
      // If no via routes found, create a simple inter-line route
      if (viaRoutes.length === 0) {
        routes.push(this.createSimpleInterLineRoute(source, destination, options));
      }
    }

    return routes;
  }

  private createDirectRoute(source: Station, destination: Station, options?: RouteOptions): Route {
    const distance = this.calculateDistance(source, destination);
    const baseTime = this.calculateBaseTime(distance, source.line);
    
    // Determine train type based on distance and preferences
    const trainType = this.selectTrainType(distance, options);
    const estimatedTime = this.adjustTimeForTrainType(baseTime, trainType);
    
    const intermediateStations = this.getIntermediateStations(source, destination);
    
    return {
      id: `${source.id}-${destination.id}-direct`,
      source,
      destination,
      trainType,
      estimatedTime,
      distance,
      intermediateStations,
      crowdLevel: CrowdLevel.LIGHT, // Will be updated later
      recommendations: this.generateRouteRecommendations(source, destination, trainType)
    };
  }

  private createViaRoutes(source: Station, destination: Station, options?: RouteOptions): Route[] {
    const routes: Route[] = [];
    
    // Find junction stations for line changes
    const junctions = this.findJunctionStations(source.line, destination.line);
    
    junctions.forEach(junction => {
      const totalDistance = this.calculateDistance(source, junction) + this.calculateDistance(junction, destination);
      const baseTime = this.calculateBaseTime(totalDistance, source.line) + 5; // Add 5 minutes for line change
      
      const trainType = this.selectTrainType(totalDistance, options);
      const estimatedTime = this.adjustTimeForTrainType(baseTime, trainType);
      
      const intermediateStations = [
        ...this.getIntermediateStations(source, junction),
        junction,
        ...this.getIntermediateStations(junction, destination)
      ];
      
      routes.push({
        id: `${source.id}-${destination.id}-via-${junction.id}`,
        source,
        destination,
        trainType,
        estimatedTime,
        distance: totalDistance,
        intermediateStations,
        crowdLevel: CrowdLevel.LIGHT, // Will be updated later
        recommendations: [
          ...this.generateRouteRecommendations(source, destination, trainType),
          `Change trains at ${junction.name}`
        ]
      });
    });

    return routes;
  }

  private createSimpleInterLineRoute(source: Station, destination: Station, options?: RouteOptions): Route {
    // Create a simple inter-line route when no junctions are found
    const totalDistance = this.calculateDistance(source, destination);
    const baseTime = this.calculateBaseTime(totalDistance, source.line) + 10; // Add 10 minutes for line change
    
    const trainType = this.selectTrainType(totalDistance, options);
    const estimatedTime = this.adjustTimeForTrainType(baseTime, trainType);
    
    return {
      id: `${source.id}-${destination.id}-interline`,
      source,
      destination,
      trainType,
      estimatedTime,
      distance: totalDistance,
      intermediateStations: [],
      crowdLevel: CrowdLevel.LIGHT, // Will be updated later
      recommendations: [
        ...this.generateRouteRecommendations(source, destination, trainType),
        'Inter-line travel - may require line change'
      ]
    };
  }

  private calculateDistance(source: Station, destination: Station): number {
    // Simple zone-based distance calculation
    const zoneDiff = Math.abs(source.zone - destination.zone);
    // Ensure minimum distance of 2km even for same zone
    return Math.max(2, zoneDiff * 8); // Approximate 8km per zone
  }

  private calculateBaseTime(distance: number, line: string): number {
    // Base time calculation: ~2.5 minutes per km for local trains
    // Ensure minimum time of 5 minutes
    return Math.max(5, Math.round(distance * 2.5));
  }

  private selectTrainType(distance: number, options?: RouteOptions): TrainType {
    if (options?.preferFast && distance > 15) {
      return TrainType.FAST;
    }
    return distance > 20 ? TrainType.FAST : TrainType.SLOW;
  }

  private adjustTimeForTrainType(baseTime: number, trainType: TrainType): number {
    switch (trainType) {
      case TrainType.FAST:
        return Math.round(baseTime * 0.7); // Fast trains are ~30% quicker
      case TrainType.SUPER_FAST:
        return Math.round(baseTime * 0.6);
      default:
        return baseTime;
    }
  }

  private getIntermediateStations(source: Station, destination: Station): Station[] {
    // Simplified: return empty array for now
    // In a real implementation, this would return stations between source and destination
    return [];
  }

  private findJunctionStations(sourceLine: string, destLine: string): Station[] {
    const junctions: Station[] = [];
    
    // Get all stations from both lines
    const sourceLineStations = this.stationResolver.getStationsByLine(sourceLine as any);
    const destLineStations = this.stationResolver.getStationsByLine(destLine as any);
    
    // Find stations that appear in both lines or are major junctions
    sourceLineStations.forEach(station => {
      if (station.name.toLowerCase().includes('dadar') || 
          station.name.toLowerCase().includes('kurla') ||
          station.name.toLowerCase().includes('andheri')) {
        junctions.push(station);
      }
    });

    // If no specific junctions found, return empty array
    // The caller will handle this by creating a simple inter-line route
    return junctions.slice(0, 2); // Limit to 2 junction options
  }

  private generateRouteRecommendations(source: Station, destination: Station, trainType: TrainType): string[] {
    const recommendations: string[] = [];
    
    if (trainType === TrainType.FAST) {
      recommendations.push('Fast train - fewer stops, quicker journey');
    } else {
      recommendations.push('Slow train - stops at all stations');
    }
    
    return recommendations;
  }

  private getRouteDirection(route: Route): 'towards_cst' | 'away_from_cst' {
    // Simplified logic: if destination zone is lower, it's towards CST
    return route.destination.zone < route.source.zone ? 'towards_cst' : 'away_from_cst';
  }

  private isTimeInRange(currentTime: string, startTime: string, endTime: string): boolean {
    const current = this.timeToMinutes(currentTime);
    const start = this.timeToMinutes(startTime);
    const end = this.timeToMinutes(endTime);
    
    if (start <= end) {
      return current >= start && current <= end;
    } else {
      // Handle overnight ranges
      return current >= start || current <= end;
    }
  }

  private timeToMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  private generateLocalTips(route: Route, currentTime: Date, userProfile?: any): any[] {
    const tips: any[] = [];
    
    const crowdLevel = this.estimateCrowdLevel(route, currentTime);
    
    if (crowdLevel === CrowdLevel.EXTREMELY_CROWDED || crowdLevel === CrowdLevel.HEAVY) {
      tips.push({
        category: 'practical',
        message: 'Expect heavy crowds. Consider traveling slightly earlier or later if possible.',
        priority: 'high'
      });
    }
    
    if (userProfile?.isFirstTime) {
      tips.push({
        category: 'etiquette',
        message: 'Let passengers exit before boarding. Stand on the left side of escalators.',
        priority: 'high'
      });
    }
    
    return tips;
  }

  private generateEtiquetteAdvice(route: Route, currentTime: Date): any[] {
    const advice: any[] = [];
    
    advice.push({
      situation: 'boarding',
      advice: 'Let passengers exit before boarding the train',
      importance: 'critical'
    });
    
    return advice;
  }

  private calculateCost(route: Route): number {
    // Simplified cost calculation based on zones
    const zoneDiff = Math.abs(route.source.zone - route.destination.zone);
    return Math.max(5, zoneDiff * 3); // Minimum ₹5, ₹3 per zone
  }

  private generatePeakHourWarnings(route: Route, currentTime: Date): string[] {
    const warnings: string[] = [];
    const crowdLevel = this.estimateCrowdLevel(route, currentTime);
    
    if (crowdLevel === CrowdLevel.EXTREMELY_CROWDED) {
      warnings.push('Peak hour travel - expect extremely crowded trains');
      warnings.push('Consider fast trains for quicker boarding');
    } else if (crowdLevel === CrowdLevel.HEAVY) {
      warnings.push('Heavy crowd expected during this time');
    }
    
    return warnings;
  }

  private sortRoutes(routeResults: RouteResult[], options?: RouteOptions): RouteResult[] {
    return routeResults.sort((a, b) => {
      if (options?.avoidCrowds) {
        // Prioritize less crowded routes
        const crowdPriority = this.getCrowdPriority(a.route.crowdLevel) - this.getCrowdPriority(b.route.crowdLevel);
        if (crowdPriority !== 0) return crowdPriority;
      }
      
      // Default: sort by estimated time
      return a.route.estimatedTime - b.route.estimatedTime;
    });
  }

  private getCrowdPriority(crowdLevel: CrowdLevel): number {
    switch (crowdLevel) {
      case CrowdLevel.LIGHT: return 1;
      case CrowdLevel.MODERATE: return 2;
      case CrowdLevel.HEAVY: return 3;
      case CrowdLevel.EXTREMELY_CROWDED: return 4;
      default: return 2;
    }
  }
}