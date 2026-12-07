const express = require('express');
const { getAllPets, createPet, updatePet } = require('../controllers/pets.controller');

const router = express.Router();

router.get('/', getAllPets);
router.post('/', createPet);
router.put('/:id', updatePet);

module.exports = router;
