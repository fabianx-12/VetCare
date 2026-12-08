const express = require('express');
const { getAllClients } = require('../controllers/clients.controller');

const router = express.Router();

router.get('/', getAllClients);

module.exports = router;
