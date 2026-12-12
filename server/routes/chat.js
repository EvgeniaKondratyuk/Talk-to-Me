//import express from 'express';
//import { sendMessage } from '../controllers/chatController.js';
//import { contentFilter } from '../middleware/contentFilter.js';


//const router = express.Router();

// Apply the content filter before sending message to the AI
//router.post('/', contentFilter, sendMessage);

//export default router;

import express from 'express';
import { sendMessage } from '../controllers/chatController.js';
// Remove the contentFilter import - filtering is done inside the controller
const router = express.Router();

// The content filtering is handled inside sendMessage controller
router.post('/', sendMessage);

export default router;