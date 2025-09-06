const twilio = require('twilio');
const Issue = require('../models/Issue');
const axios = require('axios');

// In-memory session storage (use Redis in production)
const userSessions = new Map();

class WhatsAppService {
  constructor() {
    this.client = twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN
    );
    this.fromNumber = process.env.TWILIO_WHATSAPP_NUMBER;
    this.adminNumber = process.env.ADMIN_WHATSAPP_NUMBER;
  }

  // Get or create user session
  getUserSession(phoneNumber) {
    if (!userSessions.has(phoneNumber)) {
      userSessions.set(phoneNumber, {
        step: 'main_menu',
        currentIssue: {},
        userId: phoneNumber.replace('whatsapp:', ''),
        lastActivity: new Date()
      });
    }
    return userSessions.get(phoneNumber);
  }

  // Update user session
  updateUserSession(phoneNumber, updates) {
    const session = this.getUserSession(phoneNumber);
    Object.assign(session, updates, { lastActivity: new Date() });
    userSessions.set(phoneNumber, session);
  }

  // Clear user session
  clearUserSession(phoneNumber) {
    userSessions.delete(phoneNumber);
  }

  // Convert Twilio media URL to base64 (simplified and faster)
  async convertTwilioImageToBase64(mediaUrl) {
    try {
      console.log('🔄 Converting image to base64...');
      
      // For faster response, return the Twilio URL temporarily
      // and convert in background
      setTimeout(async () => {
        try {
          const response = await axios.get(mediaUrl, {
            auth: {
              username: process.env.TWILIO_ACCOUNT_SID,
              password: process.env.TWILIO_AUTH_TOKEN
            },
            responseType: 'arraybuffer',
            timeout: 10000
          });

          const base64Image = Buffer.from(response.data, 'binary').toString('base64');
          const contentType = response.headers['content-type'] || 'image/jpeg';
          
          console.log('✅ Image converted to base64 successfully');
          return `data:${contentType};base64,${base64Image}`;
        } catch (error) {
          console.error('❌ Background image conversion failed:', error);
        }
      }, 100);

      // Return immediately for faster response
      return mediaUrl;
    } catch (error) {
      console.error('❌ Error in image conversion:', error);
      return mediaUrl; // Fallback to original URL
    }
  }

  // Main message handler
  async handleIncomingMessage(body, from) {
    try {
      const session = this.getUserSession(from);
      const message = body.trim();

      console.log(`📱 Message from ${from}: "${message}" | Step: ${session.step}`);

      // Handle different conversation steps
      switch (session.step) {
        case 'main_menu':
          return await this.handleMainMenu(message, from);
        
        case 'issue_type':
          return await this.handleIssueType(message, from);
        
        case 'photo_upload':
          return await this.handlePhotoUpload(message, from);
        
        case 'photo_tags':
          return await this.handlePhotoTags(message, from);
        
        case 'location_input':
          return await this.handleLocationInput(message, from);
        
        case 'description':
          return await this.handleDescription(message, from);
        
        case 'status_detail':
          return await this.handleStatusDetail(message, from);
        
        default:
          return await this.showMainMenu(from);
      }
    } catch (error) {
      console.error('❌ Error handling WhatsApp message:', error);
      this.clearUserSession(from);
      return 'Sorry, something went wrong. Please try again by typing any message.';
    }
  }

  // Show main menu
  async showMainMenu(from) {
    this.updateUserSession(from, { step: 'main_menu' });
    
    return `👋 *Welcome to Community Issue Reporting!*

Please choose an option:

🆕 *1.* Register New Complaint
📋 *2.* Check My Complaint Status

Reply with *1* or *2*`;
  }

  // Handle main menu selection
  async handleMainMenu(message, from) {
    const normalizedMessage = message.toLowerCase().trim();
    
    // Option 1: Register New Complaint
    if (normalizedMessage === '1' || 
        normalizedMessage.includes('register') || 
        normalizedMessage.includes('new') || 
        normalizedMessage.includes('complaint') ||
        normalizedMessage.includes('report') ||
        normalizedMessage === 'one') {
      
      this.updateUserSession(from, { 
        step: 'issue_type',
        currentIssue: {}
      });
      
      return `🏷️ *Select Issue Type:*

🗑️ *1.* Garbage Collection
🛣️ *2.* Road Issues  
💧 *3.* Water Supply
💡 *4.* Street Lights
⚙️ *5.* Other

Reply with number (*1-5*)`;
    }
    
    // Option 2: Check Status
    else if (normalizedMessage === '2' || 
             normalizedMessage.includes('check') || 
             normalizedMessage.includes('status') || 
             normalizedMessage.includes('my') ||
             normalizedMessage === 'two') {
      
      return await this.showMyComplaints(from);
    }
    
    // Casual responses - show menu without error
    else if (['hi', 'hello', 'hey', 'start', 'menu', 'help', 'ok', 'okay', 'yes', 'continue', 'back'].includes(normalizedMessage)) {
      
      return await this.showMainMenu(from);
    }
    
    // Invalid response
    else {
      return `❌ Please choose a valid option:

🆕 *1.* Register New Complaint  
📋 *2.* Check My Complaint Status

You can also type:
• "register" or "new complaint"
• "check status" or "my complaints"

Reply with *1* or *2*`;
    }
  }

  // Handle issue type selection
  async handleIssueType(message, from) {
    const choice = message.trim();
    const issueTypes = {
      '1': { type: 'garbage', name: 'Garbage Collection', emoji: '🗑️' },
      '2': { type: 'road', name: 'Road Issues', emoji: '🛣️' },
      '3': { type: 'water', name: 'Water Supply', emoji: '💧' },
      '4': { type: 'light', name: 'Street Lights', emoji: '💡' },
      '5': { type: 'other', name: 'Other', emoji: '⚙️' }
    };

    if (issueTypes[choice]) {
      const selectedType = issueTypes[choice];
      
      this.updateUserSession(from, { 
        step: 'photo_upload',
        currentIssue: {
          issueType: selectedType.type,
          issueTypeName: selectedType.name,
          issueTypeEmoji: selectedType.emoji
        }
      });
      
      return `${selectedType.emoji} *${selectedType.name}* selected!

📸 *Please send a photo of the issue*

You can also type:
• *SKIP* - if you don't have a photo
• *BACK* - to go back to issue types`;
    }
    
    else if (choice.toLowerCase() === 'back') {
      return await this.showMainMenu(from);
    }
    
    else {
      return `❌ Please select a valid issue type:

🗑️ *1.* Garbage Collection
🛣️ *2.* Road Issues  
💧 *3.* Water Supply
💡 *4.* Street Lights
⚙️ *5.* Other

Reply with *1-5* or type *BACK*`;
    }
  }

  // Handle photo upload
  async handlePhotoUpload(message, from, mediaUrl = null) {
    const session = this.getUserSession(from);
    
    if (message.toLowerCase() === 'skip') {
      this.updateUserSession(from, { 
        step: 'location_input'
      });
      
      return `📍 *Share Your Location*

Please provide your address:

📝 Type your address manually
Example: "Near Main Gate, Sanganer, Jaipur"

You can also type *SKIP* to continue without location`;
    }
    
    else if (message.toLowerCase() === 'back') {
      this.updateUserSession(from, { step: 'issue_type' });
      return await this.handleMainMenu('1', from);
    }
    
    else if (mediaUrl) {
      // Photo received - process quickly
      const photoData = await this.convertTwilioImageToBase64(mediaUrl);
      
      this.updateUserSession(from, { 
        step: 'photo_tags',
        currentIssue: {
          ...session.currentIssue,
          photo: photoData,
          originalPhotoUrl: mediaUrl
        }
      });
      
      return `✅ *Photo received!*

🏷️ *Add tags to describe what you see:*

Examples:
• "pothole, dangerous, main road"
• "garbage pile, blocking path"  
• "broken pipe, water leaking"

Type tags separated by commas, or type *SKIP*`;
    }
    
    else {
      return `❌ Please send a photo or type:
• *SKIP* - to continue without photo
• *BACK* - to change issue type`;
    }
  }

  // Handle photo tags
  async handlePhotoTags(message, from) {
    const session = this.getUserSession(from);
    const normalizedMessage = message.toLowerCase().trim();
    
    if (normalizedMessage === 'skip') {
      this.updateUserSession(from, { step: 'location_input' });
    } else if (['next', 'continue', 'done', 'ok'].includes(normalizedMessage)) {
      // If user says "next" without tags, continue
      this.updateUserSession(from, { step: 'location_input' });
    } else {
      this.updateUserSession(from, { 
        step: 'location_input',
        currentIssue: {
          ...session.currentIssue,
          tags: message.trim()
        }
      });
    }
    
    return `📍 *Share Your Location*

Please provide your address:

📝 Type your address manually
Example: "Near Main Gate, Sanganer, Jaipur"

You can also type *SKIP* to continue without location`;
  }

  // Handle location input
  async handleLocationInput(message, from, latitude = null, longitude = null) {
    const session = this.getUserSession(from);
    const normalizedMessage = message.toLowerCase().trim();
    
    if (normalizedMessage === 'skip') {
      this.updateUserSession(from, { 
        step: 'description',
        currentIssue: {
          ...session.currentIssue,
          location: { latitude: null, longitude: null },
          address: null
        }
      });
    } else if (latitude && longitude) {
      // Location shared via WhatsApp
      this.updateUserSession(from, { 
        step: 'description',
        currentIssue: {
          ...session.currentIssue,
          location: { latitude: parseFloat(latitude), longitude: parseFloat(longitude) },
          address: `Location: ${latitude}, ${longitude}`
        }
      });
    } else {
      // Manual address input
      this.updateUserSession(from, { 
        step: 'description',
        currentIssue: {
          ...session.currentIssue,
          location: { latitude: null, longitude: null },
          address: message.trim()
        }
      });
    }
    
    return `📝 *Add Description*

${session.currentIssue.issueTypeEmoji} Please describe the *${session.currentIssue.issueTypeName}* issue:

Example: "Large pothole causing accidents near main gate"

You can also send a *voice message* 🎤`;
  }

  // Handle description - FIXED STATUS VALUE
  async handleDescription(message, from, voiceUrl = null) {
    const session = this.getUserSession(from);
    
    if (message.toLowerCase() === 'back') {
      this.updateUserSession(from, { step: 'location_input' });
      return `📍 Please provide your address or type SKIP`;
    }

    // Save the issue with correct status value
    try {
      const issueData = {
        issueType: session.currentIssue.issueType,
        description: voiceUrl ? `Voice message: ${voiceUrl}` : message,
        photo: session.currentIssue.photo || null,
        voiceNote: voiceUrl || null,
        tags: session.currentIssue.tags || '',
        location: session.currentIssue.location || { latitude: null, longitude: null },
        address: session.currentIssue.address || null,
        user: {
          name: 'WhatsApp User',
          phone: from,
          email: null
        },
        status: 'pending', // ✅ FIXED: Use 'pending' instead of 'Open'
        upvotes: 0,
        source: 'whatsapp'
      };

      console.log('🔄 Saving issue with data:', JSON.stringify(issueData, null, 2));

      const newIssue = new Issue(issueData);
      await newIssue.save();

      console.log('✅ Issue saved successfully:', newIssue._id);

      // Send admin alert in background (don't wait)
      this.sendAdminAlert(newIssue).catch(err => 
        console.error('❌ Admin alert failed:', err)
      );
      
      // Reset session
      this.clearUserSession(from);
      
      return `✅ *Complaint Submitted Successfully!*

🆔 *Issue ID:* ${newIssue._id}
${session.currentIssue.issueTypeEmoji} *Type:* ${session.currentIssue.issueTypeName}
⏰ *Status:* Pending
📍 *Address:* ${issueData.address || 'Not provided'}

You will receive updates when status changes! 🔔

Type any message to return to main menu.`;
      
    } catch (error) {
      console.error('❌ Error saving issue:', error);
      console.error('❌ Error details:', error.message);
      console.error('❌ Error stack:', error.stack);
      
      this.clearUserSession(from);
      return `❌ Sorry, there was an error saving your complaint. 

Error: ${error.message}

Please try again by typing any message.`;
    }
  }

  // Show user's complaints
  async showMyComplaints(from) {
    try {
      const userPhone = from;
      const issues = await Issue.find({ 'user.phone': userPhone })
        .sort({ createdAt: -1 })
        .limit(10);

      if (issues.length === 0) {
        this.updateUserSession(from, { step: 'main_menu' });
        return `📋 *No complaints found*

You haven't registered any complaints yet.

Type any message to return to main menu.`;
      }

      let message = `📋 *Your Complaints:*\n\n`;
      
      issues.forEach((issue, index) => {
        const statusEmoji = this.getStatusEmoji(issue.status);
        const typeEmoji = this.getIssueTypeEmoji(issue.issueType);
        const date = new Date(issue.createdAt).toLocaleDateString();
        
        message += `${index + 1}️⃣ *${issue._id.toString().slice(-6)}* | ${typeEmoji} ${issue.issueType} | ${statusEmoji} ${issue.status}\n`;
        message += `   📅 ${date}\n\n`;
      });

      message += `💡 Reply with number (*1-${issues.length}*) for details\n`;
      message += `🔙 Type *BACK* for main menu`;

      this.updateUserSession(from, { 
        step: 'status_detail',
        issuesList: issues 
      });

      return message;
      
    } catch (error) {
      console.error('❌ Error fetching complaints:', error);
      return '❌ Sorry, there was an error fetching your complaints. Please try again.';
    }
  }

  // Handle status detail selection
  async handleStatusDetail(message, from) {
    const session = this.getUserSession(from);
    
    if (message.toLowerCase() === 'back') {
      return await this.showMainMenu(from);
    }

    const choice = parseInt(message.trim());
    
    if (choice && choice <= session.issuesList?.length) {
      const issue = session.issuesList[choice - 1];
      const statusEmoji = this.getStatusEmoji(issue.status);
      const typeEmoji = this.getIssueTypeEmoji(issue.issueType);
      
      return `📋 *Complaint Details*

🆔 *ID:* ${issue._id}
${typeEmoji} *Type:* ${issue.issueType}
📝 *Description:* ${issue.description}
${statusEmoji} *Status:* ${issue.status.toUpperCase()}
📍 *Address:* ${issue.address || 'Not provided'}
📅 *Date:* ${new Date(issue.createdAt).toLocaleString()}
${issue.tags ? `🏷️ *Tags:* ${issue.tags}` : ''}

Type any message to return to main menu.`;
    }
    
    else {
      return `❌ Please type a valid message.

Reply with number (*1-${session.issuesList?.length || 0}*) for details
🔙 Type *BACK* for main menu`;
    }
  }

  // Send admin alert (simplified and faster)
  async sendAdminAlert(issue) {
    try {
      const message = `🚨 *NEW WHATSAPP COMPLAINT*

🆔 *ID:* ${issue._id}
${this.getIssueTypeEmoji(issue.issueType)} *Type:* ${issue.issueType}
📝 *Description:* ${issue.description}
📍 *Address:* ${issue.address || 'Not provided'}
${issue.tags ? `🏷️ *Tags:* ${issue.tags}` : ''}
👤 *Reporter:* WhatsApp User
📱 *Phone:* ${issue.user.phone}
⏰ *Time:* ${new Date(issue.createdAt).toLocaleString()}`;

      if (this.adminNumber) {
        await this.client.messages.create({
          body: message,
          from: this.fromNumber,
          to: this.adminNumber
        });
      }

      return true;
    } catch (error) {
      console.error('❌ Error sending admin alert:', error);
      return false;
    }
  }

  // Helper methods
  getStatusEmoji(status) {
    const emojis = {
      'pending': '⏳',
      'in-progress': '🔄',
      'resolved': '✅'
    };
    return emojis[status] || '❓';
  }

  getIssueTypeEmoji(type) {
    const emojis = {
      garbage: '🗑️',
      road: '🛣️',
      water: '💧',
      light: '💡',
      other: '⚙️'
    };
    return emojis[type] || '⚙️';
  }

  // Clean up old sessions (call periodically)
  cleanupSessions() {
    const now = new Date();
    for (const [phone, session] of userSessions.entries()) {
      const timeDiff = now - session.lastActivity;
      if (timeDiff > 30 * 60 * 1000) { // 30 minutes
        userSessions.delete(phone);
      }
    }
  }
}

module.exports = new WhatsAppService();