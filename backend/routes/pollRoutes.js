const express = require('express');
const pollController = require('../controllers/pollController');
const voteController = require('../controllers/voteController');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

// Poll CRUD & lifecycle endpoints
router.post('/', asyncHandler(pollController.createPoll));
router.get('/', asyncHandler(pollController.getAllPolls));
router.get('/:id', asyncHandler(pollController.getPollById));
router.put('/:id', asyncHandler(pollController.updatePoll));
router.delete('/:id', asyncHandler(pollController.deletePoll));
router.patch('/:id/close', asyncHandler(pollController.togglePollStatus));

// Voting & live results endpoints
router.post('/:id/vote', asyncHandler(voteController.submitVote));
router.get('/:id/results', asyncHandler(voteController.getPollResults));

module.exports = router;
