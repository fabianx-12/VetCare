const express = require('express');
const { getAllPets, createPet, updatePet, deletePet } = require('../controllers/pets.controller');

const router = express.Router();

router.get('/', getAllPets);
router.post('/', createPet);
router.put('/:id', updatePet);
router.delete('/:id', deletePet);

module.exports = router;
