const express = require('express');
const router = express.Router();
const VeiculoController = require('../controllers/VeiculoController');
const { verificarToken } = require('../middlewares/SegurancaMiddleware');

router.get('/veiculos', VeiculoController.listar);
router.get('/veiculos/:id', VeiculoController.buscarPorId);

// Rotas que exigem autenticação
router.post('/veiculos', verificarToken, VeiculoController.cadastrar);
router.put('/veiculos/:id', verificarToken, VeiculoController.substituir);
router.patch('/veiculos/:id/quilometragem', verificarToken, VeiculoController.atualizarKm);
router.delete('/veiculos/:id', verificarToken, VeiculoController.deletarPorId);

module.exports = router;