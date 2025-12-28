# Mumbai Local Train Guide

A specialized tool that provides intelligent navigation, recommendations, and local insights for Mumbai's suburban railway network. The system leverages deep local knowledge including station codes, train types, peak hour patterns, and Mumbai-specific terminology to assist both newcomers and regular commuters.

## 🚀 Live Demo

Experience the Mumbai Local Train Guide with our interactive demo interface that showcases:
- **Intelligent Route Planning** with real-time crowd estimates
- **Local Context Integration** with Mumbai-specific terminology
- **Cultural Guidance** with etiquette tips and safety recommendations
- **Peak Hour Intelligence** with timing and crowd level predictions

## ✨ Key Features

### 🎯 Intelligent Station Resolution
- Understands multiple station names, codes, and local aliases
- **CST/CSMT/VT** → Chhatrapati Shivaji Maharaj Terminus
- **ANR/ADH** → Andheri
- **BDR** → Bandra
- Fuzzy matching for typos and partial names

### ⏰ Peak Hour Intelligence
- **Morning Rush:** 7:00 AM - 11:00 AM (towards CST/Churchgate)
- **Evening Rush:** 5:00 PM - 9:00 PM (away from CST/Churchgate)
- Crowd level indicators: 🟢 Light, 🟡 Moderate, 🔴 Heavy, 🔴🔴 Extremely Crowded
- Smart recommendations for Fast vs Slow trains based on time and distance

### 🏛️ Mumbai Cultural Context
- **Local Terminology:** Dabba (compartment), Cutting (half ticket), Khidki (window seat)
- **Directional Terms:** Up (towards CST), Down (away from CST)
- **Train Types:** Fast (express), Slow (all-station), Ladies Special
- **Cultural Etiquette:** Platform behavior, boarding protocols, safety tips

### 🗺️ Comprehensive Network Coverage
- **Western Line:** Churchgate to Borivali and beyond
- **Central Line:** CSMT to Kalyan and beyond
- **Harbor Line:** CSMT to Panvel via Navi Mumbai
- Major junctions: Dadar, Kurla, Andheri, Bandra

## 🛠️ Technology Stack

- **Frontend:** React 18 with TypeScript for type safety and modern UI
- **Build Tool:** Vite for fast development and optimized builds
- **Testing:** Jest + fast-check for comprehensive property-based testing
- **Data Management:** JSON for structured data, integrated with Kiro steering files
- **Styling:** Modern CSS with responsive design

## 📁 Project Structure

```
src/
├── components/          # React UI components
│   ├── RouteSearch.tsx     # Main search interface
│   ├── RouteResults.tsx    # Route display with alternatives
│   ├── LocalTips.tsx       # Cultural tips and etiquette
│   ├── StationInput.tsx    # Smart station input with suggestions
│   └── ErrorMessage.tsx    # Error handling component
├── services/           # Business logic and data processing
│   ├── RouteService.ts     # Route calculation and optimization
│   ├── ContextService.ts   # Local knowledge and cultural context
│   └── StationResolver.ts  # Station name resolution and fuzzy matching
├── data/              # Mumbai railway data
│   ├── stations.json       # Comprehensive station database
│   └── peak-hours.json     # Peak hour patterns and crowd data
├── types/             # TypeScript type definitions
│   ├── Station.ts          # Station and railway line types
│   ├── Route.ts           # Route and journey types
│   └── Context.ts         # Local context and cultural data types
├── utils/             # Utility functions
│   └── contextLoader.ts   # Context loading from steering files
├── demo/              # Interactive demo interface
│   ├── DemoInterface.tsx   # Comprehensive demo showcase
│   └── Demo.css           # Demo-specific styling
└── __tests__/         # Comprehensive test suite
    ├── unit/              # Unit tests for components and services
    ├── integration/       # Integration tests
    └── properties/        # Property-based tests for correctness
```

## 🧪 Testing Strategy

The project employs a comprehensive dual testing approach:

### Unit Testing
- Component behavior testing with React Testing Library
- Service logic validation with specific examples
- Error handling and edge case coverage
- Integration between services and components

### Property-Based Testing
- **Route Calculation Completeness:** All valid station pairs return routes
- **Station Name Resolution:** Consistent mapping across names, codes, and aliases
- **Peak Hour Intelligence:** Crowd levels and timing accuracy
- **Input Sanitization:** Safe handling of all user inputs
- **Cultural Context:** Consistent terminology explanations

```bash
# Run all tests
npm test

# Run specific test suites
npm test StationResolver
npm test RouteService
npm test ContextService

# Run with coverage
npm test -- --coverage
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Anshulmehra001/Mumbai-Local-Train-Guide.git
   cd Mumbai-Local-Train-Guide
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:5173` to see the application

### Building for Production

```bash
# Build optimized production bundle
npm run build

# Preview production build locally
npm run preview
```

## 🎯 Usage Examples

### Basic Route Search
```typescript
// Search using station names
"Churchgate" → "Andheri"

// Search using station codes
"CSMT" → "BDR"

// Search using local aliases
"CST" → "Bandra"
"VT" → "ANR"
```

### Advanced Features
- **First-time User Mode:** Enable for additional explanatory context
- **Compartment Preferences:** Choose General, Ladies, or First Class
- **Peak Hour Warnings:** Automatic crowd level alerts
- **Alternative Routes:** Multiple route options with timing comparisons

## 🏗️ Kiro Integration

This project showcases advanced integration with Kiro's development environment:

### Steering Files Integration
- **Mumbai Context:** `.kiro/steering/mumbai-local-context.md`
- **Development Guidelines:** `.kiro/steering/development-guidelines.md`
- Dynamic context loading for cultural tips and local knowledge

### Spec-Driven Development
- **Requirements:** `.kiro/specs/mumbai-local-guide/requirements.md`
- **Design:** `.kiro/specs/mumbai-local-guide/design.md`
- **Tasks:** `.kiro/specs/mumbai-local-guide/tasks.md`
- Complete traceability from requirements to implementation

### Property-Based Testing
- Correctness properties derived from formal requirements
- Automated validation of system behavior across input domains
- Integration with fast-check for comprehensive test coverage

## 🌟 Local Knowledge Showcase

### Station Code Mastery
The system understands Mumbai's complex station naming:
- **Historical Names:** Victoria Terminus (VT) → CSMT
- **Local Abbreviations:** ANR (Andheri), BDR (Bandra)
- **Multiple Aliases:** Dadar (Central vs Western platforms)

### Cultural Intelligence
- **Etiquette Guidance:** Platform behavior, boarding protocols
- **Safety Tips:** Peak hour navigation, crowd management
- **Local Terminology:** Dabba, Cutting, Fast/Slow, Up/Down
- **Practical Advice:** Ticket booking, timing recommendations

### Peak Hour Expertise
- **Direction-Aware Crowding:** Different patterns for inbound/outbound
- **Train Type Recommendations:** Fast vs Slow based on distance and time
- **Real-time Adjustments:** Travel time estimates include boarding delays

## 🤝 Contributing

We welcome contributions! Please see our development guidelines in `.kiro/steering/development-guidelines.md` for:
- Code organization standards
- Testing requirements
- Mumbai-specific feature guidelines
- Performance considerations

## 📄 License

MIT License - see LICENSE file for details

## 🙏 Acknowledgments

- Mumbai Railway authorities for operational insights
- Local commuters for cultural context and terminology
- Kiro development environment for advanced tooling
- React and TypeScript communities for excellent tooling

---

**Built with ❤️ for Mumbai's railway network • Powered by local expertise and modern web technology**