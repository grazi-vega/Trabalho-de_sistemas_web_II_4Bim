const {
    sequelize,
    Cliente,
    Endereco,
    Adm,
    Categoria,
    Produto,
    Pedido,
    ItemPedi,
    Status
} = require('./models');

async function testar() {
    try {
        await sequelize.authenticate();

        console.log('Conectado ao banco BRECHO!');

        console.log('Clientes:', await Cliente.count());
        console.log('Endereços:', await Endereco.count());
        console.log('Administradores:', await Adm.count());
        console.log('Categorias:', await Categoria.count());
        console.log('Produtos:', await Produto.count());
        console.log('Pedidos:', await Pedido.count());
        console.log('Itens dos pedidos:', await ItemPedi.count());
        console.log('Status:', await Status.count());

    } catch (erro) {
        console.log('Erro na conexão:', erro.message);
    } finally {
        await sequelize.close();
    }
}

testar();