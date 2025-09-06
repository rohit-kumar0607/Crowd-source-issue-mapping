const express = require('express');
const whatsappService = require('../services/whatsappservices');
const router = express.Router();

// Webhook for incoming WhatsApp messages
router.post('/webhook', async (req, res) => {
  try {
    console.log('📱 WhatsApp webhook received:', req.body);
    
    const { Body, From, To, MediaUrl0, MediaContentType0 } = req.body;
    
    if (!From) {
      return res.status(400).send('Missing sender information');
    }

    // Handle media messages (photos)
    let response;
    if (MediaUrl0 && MediaContentType0?.startsWith('image/')) {
      console.log('📸 Photo received:', MediaUrl0);
      response = await whatsappService.handlePhotoUpload('', From, MediaUrl0);
    } else {
      // Handle text messages
      const messageBody = Body || '';
      response = await whatsappService.handleIncomingMessage(messageBody, From);
    }
    
    // Send response
    if (response) {
      const MessagingResponse = require('twilio').twiml.MessagingResponse;
      const twiml = new MessagingResponse();
      twiml.message(response);
      
      res.writeHead(200, {'Content-Type': 'text/xml'});
      res.end(twiml.toString());
    } else {
      res.status(200).send('OK');
    }
    
  } catch (error) {
    console.error('❌ WhatsApp webhook error:', error);
    
    // Send error message to user
    const MessagingResponse = require('twilio').twiml.MessagingResponse;
    const twiml = new MessagingResponse();
    twiml.message('Sorry, something went wrong. Please try again by typing any message.');
    
    res.writeHead(200, {'Content-Type': 'text/xml'});
    res.end(twiml.toString());
  }
});

// Test endpoint
router.get('/test', (req, res) => {
  res.json({ 
    message: 'WhatsApp service is running',
    timestamp: new Date().toISOString(),
    activeSession: whatsappService.userSessions?.size || 0
  });
});

module.exports = router;