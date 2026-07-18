const express = require('express');
const router = express.Router();
const { symptomChecker, predictNoShow } = require('../controllers/aiController');
const { protect, doctor } = require('../middleware/authMiddleware');

router.post('/symptom-checker', protect, symptomChecker);
router.post('/predict-no-show', protect, doctor, predictNoShow);

module.exports = router;
