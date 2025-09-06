const express=require('express');
const router=express.Router();
const Issue=require('../models/issue');


//to create a new issue
router.post('/', async (req, res) => {
    try {
        const { issueType, description, photo, voiceNote, location, address, user } = req.body;
        
        if (!issueType || !description || !address || !user) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }
        
        const newIssue = new Issue({
            issueType,  
            description,
            photo,
            voiceNote,
            location,
            address,
            user
        });
        
        const savedIssue = await newIssue.save();
        
        res.status(201).json({
            success: true,
            message: 'Issue created successfully',
            data: savedIssue
        });
    } catch (error) {
        console.error('Error creating issue:', error);
        res.status(500).json({
            success: false,
            message: 'Server error while creating issue',
            error: error.message
        });
    }
});
//to get all the issues
router.get('/', async (req, res) => {
  try {
    const issues = await Issue.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: issues.length,
      data: issues
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
});
// Get single issue
router.get('/:id', async (req, res) => {
  try {
    const issue = await Issue.findById(req.params.id);
    
    if (!issue) {
      return res.status(404).json({
        success: false,
        message: 'Issue not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: issue
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
});

module.exports = router;