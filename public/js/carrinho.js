// Este arquivo implementa o AJAX de forma progressiva (progressive enhancement)
// As funcionalidades funcionam com e sem JavaScript

// Função auxiliar para atualizar quantidade no badge do carrinho
function atualizarBadgeCarrinho(quantidade) {
  const badge = document.getElementById('carrinho-quantidade');
  if (badge) {
    badge.textContent = quantidade;
  }
}

// Função auxiliar para exibir mensagem temporária
function exibirMensagem(elemento, mensagem, tipo) {
  if (!elemento) return;
  
  elemento.textContent = mensagem;
  elemento.className = `mensagem ${tipo}`;
  
  setTimeout(() => {
    elemento.textContent = '';
    elemento.className = 'mensagem';
  }, 3000);
}
