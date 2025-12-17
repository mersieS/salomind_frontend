import '@testing-library/jest-dom'

// Polyfill for TextEncoder/TextDecoder (needed for React Router in tests)
if (typeof global.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util')
  global.TextEncoder = TextEncoder
  global.TextDecoder = TextDecoder
}

// Mock localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
  clear: jest.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock
})

// Mock fetch
global.fetch = jest.fn()

// Reset mocks before each test
beforeEach(() => {
  if (localStorage.getItem.mockClear) {
    localStorage.getItem.mockClear()
    localStorage.setItem.mockClear()
    localStorage.removeItem.mockClear()
    localStorage.clear.mockClear()
  }
  if (fetch.mockClear) {
    fetch.mockClear()
  }
})