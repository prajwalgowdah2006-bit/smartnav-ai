const express = require('express');
const router = express.Router();
const dataStore = require('../data/dataStore');
const AINavigationEngine = require('../engine/aiNavigationEngine');
const GraphRoutingEngine = require('../engine/dijkstra');

const aiEngine = new AINavigationEngine(dataStore, () => new GraphRoutingEngine(dataStore.getNodes(), dataStore.getEdges()));

router.post('/chat', (req, res) => {
  const { message, currentLocationId, language } = req.body;

  if (!message || !message.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  const result = aiEngine.processQuery(message, currentLocationId);

  // If user explicitly asked in Kannada or engine detected Kannada
  const isKn = language === 'kn' || aiEngine.detectLanguage(message) === 'kn';
  const textOutput = isKn ? result.replyKannada : result.reply;

  res.json({
    success: true,
    query: message,
    language: isKn ? 'kn' : 'en',
    reply: textOutput,
    replyEnglish: result.reply,
    replyKannada: result.replyKannada,
    targetLocation: result.targetLocation,
    action: result.action,
    suggestions: result.suggestions || []
  });
});

module.exports = router;
