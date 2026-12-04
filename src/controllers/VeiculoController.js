const VeiculoModel = require('../models/VeiculoModel');
const VeiculoView = require('../views/VeiculoView');

class VeiculoController {
  static async listar(req, res) {
    try {
      const ds_categoria = req.query.ds_categoria ? req.query.ds_categoria.trim() : undefined;

      const veiculos = await VeiculoModel.listarTodos(ds_categoria);

      const mensagem = ds_categoria ? `Consulta filtrada pela categoria '${ds_categoria}' concluída (${veiculos.length} registro(s)).` : `Frota completa consultada com sucesso (${veiculos.length} registro(s)).`;

      return res.status(200).json(
        VeiculoView.sucesso(mensagem, veiculos, 200)
      );
    } catch (erro) {
      console.error('Erro ao listar veículos:', erro);
      return res.status(500).json(
        VeiculoView.erro(500, 'Falha interna ao consultar a frota de veículos no banco de dados.')
      );
    }
  }

  static async buscarPorId(req, res) {
    try {
      const id_veiculo = parseInt(req.params.id, 10);

      // Validação de Fronteira 1: Se não for um número válido ou for menor ou igual a zero = 400 Bad Request
      if (isNaN(id_veiculo) || id_veiculo <= 0) {
        return res.status(400).json(
          VeiculoView.erro(400, 'O identificador id_veiculo informado é inválido. Informe um número inteiro positivo.')
        );
      }

      const veiculo = await VeiculoModel.buscarPorId(id_veiculo);

      // Validação de Fronteira 2: Se o banco não retornar nenhum veículo = 404 Not Found
      if (!veiculo) {
        return res.status(404).json(
          VeiculoView.erro(404, `Nenhum veículo encontrado com o id_veiculo ${id_veiculo}.`)
        );
      }

      return res.status(200).json(
        VeiculoView.sucesso(`Veículo ID ${id_veiculo} localizado com sucesso.`, veiculo, 200)
      );
    } catch (erro) {
      console.error('Erro ao buscar veículo por ID:', erro);
      return res.status(500).json(
        VeiculoView.erro(500, 'Falha interna ao buscar o veículo solicitado no servidor.')
      );
    }
  }

  static async cadastrar(req, res) {
    try {
      const { cd_placa, nm_modelo, ds_categoria, vl_diaria_frete, qt_quilometragem } = req.body;
      if (
        !cd_placa || String(cd_placa).trim() === '' ||
        !nm_modelo || String(nm_modelo).trim() === '' ||
        !ds_categoria || String(ds_categoria).trim() === ''
      ) {
        return res.status(400).json(
          VeiculoView.erro(400, 'Os campos obrigatórios (cd_placa, nm_modelo e ds_categoria) devem ser preenchidos.')
        );
      }

      const diaria = Number(vl_diaria_frete);
      const quilometragem = (qt_quilometragem === undefined || qt_quilometragem === null)
        ? 0
        : Number(qt_quilometragem);
      if (vl_diaria_frete === undefined || vl_diaria_frete === null || vl_diaria_frete === '' ||
          !Number.isFinite(diaria) || diaria < 0) {
        return res.status(422).json(
          VeiculoView.erro(422, 'vl_diaria_frete deve ser um número válido e não pode ser negativo.')
        );
      }
      if (!Number.isFinite(quilometragem) || quilometragem < 0) {
        return res.status(422).json(
          VeiculoView.erro(422, 'qt_quilometragem deve ser um número válido e não pode ser negativo.')
        );
      }

      const veiculo = {
        cd_placa: String(cd_placa).trim().toUpperCase(),
        nm_modelo: String(nm_modelo).trim(),
        ds_categoria: String(ds_categoria).trim(),
        vl_diaria_frete: diaria,
        qt_quilometragem: quilometragem
      };

      const resultado = await VeiculoModel.cadastrar(veiculo);

      return res.status(201).json(
        VeiculoView.sucesso('Veículo cadastrado com sucesso.', { id_veiculo: resultado.insertId, ...veiculo }, 201)
      );
    } catch (erro) {
      if (erro.code === 'ER_DUP_ENTRY' || erro.errno === 1062) {
        return res.status(409).json(
          VeiculoView.erro(409, 'A placa informada (cd_placa) já existe no sistema. Conflito de dados.')
        );
      }

      console.error('Erro ao cadastrar veículo:', erro);
      return res.status(500).json(
        VeiculoView.erro(500, 'Erro interno do servidor.')
      );
    }
  }

  static async deletarPorId(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      
      if (isNaN(id) || id <= 0) {

        return res.status(400).json({
          erro: 'ID inválido. Informe um número inteiro positivo.'
        });
      }

      const linhasAfetadas = await VeiculoModel.deletarPorId(id);

      if (linhasAfetadas === 0) {

       return res.status(404).json({
          erro: 'Veículo não encontrado.'
       });
      }

      return res.status(204).end();
    } catch (erro) {
      console.error('Erro ao deletar veículo:', erro);

      return res.status(500).json({
        erro: 'Erro interno do servidor.'
      });
    }
  }
}
module.exports = VeiculoController;