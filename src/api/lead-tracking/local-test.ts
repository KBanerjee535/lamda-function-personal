import { contactFormItobuzDesignStudio } from "./index";

// Mock event object
const mockEvent = {
  body: JSON.stringify({
    name: "Test User",
    email: "prosenjit@itobuz.com",
    phone: "1234567890",
    message: "This is a test message",
    how_to_hear: "Google",
    select_package: "Basic"
  }),
  headers: {
    origin: "http://localhost:3000"
  },
  requestContext: {
    http: {
      sourceIp: "127.0.0.1"
    }
  }
};

// Execute the function and log results
async function runTest() {
  try {
    const result = await contactFormItobuzDesignStudio(mockEvent as any);
    console.log("Response:", result);
  } catch (error) {
    console.error("Error:", error);
  }
}

runTest();