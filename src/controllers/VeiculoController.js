const VeiculoModel = require('../models/veiculoModel');
const VeiculoView = require('../views/veiculoView');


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


      if (isNaN(id_veiculo) || id_veiculo <= 0) {
        return res.status(400).json(
          VeiculoView.erro(400, 'O identificador id_veiculo informado é inválido. Informe um número inteiro positivo.')
        );
      }


      const veiculo = await VeiculoModel.buscarPorId(id_veiculo);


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
        VeiculoView.sucesso(
    'Veículo cadastrado com sucesso.',
    resultado,
    201
)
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


  static async substituir(req, res) {
    try {
      const id_veiculo = parseInt(req.params.id, 10);


      if (isNaN(id_veiculo) || id_veiculo <= 0) {
        return res.status(400).json(
          VeiculoView.erro(400, 'O identificador id_veiculo informado é inválido. Informe um número inteiro positivo.')
        );
      }


      const { cd_placa, nm_modelo, ds_categoria, vl_diaria_frete, qt_quilometragem } = req.body;


      const faltantes = [];
      if (!cd_placa || String(cd_placa).trim() === '') faltantes.push('cd_placa');
      if (!nm_modelo || String(nm_modelo).trim() === '') faltantes.push('nm_modelo');
      if (!ds_categoria || String(ds_categoria).trim() === '') faltantes.push('ds_categoria');
      if (vl_diaria_frete === undefined || vl_diaria_frete === null || String(vl_diaria_frete).trim() === '') {
        faltantes.push('vl_diaria_frete');
      }
      if (qt_quilometragem === undefined || qt_quilometragem === null || String(qt_quilometragem).trim() === '') {
        faltantes.push('qt_quilometragem');
      }


      if (faltantes.length > 0) {
        return res.status(400).json(
          VeiculoView.erro(
            400,
            `O método PUT exige o documento completo. Campos obrigatórios ausentes: ${faltantes.join(', ')}.`
          )
        );
      }


      const diaria = Number(vl_diaria_frete);
      const quilometragem = Number(qt_quilometragem);


      if (!Number.isFinite(diaria) || diaria < 0) {
        return res.status(422).json(
          VeiculoView.erro(422, 'vl_diaria_frete deve ser um número válido e não pode ser negativo.')
        );
      }


      if (!Number.isFinite(quilometragem) || quilometragem < 0) {
        return res.status(422).json(
          VeiculoView.erro(422, 'qt_quilometragem deve ser um número válido e não pode ser negativo.')
        );
      }


      const veiculoAtualizadoDados = {
        cd_placa: String(cd_placa).trim().toUpperCase(),
        nm_modelo: String(nm_modelo).trim(),
        ds_categoria: String(ds_categoria).trim(),
        vl_diaria_frete: diaria,
        qt_quilometragem: quilometragem
      };


      const resultado = await VeiculoModel.atualizar(id_veiculo, veiculoAtualizadoDados);

      
      if (!resultado || resultado.affectedRows === 0) {
        return res.status(404).json(
          VeiculoView.erro(404, `Nenhum veículo encontrado com o id_veiculo ${id_veiculo} para substituição.`)
        );
      }


      const veiculoAtualizado = await VeiculoModel.buscarPorId(id_veiculo);


      return res.status(200).json(
        VeiculoView.sucesso(`Veículo ID ${id_veiculo} substituído com sucesso.`, veiculoAtualizado, 200)
      );
    } catch (erro) {
      if (erro.code === 'ER_DUP_ENTRY' || erro.errno === 1062) {
        return res.status(409).json(
          VeiculoView.erro(409, 'A placa informada (cd_placa) já pertence a outro veículo no sistema. Conflito de dados.')
        );
      }


      console.error('Erro ao substituir veículo:', erro);
      return res.status(500).json(
        VeiculoView.erro(500, 'Erro interno do servidor ao substituir o veículo.')
      );
    }
  }
  static async atualizarKm(req, res) {
    try {
        const id = parseInt(req.params.id, 10);
        const { qt_quilometragem } = req.body;

        if (
            isNaN(id) || id <= 0 ||
            qt_quilometragem === undefined ||
            qt_quilometragem === null ||
            qt_quilometragem === '' ||
            typeof qt_quilometragem === 'boolean' ||
            isNaN(Number(qt_quilometragem)) ||
            !Number.isFinite(Number(qt_quilometragem)) ||
            Number(qt_quilometragem) < 0
        ) {
            return res.status(422).json(
                VeiculoView.erro('Valor de quilometragem inválido.', null, 422)
            );
        }

        const resultado = await VeiculoModel.atualizarQuilometragem(
            id,
            Number(qt_quilometragem)
        );

        if (!resultado) {
            return res.status(404).json(
                VeiculoView.erro('Veículo não encontrado.', null, 404)
            );
        }

        const veiculoAtualizado = await VeiculoModel.buscarPorId(id);

        return res.status(200).json(
            VeiculoView.sucesso(
                'Quilometragem atualizada com sucesso.',
                veiculoAtualizado
            )
        );

    } catch (error) {
        console.error('Erro ao atualizar quilometragem:', error);

        return res.status(500).json(
            VeiculoView.erro(
                'Erro interno do servidor ao atualizar a quilometragem.',
                null,
                500
            )
        );
    }
}
static async deletarPorId(req, res) {
    try {
        const id = parseInt(req.params.id, 10);

        if (isNaN(id) || id <= 0) {
            return res.status(400).json(
                VeiculoView.erro(
                    'ID inválido. Informe um número inteiro positivo.',
                    null,
                    400
                )
            );
        }

        const deletado = await VeiculoModel.deletar(id);

        if (!deletado) {
            return res.status(404).json(
                VeiculoView.erro(
                    'Veículo não encontrado.',
                    null,
                    404
                )
            );
        }

        return res.status(204).end();

    } catch (erro) {
        console.error('Erro ao deletar veículo:', erro);

        return res.status(500).json(
            VeiculoView.erro(
                'Erro interno do servidor.',
                null,
                500
            )
        );
    }
}
}

module.exports = VeiculoController;