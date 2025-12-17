# Design Document

## Overview

The saloMind frontend application is a React-based mental health tracking system that provides users with a structured approach to recording daily stress indicators and visualizing their stress patterns over time. The application follows a conditional routing pattern based on daily availability, guiding users through either a multi-step data collection process or a dashboard for viewing historical trends.

The system emphasizes accessibility, mental health-focused design principles, and reliable state management to create a supportive user experience for individuals tracking their mental wellness.

## Architecture

### High-Level Architecture

The application follows a component-based React architecture with the following layers:

1. **Presentation Layer**: React functional components with hooks for UI rendering
2. **State Management Layer**: React Context for global state, local useState for component state
3. **Service Layer**: API service modules for backend communication
4. **Routing Layer**: React Router for navigation and conditional routing logic

### Technology Stack

- **Frontend Framework**: React 19.2.0 with functional components
- **State Management**: React Context API + useState/useEffect hooks
- **Routing**: React Router DOM 7.10.1
- **HTTP Client**: Fetch API (native browser API)
- **Charts**: Recharts (to be added as dependency)
- **Styling**: Tailwind CSS 3.4.8
- **Testing**: Jest 29.7.0 + React Testing Library + fast-check 4.4.0 for property-based testing
- **Build Tool**: Vite with Rolldown

### Application Flow

```
Application Load → Availability Check → Conditional Routing
                                    ↓
                    can_create_today = true → Stress Record Creation Flow → Dashboard
                                    ↓
                    can_create_today = false → Dashboard
```

## Components and Interfaces

### Core Components

#### 1. App Component
- **Purpose**: Root component managing global state and routing logic
- **Responsibilities**: 
  - Initialize user context
  - Handle availability check on mount
  - Manage conditional routing
  - Provide error boundaries

#### 2. AvailabilityChecker Component
- **Purpose**: Handles the initial availability API call and routing decision
- **Props**: None (uses context)
- **State**: loading, error, availability data
- **Methods**: checkAvailability(), handleRouting()

#### 3. StressRecordForm Component
- **Purpose**: Multi-step form container for stress record creation
- **Props**: None (uses context)
- **State**: currentStep, formData, isSubmitting, errors
- **Methods**: nextStep(), submitRecord(), validateStep()

#### 4. FormStep Component
- **Purpose**: Individual step renderer with input field and navigation
- **Props**: stepConfig, value, onChange, onNext, isLast, isLoading
- **State**: localValue, validation errors
- **Methods**: handleChange(), handleSubmit(), validate()

#### 5. Dashboard Component
- **Purpose**: Main dashboard displaying weekly stress data and charts
- **Props**: None (uses context)
- **State**: weeklyData, loading, error, chartConfig
- **Methods**: fetchWeeklyData(), processChartData()

#### 6. StressChart Component
- **Purpose**: Recharts-based visualization of stress data
- **Props**: data, width, height
- **State**: None (pure component)
- **Methods**: formatData(), getStressLevel()

#### 7. ProgressIndicator Component
- **Purpose**: Visual progress display for multi-step form
- **Props**: currentStep, totalSteps, stepLabels
- **State**: None (pure component)

### Service Interfaces

#### API Service
```javascript
class ApiService {
  static baseURL = 'http://localhost:3000/api/v1';
  
  // Check if user can create stress record today
  static async checkAvailability(userId): Promise<{can_create_today: boolean}>
  
  // Submit new stress record
  static async createStressRecord(payload): Promise<{id: string, created_at: string}>
  
  // Get weekly stress data
  static async getWeeklyData(userId): Promise<Array<StressRecord>>
}
```

#### Storage Service
```javascript
class StorageService {
  // Manage user ID persistence
  static getUserId(): string
  static setUserId(id: string): void
  
  // Temporary form data storage
  static saveFormData(data: object): void
  static getFormData(): object
  static clearFormData(): void
}
```

### Context Interfaces

#### UserContext
```javascript
const UserContext = {
  userId: string,
  setUserId: (id: string) => void,
  isLoading: boolean,
  error: string | null
}
```

#### FormContext
```javascript
const FormContext = {
  formData: StressRecordData,
  updateFormData: (step: string, value: any) => void,
  resetForm: () => void,
  currentStep: number,
  setCurrentStep: (step: number) => void
}
```

## Data Models

### StressRecord Model
```javascript
interface StressRecord {
  user_id: string;           // UUID identifier
  mood: number;              // 1-5 scale
  stress_feeling: number;    // 1-5 scale  
  heart_rate: number;        // BPM integer
  physical_fatigue: number;  // 1-5 scale
  sleep_hours: number;       // Decimal hours
  sleep_quality: number;     // 1-5 scale
  caffeine_intake: number;   // Integer count
  screen_time: number;       // Decimal hours
  created_at?: string;       // ISO timestamp (response only)
  id?: string;              // Record ID (response only)
}
```

### FormStep Configuration
```javascript
interface FormStepConfig {
  id: string;
  label: string;
  inputType: 'number' | 'range';
  min?: number;
  max?: number;
  step?: number;
  placeholder: string;
  validation: (value: any) => boolean;
  errorMessage: string;
}
```

### Chart Data Model
```javascript
interface ChartDataPoint {
  date: string;              // YYYY-MM-DD format
  stress_score: number;      // 1-10 normalized score
  stress_level: 'Low' | 'Medium' | 'High';
  raw_data: StressRecord;    // Original record for tooltips
}
```

### API Response Models
```javascript
interface AvailabilityResponse {
  can_create_today: boolean;
  last_record_date?: string;
}

interface WeeklyDataResponse {
  records: StressRecord[];
  week_start: string;
  week_end: string;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, I'll consolidate related properties to eliminate redundancy:

**Property Reflection:**
- Properties 1.2 and 1.3 can be combined into a single routing property
- Properties 3.1 and 3.5 can be combined into a comprehensive submission property  
- Properties 5.1 and 5.2 can be combined into a general API state management property
- Properties 6.1, 6.2, 6.3, 6.4, and 6.5 can be combined into a comprehensive accessibility property

**Property 1: Availability check triggers correct routing**
*For any* availability API response, the system should route to Creation_Flow when can_create_today is true and to Dashboard when can_create_today is false
**Validates: Requirements 1.2, 1.3**

**Property 2: API calls trigger loading states**
*For any* API call initiation, the system should display loading indicators during the request and appropriate error messages on failure
**Validates: Requirements 1.4, 1.5, 5.1, 5.2**

**Property 3: Form progression maintains sequence**
*For any* form step completion, the system should store the value locally, advance to the next step, and prevent backward navigation or step skipping
**Validates: Requirements 2.2, 2.3**

**Property 4: Form structure consistency**
*For any* Creation_Flow instance, the system should present exactly eight sequential steps with one input field per step and show "Finish" button only on the final step
**Validates: Requirements 2.1, 2.4**

**Property 5: Progress indication accuracy**
*For any* step change in the Creation_Flow, the progress indicator should accurately reflect the current step position
**Validates: Requirements 2.5**

**Property 6: Complete form submission**
*For any* completed form, clicking "Finish" should send a POST request containing user_id and all eight collected data points, then redirect to Dashboard on success
**Validates: Requirements 3.1, 3.2, 3.5**

**Property 7: Submission state management**
*For any* form submission attempt, the system should disable the Finish button and show loading state during submission, and display error messages with retry capability on failure
**Validates: Requirements 3.3, 3.4**

**Property 8: Dashboard data fetching**
*For any* Dashboard load, the system should fetch weekly stress data using the user identifier and handle API failures gracefully while maintaining layout
**Validates: Requirements 4.1, 4.5**

**Property 9: Chart data structure**
*For any* weekly stress data, the chart should use dates on x-axis, normalized stress scores on y-axis, and visually distinguish Low, Medium, and High stress levels
**Validates: Requirements 4.2, 4.3**

**Property 10: Stress level summary display**
*For any* available weekly data, the system should display a current stress level summary above the chart
**Validates: Requirements 4.4**

**Property 11: State persistence across navigation**
*For any* navigation event, the system should preserve user identifier and maintain form data in local state throughout the session
**Validates: Requirements 5.3, 5.4**

**Property 12: Navigation control management**
*For any* incomplete form state, the system should disable navigation controls and maintain current context
**Validates: Requirements 5.5**

**Property 13: Comprehensive accessibility compliance**
*For any* rendered interface element, the system should provide semantic HTML with proper labels, keyboard navigation support, ARIA attributes, error announcements, and accessible progress information
**Validates: Requirements 6.1, 6.2, 6.3, 6.4, 6.5**

**Property 14: Content quality standards**
*For any* displayed content, the system should avoid placeholder text and provide meaningful, supportive messaging
**Validates: Requirements 7.2**

## Error Handling

### API Error Handling Strategy

1. **Network Errors**: Display user-friendly messages with retry options
2. **HTTP Status Errors**: Map status codes to appropriate user messages
3. **Timeout Handling**: Implement reasonable timeouts with fallback messaging
4. **Validation Errors**: Show field-specific validation messages

### Error Recovery Patterns

- **Availability Check Failures**: Allow manual retry with fallback to offline mode
- **Form Submission Failures**: Preserve form data and enable retry without data loss
- **Dashboard Data Failures**: Show cached data if available, otherwise graceful degradation
- **Chart Rendering Failures**: Display alternative text-based summary

### Error Message Guidelines

- Use supportive, non-technical language appropriate for mental health context
- Provide actionable next steps where possible
- Avoid alarming or stressful terminology
- Include contact information for persistent issues

## Testing Strategy

### Dual Testing Approach

The application will use both unit testing and property-based testing to ensure comprehensive coverage:

**Unit Testing**:
- Specific examples demonstrating correct behavior
- Integration points between components  
- Edge cases and error conditions
- Component rendering and user interactions

**Property-Based Testing**:
- Universal properties that should hold across all inputs
- Form validation across random input combinations
- API integration behavior with various response scenarios
- State management consistency across different user flows

### Property-Based Testing Requirements

- **Library**: fast-check 4.4.0 (already included in dependencies)
- **Test Configuration**: Minimum 100 iterations per property test
- **Tagging**: Each property-based test must include a comment with format: `**Feature: salomind-frontend, Property {number}: {property_text}**`
- **Implementation**: Each correctness property must be implemented by a single property-based test

### Testing Framework Configuration

- **Unit Tests**: Jest + React Testing Library for component testing
- **Property Tests**: fast-check for property-based testing
- **Coverage**: Aim for 90%+ coverage on critical paths
- **CI Integration**: All tests must pass before deployment

### Test Data Management

- **Mock API Responses**: Consistent mock data for predictable testing
- **Random Data Generation**: fast-check generators for property testing
- **Test Isolation**: Each test should be independent and repeatable
- **Cleanup**: Proper cleanup of state and side effects between tests

## Implementation Notes

### Performance Considerations

- **Lazy Loading**: Load chart library only when needed on Dashboard
- **Memoization**: Use React.memo for expensive chart calculations
- **Debouncing**: Debounce form input validation to reduce re-renders
- **Caching**: Cache API responses where appropriate

### Security Considerations

- **Input Validation**: Client-side validation for all form inputs
- **XSS Prevention**: Sanitize any dynamic content rendering
- **HTTPS**: Ensure all API calls use secure connections
- **Data Privacy**: Handle sensitive mental health data appropriately

### Browser Compatibility

- **Modern Browsers**: Target ES2020+ with Vite build optimization
- **Accessibility**: WCAG 2.1 AA compliance
- **Responsive Design**: Mobile-first approach with Tailwind CSS
- **Progressive Enhancement**: Graceful degradation for older browsers

### Development Workflow

- **Component Development**: Build components in isolation first
- **Integration Testing**: Test component interactions early
- **API Integration**: Mock-first development with real API integration later
- **Accessibility Testing**: Include accessibility checks in development process