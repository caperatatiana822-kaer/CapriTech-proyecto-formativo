const express = require('express');
const router = express.Router();
const { getAllRoles } = require('../controllers/rollController');

router.get('/', getAllRoles);

module.exports = router;