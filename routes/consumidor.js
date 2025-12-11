const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Middleware para verificar se é consumidor
  const verificarConsumidor = (req, res, next) => {
    if (!req.session.usuario || req.session.usuario.tipo !== 'consumidor') {
      return res.redirect('/login');
    }
    next();
  };

  router.use(verificarConsumidor);

  // Página principal do consumidor
  router.get('/', (req, res) => {
    const { pesquisa, categoria, ordem } = req.query;
    
    const todosJogadores = db.getAllJogadores();
    let jogadoresFiltrados = todosJogadores.filter(j => j.ativo);
    
    // Filtro de pesquisa
    if (pesquisa) {
      const termo = pesquisa.toLowerCase();
      jogadoresFiltrados = jogadoresFiltrados.filter(j => 
        j.nome.toLowerCase().includes(termo) ||
        j.descricao.toLowerCase().includes(termo) ||
        j.time.toLowerCase().includes(termo) ||
        j.posicoes.toLowerCase().includes(termo)
      );
    }
    
    // Filtro de categoria
    if (categoria) {
      const catId = parseInt(categoria);
      jogadoresFiltrados = jogadoresFiltrados.filter(j => 
        j.categorias.includes(catId)
      );
    }
    
    // Ordenação
    if (ordem === 'preco-asc') {
      jogadoresFiltrados.sort((a, b) => a.preco - b.preco);
    } else if (ordem === 'preco-desc') {
      jogadoresFiltrados.sort((a, b) => b.preco - a.preco);
    }
    
    const categorias = db.getAllCategorias();
    
    res.render('consumidor/produtos', { 
      title: 'Jogadores Disponíveis',
      jogadores: jogadoresFiltrados,
      categorias,
      pesquisa,
      categoria,
      ordem
    });
  });

  // Detalhes do jogador
  router.get('/jogador/:id', (req, res) => {
    const jogador = db.getJogadorById(parseInt(req.params.id));
    
    if (!jogador || !jogador.ativo) {
      return res.redirect('/consumidor');
    }
    
    res.render('consumidor/jogador-detalhe', { 
      title: jogador.nome,
      jogador
    });
  });

  // Ver carrinho
  router.get('/carrinho', (req, res) => {
    const itensCarrinho = req.session.carrinho.map(item => {
      const jogador = db.getJogadorById(item.jogadorId);
      return {
        ...item,
        jogador,
        subtotal: jogador.preco * item.quantidade
      };
    });
    
    const total = itensCarrinho.reduce((sum, item) => sum + item.subtotal, 0);
    
    res.render('consumidor/carrinho', { 
      title: 'Carrinho de Compras',
      itens: itensCarrinho,
      total
    });
  });

  // Finalizar compra
  router.post('/finalizar-compra', (req, res) => {
    const itensCarrinho = req.session.carrinho.map(item => {
      const jogador = db.getJogadorById(item.jogadorId);
      return {
        jogadorId: item.jogadorId,
        jogadorNome: jogador.nome,
        quantidade: item.quantidade,
        preco: jogador.preco,
        subtotal: jogador.preco * item.quantidade
      };
    });
    
    if (itensCarrinho.length === 0) {
      return res.redirect('/consumidor/carrinho');
    }
    
    const total = itensCarrinho.reduce((sum, item) => sum + item.subtotal, 0);
    
    // Atualizar estoque
    itensCarrinho.forEach(item => {
      const jogador = db.getJogadorById(item.jogadorId);
      if (jogador) {
        db.updateEstoqueJogador(item.jogadorId, jogador.estoque - item.quantidade);
      }
    });
    
    // Criar compra
    const compra = {
      usuario: req.session.usuario.tipo,
      data: new Date().toISOString(),
      itens: itensCarrinho,
      total
    };
    
    const compraId = db.insertCompra(compra);
    
    // Limpar carrinho
    req.session.carrinho = [];
    
    res.redirect(`/consumidor/compra/${compraId}`);
  });

  // Ver detalhes da compra
  router.get('/compra/:id', (req, res) => {
    const compra = db.getCompraById(parseInt(req.params.id));
    
    if (!compra) {
      return res.redirect('/consumidor/compras');
    }
    
    res.render('consumidor/compra-detalhe', { 
      title: `Compra #${compra.id}`,
      compra
    });
  });

  // Ver todas as compras
  router.get('/compras', (req, res) => {
    const compras = db.getAllCompras();
    
    res.render('consumidor/compras', { 
      title: 'Minhas Compras',
      compras
    });
  });

  return router;
};
