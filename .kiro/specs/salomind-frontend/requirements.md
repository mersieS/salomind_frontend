# Requirements Document

## Introduction

saloMind is a mental health frontend application that enables users to track their daily stress levels through a structured data collection process and visualize their stress patterns over time. The system provides a guided multi-step form for stress record creation and a dashboard for viewing weekly stress trends through interactive charts.

## Glossary

- **saloMind_System**: The frontend React application for mental health tracking
- **Stress_Record**: A complete set of user-submitted data including mood, stress feeling, heart rate, physical fatigue, sleep metrics, caffeine intake, and screen time
- **Creation_Flow**: The multi-step mandatory form process for collecting stress record data
- **Dashboard**: The main interface displaying weekly stress data visualization and current stress level summary
- **Availability_Check**: API call to determine if user can create a new stress record today
- **Weekly_Data**: Seven days of stress records retrieved from the backend API
- **Normalized_Stress_Score**: A calculated value between 1-10 representing overall stress level
- **User_Session**: The period from application load until page refresh or navigation away

## Requirements

### Requirement 1

**User Story:** As a user, I want the application to automatically determine my available actions when I open it, so that I am directed to the appropriate interface based on my current status.

#### Acceptance Criteria

1. WHEN the application loads or refreshes, THE saloMind_System SHALL call the availability API endpoint with the user identifier
2. WHEN the availability API returns can_create_today as true, THE saloMind_System SHALL redirect the user to the Creation_Flow
3. WHEN the availability API returns can_create_today as false, THE saloMind_System SHALL redirect the user to the Dashboard
4. WHEN the availability API call fails, THE saloMind_System SHALL display an error message and prevent further navigation
5. WHILE the availability check is in progress, THE saloMind_System SHALL display a loading indicator

### Requirement 2

**User Story:** As a user, I want to complete a structured stress record entry process, so that I can systematically capture all relevant data points about my current state.

#### Acceptance Criteria

1. WHEN entering the Creation_Flow, THE saloMind_System SHALL present exactly eight sequential steps with one input field per step
2. WHEN a user completes a form step, THE saloMind_System SHALL store the value locally and advance to the next step
3. WHEN a user attempts to navigate backward or skip steps, THE saloMind_System SHALL prevent the action and maintain current step position
4. WHEN a user reaches the final step, THE saloMind_System SHALL display a "Finish" button instead of "Continue"
5. WHILE the Creation_Flow is active, THE saloMind_System SHALL display a progress indicator showing current step position

### Requirement 3

**User Story:** As a user, I want to submit my completed stress record data, so that it is permanently stored and I can proceed to view my historical data.

#### Acceptance Criteria

1. WHEN a user clicks "Finish" on the final step, THE saloMind_System SHALL send a POST request with all collected form data
2. WHEN the POST request succeeds, THE saloMind_System SHALL redirect the user to the Dashboard
3. WHEN the POST request fails, THE saloMind_System SHALL display an error message and allow retry
4. WHILE the submission is in progress, THE saloMind_System SHALL disable the Finish button and show loading state
5. WHEN constructing the POST payload, THE saloMind_System SHALL include user_id and all eight collected data points

### Requirement 4

**User Story:** As a user, I want to view my weekly stress patterns in a visual format, so that I can understand my stress trends over time.

#### Acceptance Criteria

1. WHEN the Dashboard loads, THE saloMind_System SHALL fetch weekly stress data using the user identifier
2. WHEN displaying the chart, THE saloMind_System SHALL use dates on the x-axis and normalized stress scores on the y-axis
3. WHEN rendering stress levels, THE saloMind_System SHALL visually distinguish between Low, Medium, and High stress categories
4. WHEN weekly data is available, THE saloMind_System SHALL display a current stress level summary above the chart
5. WHEN the weekly data API call fails, THE saloMind_System SHALL display an error message while maintaining the dashboard layout

### Requirement 5

**User Story:** As a user, I want the application to maintain consistent state and provide clear feedback, so that I have a reliable and understandable experience.

#### Acceptance Criteria

1. WHEN any API call is initiated, THE saloMind_System SHALL display appropriate loading indicators
2. WHEN API calls encounter errors, THE saloMind_System SHALL display user-friendly error messages
3. WHEN form data is being collected, THE saloMind_System SHALL maintain all entered values in local state
4. WHEN navigation occurs, THE saloMind_System SHALL preserve the user identifier across all components
5. WHILE forms are incomplete, THE saloMind_System SHALL disable navigation controls and maintain current context

### Requirement 6

**User Story:** As a user with accessibility needs, I want the application to follow accessibility standards, so that I can effectively use all features regardless of my abilities.

#### Acceptance Criteria

1. WHEN form inputs are rendered, THE saloMind_System SHALL provide semantic HTML elements with proper labels
2. WHEN interactive elements are displayed, THE saloMind_System SHALL ensure keyboard navigation support
3. WHEN visual information is presented, THE saloMind_System SHALL provide appropriate alternative text and ARIA attributes
4. WHEN error states occur, THE saloMind_System SHALL announce errors to screen readers
5. WHEN progress indicators are shown, THE saloMind_System SHALL provide accessible progress information

### Requirement 7

**User Story:** As a user seeking mental health support, I want the interface to feel calm and supportive, so that the application contributes positively to my mental wellbeing.

#### Acceptance Criteria

1. WHEN any interface element is displayed, THE saloMind_System SHALL use a minimal and calming visual design
2. WHEN presenting content, THE saloMind_System SHALL avoid placeholder text and provide meaningful, supportive messaging
3. WHEN showing progress through the Creation_Flow, THE saloMind_System SHALL provide clear and encouraging progress feedback
4. WHEN displaying stress data, THE saloMind_System SHALL present information in a non-alarming, informative manner
5. WHEN users interact with forms, THE saloMind_System SHALL provide gentle validation feedback without harsh error styling