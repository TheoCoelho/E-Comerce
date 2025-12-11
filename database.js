const Database = require('better-sqlite3');
const path = require('path');

// Criar ou abrir banco de dados
const db = new Database(path.join(__dirname, 'ecommerce.db'));

// Habilitar foreign keys
db.pragma('foreign_keys = ON');

// Criar tabelas
function inicializarBanco() {
  // Tabela de categorias
  db.exec(`
    CREATE TABLE IF NOT EXISTS categorias (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      pai INTEGER,
      FOREIGN KEY (pai) REFERENCES categorias(id)
    )
  `);

  // Tabela de jogadores
  db.exec(`
    CREATE TABLE IF NOT EXISTS jogadores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      descricao TEXT,
      foto TEXT,
      preco REAL NOT NULL,
      estoque INTEGER NOT NULL,
      idade INTEGER,
      posicoes TEXT,
      time TEXT,
      ativo INTEGER DEFAULT 1
    )
  `);

  // Tabela de relacionamento jogador-categoria (muitos para muitos)
  db.exec(`
    CREATE TABLE IF NOT EXISTS jogador_categorias (
      jogador_id INTEGER,
      categoria_id INTEGER,
      PRIMARY KEY (jogador_id, categoria_id),
      FOREIGN KEY (jogador_id) REFERENCES jogadores(id),
      FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    )
  `);

  // Tabela de compras
  db.exec(`
    CREATE TABLE IF NOT EXISTS compras (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      usuario TEXT NOT NULL,
      data TEXT NOT NULL,
      total REAL NOT NULL
    )
  `);

  // Tabela de itens da compra
  db.exec(`
    CREATE TABLE IF NOT EXISTS compra_itens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      compra_id INTEGER NOT NULL,
      jogador_id INTEGER NOT NULL,
      jogador_nome TEXT NOT NULL,
      quantidade INTEGER NOT NULL,
      preco REAL NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (compra_id) REFERENCES compras(id),
      FOREIGN KEY (jogador_id) REFERENCES jogadores(id)
    )
  `);

  // Verificar se já existem dados
  const countCategorias = db.prepare('SELECT COUNT(*) as count FROM categorias').get();
  
  if (countCategorias.count === 0) {
    popularDadosIniciais();
  }
}

// Popular dados iniciais
function popularDadosIniciais() {
  // Inserir categorias
  const insertCategoria = db.prepare('INSERT INTO categorias (id, nome, pai) VALUES (?, ?, ?)');
  
  const categorias = [
    { id: 1, nome: 'Flamengo', pai: null },
    { id: 2, nome: 'Palmeiras', pai: null },
    { id: 3, nome: 'São Paulo', pai: null },
    { id: 4, nome: 'Cruzeiro', pai: null },
    { id: 5, nome: 'Corinthians', pai: null },
    { id: 6, nome: 'Atacante', pai: 1 },
    { id: 7, nome: 'Meio-campo', pai: 1 },
    { id: 8, nome: 'Defesa', pai: 1 },
    { id: 9, nome: 'Goleiro', pai: 1 },
    { id: 10, nome: 'Até 25 anos', pai: 1 },
    { id: 11, nome: '26-30 anos', pai: 1 },
    { id: 12, nome: 'Acima de 30', pai: 1 },
    { id: 13, nome: 'Atacante', pai: 2 },
    { id: 14, nome: 'Meio-campo', pai: 2 },
    { id: 15, nome: 'Defesa', pai: 2 },
    { id: 16, nome: 'Goleiro', pai: 2 },
    { id: 17, nome: 'Até 25 anos', pai: 2 },
    { id: 18, nome: '26-30 anos', pai: 2 },
    { id: 19, nome: 'Acima de 30', pai: 2 },
    { id: 20, nome: 'Atacante', pai: 3 },
    { id: 21, nome: 'Meio-campo', pai: 3 },
    { id: 22, nome: 'Defesa', pai: 3 },
    { id: 23, nome: 'Goleiro', pai: 3 },
    { id: 24, nome: 'Até 25 anos', pai: 3 },
    { id: 25, nome: '26-30 anos', pai: 3 },
    { id: 26, nome: 'Acima de 30', pai: 3 },
    { id: 27, nome: 'Atacante', pai: 4 },
    { id: 28, nome: 'Meio-campo', pai: 4 },
    { id: 29, nome: 'Defesa', pai: 4 },
    { id: 30, nome: 'Goleiro', pai: 4 },
    { id: 31, nome: 'Até 25 anos', pai: 4 },
    { id: 32, nome: '26-30 anos', pai: 4 },
    { id: 33, nome: 'Acima de 30', pai: 4 },
    { id: 34, nome: 'Atacante', pai: 5 },
    { id: 35, nome: 'Meio-campo', pai: 5 },
    { id: 36, nome: 'Defesa', pai: 5 },
    { id: 37, nome: 'Goleiro', pai: 5 },
    { id: 38, nome: 'Até 25 anos', pai: 5 },
    { id: 39, nome: '26-30 anos', pai: 5 },
    { id: 40, nome: 'Acima de 30', pai: 5 }
  ];

  const insertTransaction = db.transaction((categorias) => {
    for (const cat of categorias) {
      insertCategoria.run(cat.id, cat.nome, cat.pai);
    }
  });
  insertTransaction(categorias);

  // Sistema inicia sem jogadores de exemplo
  // Os jogadores serão adicionados pelo vendedor através da interface
}

// Funções de acesso ao banco de dados

const getAllCategorias = () => {
  return db.prepare('SELECT * FROM categorias ORDER BY id').all();
};

const getCategoriaById = (id) => {
  return db.prepare('SELECT * FROM categorias WHERE id = ?').get(id);
};

const insertCategoria = (nome, pai) => {
  const result = db.prepare('INSERT INTO categorias (nome, pai) VALUES (?, ?)').run(nome, pai);
  return result.lastInsertRowid;
};

// ===== JOGADORES =====
const getAllJogadores = () => {
  const jogadores = db.prepare('SELECT * FROM jogadores').all();
  
  // Adicionar categorias a cada jogador
  for (const jogador of jogadores) {
    const categorias = db.prepare(`
      SELECT categoria_id FROM jogador_categorias WHERE jogador_id = ?
    `).all(jogador.id);
    jogador.categorias = categorias.map(c => c.categoria_id);
    jogador.ativo = Boolean(jogador.ativo);
  }
  
  return jogadores;
};

const getJogadorById = (id) => {
  const jogador = db.prepare('SELECT * FROM jogadores WHERE id = ?').get(id);
  
  if (jogador) {
    const categorias = db.prepare(`
      SELECT categoria_id FROM jogador_categorias WHERE jogador_id = ?
    `).all(id);
    jogador.categorias = categorias.map(c => c.categoria_id);
    jogador.ativo = Boolean(jogador.ativo);
  }
  
  return jogador;
};

const insertJogador = (jogador) => {
  const insertJogadorStmt = db.prepare(`
    INSERT INTO jogadores (nome, descricao, foto, preco, estoque, idade, posicoes, time, ativo) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const insertCategoriaStmt = db.prepare(`
    INSERT INTO jogador_categorias (jogador_id, categoria_id) VALUES (?, ?)
  `);
  
  const transaction = db.transaction((jogador) => {
    const result = insertJogadorStmt.run(
      jogador.nome,
      jogador.descricao,
      jogador.foto,
      jogador.preco,
      jogador.estoque,
      jogador.idade,
      jogador.posicoes,
      jogador.time,
      jogador.ativo ? 1 : 0
    );
    
    const jogadorId = result.lastInsertRowid;
    
    // Inserir categorias
    if (jogador.categorias && jogador.categorias.length > 0) {
      for (const catId of jogador.categorias) {
        insertCategoriaStmt.run(jogadorId, catId);
      }
    }
    
    return jogadorId;
  });
  
  return transaction(jogador);
};

const updateJogador = (id, jogador) => {
  const updateStmt = db.prepare(`
    UPDATE jogadores 
    SET nome = ?, descricao = ?, foto = ?, preco = ?, estoque = ?, 
        idade = ?, posicoes = ?, time = ?, ativo = ?
    WHERE id = ?
  `);
  
  const deleteCategorias = db.prepare('DELETE FROM jogador_categorias WHERE jogador_id = ?');
  const insertCategoria = db.prepare('INSERT INTO jogador_categorias (jogador_id, categoria_id) VALUES (?, ?)');
  
  const transaction = db.transaction((id, jogador) => {
    updateStmt.run(
      jogador.nome,
      jogador.descricao,
      jogador.foto,
      jogador.preco,
      jogador.estoque,
      jogador.idade,
      jogador.posicoes,
      jogador.time,
      jogador.ativo ? 1 : 0,
      id
    );
    
    // Atualizar categorias
    deleteCategorias.run(id);
    if (jogador.categorias && jogador.categorias.length > 0) {
      for (const catId of jogador.categorias) {
        insertCategoria.run(id, catId);
      }
    }
  });
  
  transaction(id, jogador);
};

const updateEstoqueJogador = (id, novoEstoque) => {
  db.prepare('UPDATE jogadores SET estoque = ? WHERE id = ?').run(novoEstoque, id);
};

const desativarJogador = (id) => {
  db.prepare('UPDATE jogadores SET ativo = 0 WHERE id = ?').run(id);
};

// ===== COMPRAS =====
const getAllCompras = () => {
  return db.prepare('SELECT * FROM compras ORDER BY data DESC').all();
};

const getComprasByUsuario = (usuario) => {
  return db.prepare('SELECT * FROM compras WHERE usuario = ? ORDER BY data DESC').all(usuario);
};

const getCompraById = (id) => {
  const compra = db.prepare('SELECT * FROM compras WHERE id = ?').get(id);
  
  if (compra) {
    compra.itens = db.prepare('SELECT * FROM compra_itens WHERE compra_id = ?').all(id);
  }
  
  return compra;
};

const insertCompra = (compra) => {
  const insertCompraStmt = db.prepare(`
    INSERT INTO compras (usuario, data, total) VALUES (?, ?, ?)
  `);
  
  const insertItemStmt = db.prepare(`
    INSERT INTO compra_itens (compra_id, jogador_id, jogador_nome, quantidade, preco, subtotal) 
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  const transaction = db.transaction((compra) => {
    const result = insertCompraStmt.run(compra.usuario, compra.data, compra.total);
    const compraId = result.lastInsertRowid;
    
    // Inserir itens da compra
    for (const item of compra.itens) {
      insertItemStmt.run(
        compraId,
        item.jogadorId,
        item.jogadorNome,
        item.quantidade,
        item.preco,
        item.subtotal
      );
    }
    
    return compraId;
  });
  
  return transaction(compra);
};

// Inicializar banco
inicializarBanco();

module.exports = {
  db,
  // Categorias
  getAllCategorias,
  getCategoriaById,
  insertCategoria,
  // Jogadores
  getAllJogadores,
  getJogadorById,
  insertJogador,
  updateJogador,
  updateEstoqueJogador,
  desativarJogador,
  // Compras
  getAllCompras,
  getComprasByUsuario,
  getCompraById,
  insertCompra
};
