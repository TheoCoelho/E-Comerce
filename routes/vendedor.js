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
    res.render('vendedor/dashboard', { 
      title: 'Painel do Vendedor',
      jogadores: db.jogadores,
      categorias: db.categorias
    });
  });

  // Listar jogadores
  router.get('/jogadores', (req, res) => {
    res.render('vendedor/jogadores', { 
      title: 'Gerenciar Jogadores',
      jogadores: db.jogadores
    });
  });

  // Formulário para adicionar jogador
  router.get('/jogadores/novo', (req, res) => {
    res.render('vendedor/jogador-form', { 
      title: 'Adicionar Jogador',
      categorias: db.categorias,
      jogador: null
    });
  });

  // Adicionar jogador
  router.post('/jogadores/novo', (req, res) => {
    const { nome, descricao, preco, estoque, idade, posicoes, time, categorias } = req.body;
    
    const novoJogador = {
      id: db.proximoIdJogador++,
      nome,
      descricao,
      foto: '/images/jogador-default.jpg',
      preco: parseFloat(preco),
      estoque: parseInt(estoque),
      idade: parseInt(idade),
      posicoes,
      time,
      categorias: Array.isArray(categorias) ? categorias.map(Number) : [parseInt(categorias)],
      ativo: true
    };
    
    db.jogadores.push(novoJogador);
    res.redirect('/vendedor/jogadores');
  });

  // Formulário para editar jogador
  router.get('/jogadores/editar/:id', (req, res) => {
    const jogador = db.jogadores.find(j => j.id === parseInt(req.params.id));
    if (!jogador) {
      return res.redirect('/vendedor/jogadores');
    }
    
    res.render('vendedor/jogador-form', { 
      title: 'Editar Jogador',
      categorias: db.categorias,
      jogador
    });
  });

  // Editar jogador
  router.post('/jogadores/editar/:id', (req, res) => {
    const { nome, descricao, preco, estoque, idade, posicoes, time, categorias } = req.body;
    const jogador = db.jogadores.find(j => j.id === parseInt(req.params.id));
    
    if (jogador) {
      jogador.nome = nome;
      jogador.descricao = descricao;
      jogador.preco = parseFloat(preco);
      jogador.estoque = parseInt(estoque);
      jogador.idade = parseInt(idade);
      jogador.posicoes = posicoes;
      jogador.time = time;
      jogador.categorias = Array.isArray(categorias) ? categorias.map(Number) : [parseInt(categorias)];
    }
    
    res.redirect('/vendedor/jogadores');
  });

  // Controle de estoque
  router.get('/jogadores/estoque/:id', (req, res) => {
    const jogador = db.jogadores.find(j => j.id === parseInt(req.params.id));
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
    const jogador = db.jogadores.find(j => j.id === parseInt(req.params.id));
    
    if (jogador) {
      const qtd = parseInt(quantidade);
      if (operacao === 'abastecimento') {
        jogador.estoque += qtd;
      } else if (operacao === 'retirada') {
        jogador.estoque = Math.max(0, jogador.estoque - qtd);
      }
    }
    
    res.redirect('/vendedor/jogadores');
  });

  // Retirar jogador de exposição
  router.post('/jogadores/desativar/:id', (req, res) => {
    const jogador = db.jogadores.find(j => j.id === parseInt(req.params.id));
    if (jogador) {
      jogador.ativo = false;
    }
    res.redirect('/vendedor/jogadores');
  });

  // Reativar jogador
  router.post('/jogadores/ativar/:id', (req, res) => {
    const jogador = db.jogadores.find(j => j.id === parseInt(req.params.id));
    if (jogador) {
      jogador.ativo = true;
    }
    res.redirect('/vendedor/jogadores');
  });

  // Gerenciar categorias
  router.get('/categorias', (req, res) => {
    res.render('vendedor/categorias', { 
      title: 'Gerenciar Categorias',
      categorias: db.categorias
    });
  });

  // Adicionar categoria
  router.post('/categorias/nova', (req, res) => {
    const { nome, pai } = req.body;
    
    const novaCategoria = {
      id: db.proximoIdCategoria++,
      nome,
      pai: pai ? parseInt(pai) : null
    };
    
    db.categorias.push(novaCategoria);
    res.redirect('/vendedor/categorias');
  });

  return router;
};
