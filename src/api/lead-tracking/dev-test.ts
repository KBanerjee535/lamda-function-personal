/**
 * Test script to call the lead-tracking Lambda function via API Gateway
 * 
 * Run with: npm run test-lead-tracking
 */

// We can use axios which is already in package.json
import axios from 'axios';

// API Gateway URL for the Lambda function
// Dev
const apiUrl = 'https://i0wb8gq64c.execute-api.ap-south-1.amazonaws.com/default/lead-tracking';
// Prod
// const apiUrl = 'https://5370h1xoa0.execute-api.ap-south-1.amazonaws.com/default/lead-tracking';
// 

// Mock data for API request based on the schema
const mockData = {
  name: "Test User",
  email: "prosenjit@itobuz.com", // Use your email for testing
  phone: "1234567890",
  message: "This is a test message from API testing script",
  how_to_hear: "Google",
  select_package: "Basic",
};

// Execute the function using axios to call the API Gateway
async function runTest() {
  try {
    console.log("Sending request to:", apiUrl);
    console.log("Request body:", JSON.stringify(mockData, null, 2));
    
    const response = await axios.post(apiUrl, mockData, {
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:3000'
      }
    });
    
    console.log("Status:", response.status);
    console.log("Response headers:", response.headers);
    console.log("Response data:", response.data);
  } catch (error: any) {
    if (error.response) {
      // The request was made and the server responded with a status code
      // that falls out of the range of 2xx
      console.error("Error response:", {
        status: error.response.status,
        data: error.response.data,
        headers: error.response.headers
      });
    } else if (error.request) {
      // The request was made but no response was received
      console.error("No response received:", error.request);
    } else {
      // Something happened in setting up the request that triggered an Error
      console.error("Request error:", error.message);
    }
    console.error("Error config:", error.config);
  }
}

// Run the test
runTest();