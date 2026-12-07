const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const { asyncHandler } = require('../middleware/errorHandler');

const router = express.Router();

router.get('/stats', asyncHandler(dashboardController.getDashboardStats));
router.get('/recent', asyncHandler(dashboardController.getRecentActivity));
router.get('/analytics', asyncHandler(dashboardController.getDashboardAnalytics));

module.exports = router;
