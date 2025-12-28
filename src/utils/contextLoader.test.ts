import { ContextLoader } from './contextLoader';
import { LocalContext } from '../types/Context';

describe('ContextLoader', () => {
  test('should load Mumbai context successfully', async () => {
    const context: LocalContext = await ContextLoader.loadMumbaiContext();
    
    expect(context).toBeDefined();
    expect(context.stationMappings).toBeInstanceOf(Map);
    expect(context.peakHourPatterns).toBeInstanceOf(Array);
    expect(context.culturalTips).toBeInstanceOf(Array);
    expect(context.localTerminology).toBeDefined();
    expect(context.etiquetteRules).toBeInstanceOf(Array);
  });

  test('should have station mappings for common codes', async () => {
    const context: LocalContext = await ContextLoader.loadMumbaiContext();
    
    // Test that common station codes are mapped
    expect(context.stationMappings.has('csmt')).toBe(true);
    expect(context.stationMappings.has('cst')).toBe(true);
    expect(context.stationMappings.has('bdr')).toBe(true);
    expect(context.stationMappings.has('anr')).toBe(true);
  });

  test('should have peak hour patterns defined', async () => {
    const context: LocalContext = await ContextLoader.loadMumbaiContext();
    
    expect(context.peakHourPatterns.length).toBeGreaterThan(0);
    
    // Check that morning and evening patterns exist
    const morningPattern = context.peakHourPatterns.find(p => p.startTime === '07:00');
    const eveningPattern = context.peakHourPatterns.find(p => p.startTime === '17:00');
    
    expect(morningPattern).toBeDefined();
    expect(eveningPattern).toBeDefined();
  });
});