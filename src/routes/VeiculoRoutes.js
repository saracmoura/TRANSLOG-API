const express = require('express');
const router = express.Router();
const veiculoController = require('../controllers/veiculoController');

router.get('/veiculos', veiculoController.listar);
router.get('/veiculos/:id', veiculoController.buscarPorId);
router.post('/veiculos', veiculoController.cadastrar);
router.put('/veiculos/:id', veiculoController.substituir);
router.patch('/veiculos/:id/quilometragem', veiculoController.atualizarKm);
router.delete('/veiculos/:id', veiculoController.deletarPorId);

module.exports = router;