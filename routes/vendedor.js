const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Middleware para verificar se é vendedor
  const verificarVendedor = (req, res, next) => {
    if (!req.session.usuario || req.session.usuario.tipo !== 'vendedor') {
      return res.redirect('/login');
    }
    next();
  };

  router.use(verificarVendedor);

  // Página principal do vendedor
  router.get('/', (req, res) => {
    const jogadores = db.getAllJogadores();
    const categorias = db.getAllCategorias();
    
    res.render('vendedor/dashboard', { 
      title: 'Painel do Vendedor',
      jogadores,
      categorias
    });
  });

  // Listar jogadores
  router.get('/jogadores', (req, res) => {
    const jogadores = db.getAllJogadores();
    
    res.render('vendedor/jogadores', { 
      title: 'Gerenciar Jogadores',
      jogadores
    });
  });

  // Formulário para adicionar jogador
  router.get('/jogadores/novo', (req, res) => {
    const categorias = db.getAllCategorias();
    
    res.render('vendedor/jogador-form', { 
      title: 'Adicionar Jogador',
      categorias,
      jogador: null
    });
  });

  // Adicionar jogador
  router.post('/jogadores/novo', (req, res) => {
    const { nome, descricao, preco, time, posicoes, idade } = req.body;
    
    // Montar array de categorias: time + posições + idade
    const categoriasSelecionadas = [];
    
    // Adicionar time (obrigatório - apenas um)
    categoriasSelecionadas.push(parseInt(time));
    
    // Adicionar posições (pode ter várias)
    if (Array.isArray(posicoes)) {
      categoriasSelecionadas.push(...posicoes.map(Number));
    } else if (posicoes) {
      categoriasSelecionadas.push(parseInt(posicoes));
    }
    
    // Adicionar idade (obrigatória - apenas uma)
    if (idade) {
      categoriasSelecionadas.push(parseInt(idade));
    }
    
    // Buscar nome do time
    const timeCategoria = db.getCategoriaById(parseInt(time));
    const timeName = timeCategoria ? timeCategoria.nome : 'Desconhecido';
    
    // Buscar nomes das posições
    const posicoesArray = Array.isArray(posicoes) ? posicoes : [posicoes];
    const posicoesNomes = posicoesArray.map(p => {
      const cat = db.getCategoriaById(parseInt(p));
      return cat ? cat.nome : '';
    }).filter(n => n).join(', ');
    
    const novoJogador = {
      nome,
      descricao,
      foto: '/images/jogador-default.jpg',
      preco: parseFloat(preco),
      estoque: 1, // Estoque inicial sempre 1
      idade: 0, // Idade numérica não é mais usada (usamos faixa etária)
      posicoes: posicoesNomes,
      time: timeName,
      categorias: categoriasSelecionadas,
      ativo: true
    };
    
    db.insertJogador(novoJogador);
    res.redirect('/vendedor/jogadores');
  });

  // Formulário para editar jogador
  router.get('/jogadores/editar/:id', (req, res) => {
    const jogador = db.getJogadorById(parseInt(req.params.id));
    const categorias = db.getAllCategorias();
    
    if (!jogador) {
      return res.redirect('/vendedor/jogadores');
    }
    
    res.render('vendedor/jogador-form', { 
      title: 'Editar Jogador',
      categorias,
      jogador
    });
  });

  // Editar jogador
  router.post('/jogadores/editar/:id', (req, res) => {
    const { nome, descricao, preco, time, posicoes, idade } = req.body;
    const id = parseInt(req.params.id);
    
    // Buscar jogador existente para manter o estoque
    const jogadorExistente = db.getJogadorById(id);
    
    // Montar array de categorias: time + posições + idade
    const categoriasSelecionadas = [];
    
    // Adicionar time (obrigatório - apenas um)
    categoriasSelecionadas.push(parseInt(time));
    
    // Adicionar posições (pode ter várias)
    if (Array.isArray(posicoes)) {
      categoriasSelecionadas.push(...posicoes.map(Number));
    } else if (posicoes) {
      categoriasSelecionadas.push(parseInt(posicoes));
    }
    
    // Adicionar idade (obrigatória - apenas uma)
    if (idade) {
      categoriasSelecionadas.push(parseInt(idade));
    }
    
    // Buscar nome do time
    const timeCategoria = db.getCategoriaById(parseInt(time));
    const timeName = timeCategoria ? timeCategoria.nome : 'Desconhecido';
    
    // Buscar nomes das posições
    const posicoesArray = Array.isArray(posicoes) ? posicoes : [posicoes];
    const posicoesNomes = posicoesArray.map(p => {
      const cat = db.getCategoriaById(parseInt(p));
      return cat ? cat.nome : '';
    }).filter(n => n).join(', ');
    
    const jogadorAtualizado = {
      nome,
      descricao,
      foto: '/images/jogador-default.jpg',
      preco: parseFloat(preco),
      estoque: jogadorExistente ? jogadorExistente.estoque : 1,
      idade: 0,
      posicoes: posicoesNomes,
      time: timeName,
      categorias: categoriasSelecionadas,
      ativo: true
    };
    
    db.updateJogador(id, jogadorAtualizado);
    res.redirect('/vendedor/jogadores');
  });

  // Controle de estoque
  router.get('/jogadores/estoque/:id', (req, res) => {
    const jogador = db.getJogadorById(parseInt(req.params.id));
    
    if (!jogador) {
      return res.redirect('/vendedor/jogadores');
    }
    
    res.render('vendedor/estoque', { 
      title: 'Controle de Estoque',
      jogador
    });
  });

  // Atualizar estoque
  router.post('/jogadores/estoque/:id', (req, res) => {
    const { operacao, quantidade } = req.body;
    const id = parseInt(req.params.id);
    const jogador = db.getJogadorById(id);
    
    if (jogador) {
      const qtd = parseInt(quantidade);
      let novoEstoque = jogador.estoque;
      
      if (operacao === 'abastecimento') {
        novoEstoque += qtd;
      } else if (operacao === 'retirada') {
        novoEstoque = Math.max(0, novoEstoque - qtd);
      }
      
      db.updateEstoqueJogador(id, novoEstoque);
    }
    
    res.redirect('/vendedor/jogadores');
  });

  // Retirar jogador de exposição
  router.post('/jogadores/desativar/:id', (req, res) => {
    const id = parseInt(req.params.id);
    db.desativarJogador(id);
    res.redirect('/vendedor/jogadores');
  });

  // Reativar jogador
  router.post('/jogadores/ativar/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const jogador = db.getJogadorById(id);
    
    if (jogador) {
      jogador.ativo = true;
      db.updateJogador(id, jogador);
    }
    
    res.redirect('/vendedor/jogadores');
  });

  // Gerenciar categorias
  router.get('/categorias', (req, res) => {
    const categorias = db.getAllCategorias();
    
    res.render('vendedor/categorias', { 
      title: 'Gerenciar Categorias',
      categorias
    });
  });

  // Adicionar categoria
  router.post('/categorias/nova', (req, res) => {
    const { nome, pai } = req.body;
    db.insertCategoria(nome, pai ? parseInt(pai) : null);
    res.redirect('/vendedor/categorias');
  });

  return router;
};
