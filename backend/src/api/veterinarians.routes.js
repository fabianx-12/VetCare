const express = require('express');
const { getCitasDeVeterinario } = require('../controllers/veterinarians.controller');

const router = express.Router();

router.get('/:id/citas', getCitasDeVeterinario);

module.exports = router;
