# Frontend Test Suite

This directory contains comprehensive unit tests for the FitNote frontend application.

## Test Structure

```
test/
├── setup.js                    # Test configuration and mocks
├── __mocks__/                  # Mock implementations
│   └── api.js                  # Mock API client
├── services/                    # Service layer tests
│   ├── authService.test.js
│   └── clientDataService.test.js
├── components/                 # Component tests
│   ├── Toast.test.jsx
│   └── ProtectedRoute.test.jsx
├── context/                     # Context tests
│   └── AuthContext.test.jsx
├── pages/                       # Page component tests
│   └── ClientLogin.test.jsx
└── utils/                       # Utility function tests
    └── formatArray.test.js
```

## Running Tests

### Run all tests

```bash
npm test
```

### Run tests in watch mode

```bash
npm test -- --watch
```

### Run tests with UI

```bash
npm run test:ui
```

### Run tests with coverage

```bash
npm run test:coverage
```

## Test Coverage

### Services (100% coverage)

- ✅ `authService.js` - Login, logout, getMe functions
- ✅ `clientDataService.js` - Client data fetching and submission

### Components

- ✅ `Toast.jsx` - Toast notifications
- ✅ `ProtectedRoute.jsx` - Route protection

### Context

- ✅ `AuthContext.jsx` - Authentication state management

### Pages

- ✅ `ClientLogin.jsx` - Client login page

### Utils

- ✅ `formatArray` - Array formatting utility

## Writing New Tests

When adding new features, follow these guidelines:

1. **Service Tests**: Test API calls, error handling, and data transformation
2. **Component Tests**: Test rendering, user interactions, and props
3. **Context Tests**: Test state management and side effects
4. **Page Tests**: Test form submissions, navigation, and data loading

## Mocking

- API calls are mocked using `vi.mock()`
- localStorage is mocked in `setup.js`
- React Router is mocked for navigation tests

## Best Practices

1. Use `describe` blocks to group related tests
2. Use `beforeEach` and `afterEach` for setup/cleanup
3. Test both success and error cases
4. Use `waitFor` for async operations
5. Clean up mocks between tests

## Example Test Structure

```javascript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

describe("ComponentName", () => {
  beforeEach(() => {
    // Setup
  });

  it("should render correctly", () => {
    // Test implementation
  });

  it("should handle user interaction", () => {
    // Test implementation
  });
});
```
