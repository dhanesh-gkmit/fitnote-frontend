# Frontend Testing Guide

## Overview

This project uses **Vitest** and **React Testing Library** for unit testing. The test suite covers services, components, context, pages, and utilities.

## Test Structure

```
src/test/
├── setup.js                    # Test configuration and global mocks
├── __mocks__/                  # Mock implementations
│   └── api.js                  # Mock API client
├── services/                   # Service layer tests
│   ├── authService.test.js
│   ├── clientDataService.test.js
│   └── clientService.test.js
├── components/                 # Component tests
│   ├── Toast.test.jsx
│   └── ProtectedRoute.test.jsx
├── context/                    # Context tests
│   └── AuthContext.test.jsx
├── pages/                      # Page component tests
│   └── ClientLogin.test.jsx
├── utils/                      # Utility function tests
│   └── formatArray.test.js
├── api.test.js                 # API configuration tests
└── README.md                   # Test documentation
```

## Installation

First, install the testing dependencies:

```bash
npm install
```

The following packages are included:

- `vitest` - Test runner
- `@testing-library/react` - React component testing utilities
- `@testing-library/jest-dom` - DOM matchers
- `@testing-library/user-event` - User interaction simulation
- `jsdom` - DOM environment for tests
- `@vitest/ui` - Test UI interface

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

### Run specific test file

```bash
npm test authService.test.js
```

## Test Coverage

### ✅ Services (100% coverage)

- **authService.test.js** - Tests login, logout, and getMe functions
- **clientDataService.test.js** - Tests client data fetching and submission
- **clientService.test.js** - Tests trainer client management operations

### ✅ Components

- **Toast.test.jsx** - Tests toast notifications, auto-close, and styling
- **ProtectedRoute.test.jsx** - Tests route protection and role-based access

### ✅ Context

- **AuthContext.test.jsx** - Tests authentication state management

### ✅ Pages

- **ClientLogin.test.jsx** - Tests login form, validation, and error handling

### ✅ Utilities

- **formatArray.test.js** - Tests array formatting utility

### ✅ API

- **api.test.js** - Tests API configuration and interceptors

## Writing New Tests

### Service Test Example

```javascript
import { describe, it, expect, vi, beforeEach } from "vitest";
import { someService } from "../../services/someService";
import API from "../../api";

vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));

describe("someService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should handle success case", async () => {
    API.get.mockResolvedValue({ data: { success: true } });
    const result = await someService.fetchData();
    expect(result.success).toBe(true);
  });

  it("should handle error case", async () => {
    API.get.mockRejectedValue(new Error("Network error"));
    await expect(someService.fetchData()).rejects.toThrow("Network error");
  });
});
```

### Component Test Example

```javascript
import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import MyComponent from "../../components/MyComponent";

describe("MyComponent", () => {
  it("should render correctly", () => {
    render(<MyComponent />);
    expect(screen.getByText("Hello")).toBeInTheDocument();
  });

  it("should handle user interaction", () => {
    const mockHandler = vi.fn();
    render(<MyComponent onClick={mockHandler} />);

    const button = screen.getByRole("button");
    fireEvent.click(button);

    expect(mockHandler).toHaveBeenCalledTimes(1);
  });
});
```

## Best Practices

1. **Isolation**: Each test should be independent and not rely on other tests
2. **Cleanup**: Use `beforeEach` and `afterEach` to reset state
3. **Mocking**: Mock external dependencies (API, localStorage, etc.)
4. **Async**: Use `waitFor` for async operations
5. **Accessibility**: Use semantic queries (`getByRole`, `getByLabelText`)
6. **Coverage**: Aim for high coverage but focus on critical paths

## Mocking

### API Mocking

```javascript
vi.mock("../../api", () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
}));
```

### localStorage Mocking

Already set up in `setup.js` - no additional configuration needed.

### React Router Mocking

```javascript
import { MemoryRouter } from "react-router-dom";

render(
  <MemoryRouter>
    <YourComponent />
  </MemoryRouter>
);
```

## Common Issues

### Issue: Tests timing out

**Solution**: Use `waitFor` for async operations and increase timeout if needed.

### Issue: localStorage not clearing

**Solution**: Ensure `localStorage.clear()` is called in `beforeEach` or `afterEach`.

### Issue: Mock not working

**Solution**: Ensure `vi.mock()` is called before imports, or use `vi.hoisted()`.

## Continuous Integration

Tests can be integrated into CI/CD pipelines:

```yaml
# Example GitHub Actions
- name: Run tests
  run: npm test -- --run
```

## Next Steps

To expand test coverage, consider adding tests for:

- More page components (TrainerDashboard, ClientDashboard, etc.)
- More service functions (dietService, workoutService)
- More components (Sidebar, Topbar, etc.)
- Integration tests for complete user flows
