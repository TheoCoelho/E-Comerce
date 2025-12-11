const express = require('express');
const router = express.Router();

module.exports = (db) => {
  // Página inicial
  router.get('/', (req, res) => {
    const todosJogadores = db.getAllJogadores();
    const jogadoresAtivos = todosJogadores.filter(j => j.ativo);
    
    res.render('index', { 
      title: 'Mercado da Bola - Início',
      jogadores: jogadoresAtivos.slice(0, 6)
    });
  });

  // Página de login
  router.get('/login', (req, res) => {
    res.render('login', { title: 'Login' });
  });

  router.post('/login', (req, res) => {
    const { tipo } = req.body;
    req.session.usuario = { tipo };
    
    if (tipo === 'vendedor') {
      res.redirect('/vendedor');
    } else {
      res.redirect('/consumidor');
    }
  });

  // Logout
  router.get('/logout', (req, res) => {
    req.session.usuario = null;
    res.redirect('/');
  });

  return router;
};
