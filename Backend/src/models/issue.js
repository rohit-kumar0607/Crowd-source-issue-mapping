const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  issueType: {
    type: String,
    required: true,
    enum: ['garbage', 'road', 'water', 'light', 'other']
  },
  description: {
    type: String,
    required: true,
    maxlength: 500
  },
  photo: {
    type: String, // URL to the photo
    default: null
  },
  tags: {
    type: String, // Comma-separated tags
    default: null
  },
  location: {
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    }
  },
  address: {
    type: String,
    default: null
  },
  user: {
    name: {
      type: String,
      default: 'Anonymous'
    },
    phone: {
      type: String,
      default: null
    },
    email: {
      type: String,
      default: null
    }
  },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'resolved'],
    default: 'pending'
  },
  source: {
    type: String,
    enum: ['web', 'whatsapp'],
    default: 'web'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },
  assignedTo: {
    type: String,
    default: null
  },
  resolvedAt: {
    type: Date,
    default: null
  },
  resolvedBy: {
    type: String,
    default: null
  }
}, {
  timestamps: true // This adds createdAt and updatedAt automatically
});

// ✅ Prevent model overwrite error
const Issue = mongoose.models.Issue || mongoose.model('Issue', issueSchema);

module.exports = Issue;