# Mumbai Local Guide Development Guidelines

## Project Structure Standards

### Technology Stack
- **Frontend**: React with TypeScript for type safety
- **Backend**: Node.js with Express for API endpoints
- **Data Storage**: JSON files for station data and routes
- **Testing**: Jest for unit tests, React Testing Library for component tests
- **Build Tool**: Vite for fast development and building

### Code Organization
```
src/
├── components/          # React components
├── services/           # Business logic and API calls
├── data/              # Static data files (stations, routes)
├── types/             # TypeScript type definitions
├── utils/             # Utility functions
├── hooks/             # Custom React hooks
└── tests/             # Test files
```

## Local Context Integration

### Context File Structure
- Use JSON for structured data (stations, routes, timings)
- Use Markdown for descriptive content (etiquette, tips)
- Implement context loading service that reads from multiple sources
- Cache context data for performance

### Mumbai-Specific Features
- Station name normalization (handle multiple names/codes for same station)
- Peak hour detection based on current time
- Route optimization considering train types and crowd levels
- Cultural context injection in responses

## User Experience Guidelines

### Response Formatting
- Always include estimated travel time
- Show both fast and slow train options when available
- Include crowd level indicators (🟢 Light, 🟡 Moderate, 🔴 Heavy)
- Provide local tips contextually

### Error Handling
- Suggest similar station names for typos
- Provide helpful error messages in simple language
- Include fallback options when primary routes unavailable
- Guide users to correct input format

## Performance Requirements

### Response Time
- Route calculations: < 500ms
- Context loading: < 200ms
- Station search: < 100ms

### Data Management
- Lazy load non-critical context data
- Implement efficient search algorithms for stations
- Cache frequently accessed routes
- Minimize bundle size for web deployment

## Testing Strategy

### Unit Tests
- Test route calculation algorithms
- Validate station name normalization
- Test peak hour detection logic
- Verify context data parsing

### Integration Tests
- Test complete user journeys
- Validate API endpoints
- Test error scenarios
- Verify context integration

### Property-Based Tests
- Route calculation consistency
- Station name mapping accuracy
- Time-based logic correctness

## Deployment Considerations

### GitHub Repository Requirements
- Include complete .kiro directory structure
- Provide clear README with setup instructions
- Include sample data and context files
- Document API endpoints and usage

### Demo Requirements
- Working web interface for screenshots/video
- Sample queries that showcase local knowledge
- Clear demonstration of context file usage
- Evidence of Mumbai-specific features working