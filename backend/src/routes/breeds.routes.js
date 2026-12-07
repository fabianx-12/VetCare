const express = require('express');
const { getAllBreeds } = require('../controllers/breeds.controller');

const router = express.Router();

router.get('/', getAllBreeds);

module.exports = router;
