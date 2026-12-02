const express = require('express');
const { getAllPets } = require('../controllers/pets.controller');

const router = express.Router();

router.get('/', getAllPets);

module.exports = router;
