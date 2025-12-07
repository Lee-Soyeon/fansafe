// Test setup file
// This file runs before all tests

// Mock environment variables (only if not already set)
if (!process.env.OPENAI_API_KEY) {
  process.env.OPENAI_API_KEY = 'test-key';
}
