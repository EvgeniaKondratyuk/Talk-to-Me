// server/services/testAI.js
import AIService from './aiService.js';

const runTest = async () => {
  const response = await AIService.generateResponse("Hello, how are you today?");
  console.log(response);
};

runTest();
