const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Adicionar ao carrinho (AJAX)
  router.post('/adicionar', (req, res) => {
    const { jogadorId, quantidade } = req.body;
    const jogador = db.jogadores.find(j => j.id === parseInt(jogadorId) && j.ativo);
    
    if (!jogador) {
      return res.status(404).json({ sucesso: false, mensagem: 'Jogador não encontrado' });
    }
    
    const qtd = parseInt(quantidade) || 1;
    
    if (jogador.estoque < qtd) {
      return res.status(400).json({ sucesso: false, mensagem: 'Estoque insuficiente' });
    }
    
    const itemExistente = req.session.carrinho.find(item => item.jogadorId === jogador.id);
    
    if (itemExistente) {
      itemExistente.quantidade += qtd;
    } else {
      req.session.carrinho.push({
        jogadorId: jogador.id,
        quantidade: qtd
      });
    }
    
    const quantidadeTotal = req.session.carrinho.reduce((total, item) => total + item.quantidade, 0);
    
    res.json({ 
      sucesso: true, 
      mensagem: 'Jogador adicionado ao carrinho',
      quantidadeCarrinho: quantidadeTotal
    });
  });

  // Adicionar ao carrinho (Formulário sem JS)
  router.post('/adicionar-form', (req, res) => {
    const { jogadorId, quantidade } = req.body;
    const jogador = db.jogadores.find(j => j.id === parseInt(jogadorId) && j.ativo);
    
    if (jogador) {
      const qtd = parseInt(quantidade) || 1;
      
      if (jogador.estoque >= qtd) {
        const itemExistente = req.session.carrinho.find(item => item.jogadorId === jogador.id);
        
        if (itemExistente) {
          itemExistente.quantidade += qtd;
        } else {
          req.session.carrinho.push({
            jogadorId: jogador.id,
            quantidade: qtd
          });
        }
      }
    }
    
    res.redirect('/consumidor/carrinho');
  });

  // Remover do carrinho (AJAX)
  router.post('/remover', (req, res) => {
    const { jogadorId } = req.body;
    
    req.session.carrinho = req.session.carrinho.filter(item => item.jogadorId !== parseInt(jogadorId));
    
    const quantidadeTotal = req.session.carrinho.reduce((total, item) => total + item.quantidade, 0);
    
    res.json({ 
      sucesso: true, 
      mensagem: 'Jogador removido do carrinho',
      quantidadeCarrinho: quantidadeTotal
    });
  });

  // Remover do carrinho (Formulário sem JS)
  router.post('/remover-form', (req, res) => {
    const { jogadorId } = req.body;
    
    req.session.carrinho = req.session.carrinho.filter(item => item.jogadorId !== parseInt(jogadorId));
    
    res.redirect('/consumidor/carrinho');
  });

  // Atualizar quantidade (AJAX)
  router.post('/atualizar-quantidade', (req, res) => {
    const { jogadorId, quantidade } = req.body;
    const jogador = db.jogadores.find(j => j.id === parseInt(jogadorId));
    
    if (!jogador) {
      return res.status(404).json({ sucesso: false, mensagem: 'Jogador não encontrado' });
    }
    
    const qtd = parseInt(quantidade);
    
    if (qtd < 1) {
      return res.status(400).json({ sucesso: false, mensagem: 'Quantidade inválida' });
    }
    
    if (jogador.estoque < qtd) {
      return res.status(400).json({ sucesso: false, mensagem: 'Estoque insuficiente' });
    }
    
    const item = req.session.carrinho.find(item => item.jogadorId === parseInt(jogadorId));
    
    if (item) {
      item.quantidade = qtd;
    }
    
    const subtotal = jogador.preco * qtd;
    const total = req.session.carrinho.reduce((sum, item) => {
      const j = db.jogadores.find(j => j.id === item.jogadorId);
      return sum + (j.preco * item.quantidade);
    }, 0);
    const quantidadeTotal = req.session.carrinho.reduce((total, item) => total + item.quantidade, 0);
    
    res.json({ 
      sucesso: true, 
      subtotal,
      total,
      quantidadeCarrinho: quantidadeTotal
    });
  });

  // Atualizar quantidade (Formulário sem JS)
  router.post('/atualizar-quantidade-form', (req, res) => {
    const { jogadorId, quantidade } = req.body;
    const jogador = db.jogadores.find(j => j.id === parseInt(jogadorId));
    
    if (jogador) {
      const qtd = parseInt(quantidade);
      
      if (qtd >= 1 && jogador.estoque >= qtd) {
        const item = req.session.carrinho.find(item => item.jogadorId === parseInt(jogadorId));
        
        if (item) {
          item.quantidade = qtd;
        }
      }
    }
    
    res.redirect('/consumidor/carrinho');
  });

  return router;
};
