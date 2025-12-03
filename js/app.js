// URL da API
const API_URL = 'http://localhost:3000';

// Estado global
let usuarioLogado = JSON.parse(localStorage.getItem('usuarioLogado')) || null;

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    const pagina = window.location.pathname.split('/').pop();
    
    // Verificar autenticação para páginas protegidas
    if (pagina !== 'index.html' && pagina !== 'cadastrar.html' && !usuarioLogado) {
        window.location.href = 'index.html';
        return;
    }

    // Configurar página atual
    switch(pagina) {
        case 'index.html':
            configurarLogin();
            break;
        case 'cadastrar.html':
            configurarCadastro();
            break;
        case 'catalogos.html':
            carregarCatalogo();
            break;
        case 'reservas.html':
            carregarReservas();
            break;
        case 'favoritos.html':
            carregarFavoritos();
            break;
    }
});

// Função para fazer requisições
async function fazerRequisicao(endpoint, metodo = 'GET', dados = null) {
    try {
        const opcoes = {
            method: metodo,
            headers: {
                'Content-Type': 'application/json'
            }
        };
        
        if (dados) {
            opcoes.body = JSON.stringify(dados);
        }
        
        const resposta = await fetch(API_URL + endpoint, opcoes);
        return await resposta.json();
    } catch (erro) {
        console.error('Erro na requisição:', erro);
        return null;
    }
}

// Configurar login
function configurarLogin() {
    const form = document.getElementById('loginForm');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const usuario = form.querySelector('input[type="text"]').value;
            const senha = form.querySelector('input[type="password"]').value;
            
            const resultado = await fazerRequisicao('/login', 'POST', {
                usuario: usuario,
                senha: senha
            });
            
            if (resultado && resultado.success) {
                usuarioLogado = resultado.usuario;
                localStorage.setItem('usuarioLogado', JSON.stringify(usuarioLogado));
                window.location.href = 'catalogos.html';
            } else {
                alert(resultado ? resultado.message : 'Erro ao conectar com o servidor');
            }
        });
    }
}

// Configurar cadastro
function configurarCadastro() {
    const form = document.getElementById('cadastroForm');
    if (form) {
        form.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const nome = form.querySelector('input[placeholder="Nome completo"]').value;
            const email = form.querySelector('input[placeholder="E-mail"]').value;
            const usuario = form.querySelector('input[placeholder="Usuário"]').value;
            const senha = form.querySelector('input[placeholder="Senha"]').value;
            
            const resultado = await fazerRequisicao('/cadastrar', 'POST', {
                nome: nome,
                email: email,
                usuario: usuario,
                senha: senha
            });
            
            if (resultado && resultado.success) {
                alert('Cadastro realizado com sucesso!');
                window.location.href = 'index.html';
            } else {
                alert(resultado ? resultado.message : 'Erro ao conectar com o servidor');
            }
        });
    }
}

// Carregar catálogo
async function carregarCatalogo() {
    const container = document.getElementById('livros-container');
    if (!container) return;

    container.innerHTML = '<p>Carregando livros...</p>';

    const livros = await fazerRequisicao('/livros');
    
    if (livros) {
        container.innerHTML = '';
        
        // Para cada livro, verificar se está reservado/favorito
        for (const livro of livros) {
            const reservado = await verificarReserva(livro.id);
            const favorito = await verificarFavorito(livro.id);

            const card = criarCardLivro(livro, reservado, favorito);
            container.appendChild(card);
        }
    } else {
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Erro ao carregar livros.</p>';
    }
}

// Criar card de livro
function criarCardLivro(livro, reservado = false, favorito = false) {
    const card = document.createElement('div');
    card.className = 'livro-card';
    card.innerHTML = `
        <div class="livro-capa">
            <img src="${livro.capa}" alt="${livro.titulo}" 
                 onerror="this.style.display='none'; this.parentElement.innerHTML='📚';">
        </div>
        <h3>${livro.titulo}</h3>
        <p><strong>Autor:</strong> ${livro.autor}</p>
        <p><strong>Ano:</strong> ${livro.ano}</p>
        <div class="livro-actions">
            <button class="btn btn-primary" onclick="reservarLivro(${livro.id})" ${reservado ? 'disabled' : ''}>
                ${reservado ? '✓ Reservado' : 'Reservar'}
            </button>
            <button class="btn btn-secondary" onclick="favoritarLivro(${livro.id}, this)">
                ${favorito ? '❤️ Favorito' : '🤍 Favoritar'}
            </button>
        </div>
    `;
    return card;
}

// Verificar se livro está reservado
async function verificarReserva(livroId) {
    try {
        if (!usuarioLogado) return false;
        
        const reservas = await fazerRequisicao(`/reservas/${usuarioLogado.id}`);
        
        if (reservas && Array.isArray(reservas)) {
            return reservas.some(livro => livro.id === livroId);
        }
        return false;
    } catch (error) {
        console.error('Erro ao verificar reserva:', error);
        return false;
    }
}

// Verificar se livro é favorito
async function verificarFavorito(livroId) {
    try {
        if (!usuarioLogado) return false;
        
        const resultado = await fazerRequisicao(`/verificar-favorito/${usuarioLogado.id}/${livroId}`);
        
        return resultado ? resultado.favorito : false;
    } catch (error) {
        console.error('Erro ao verificar favorito:', error);
        return false;
    }
}

// Carregar reservas
async function carregarReservas() {
    const container = document.getElementById('reservas-container');
    if (!container) return;

    if (!usuarioLogado) {
        window.location.href = 'index.html';
        return;
    }

    container.innerHTML = '<p>Carregando reservas...</p>';

    const reservas = await fazerRequisicao(`/reservas/${usuarioLogado.id}`);
    
    if (reservas) {
        container.innerHTML = '';
        
        if (reservas.length === 0) {
            container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Nenhum livro reservado.</p>';
            return;
        }
        
        reservas.forEach(livro => {
            const card = document.createElement('div');
            card.className = 'livro-card';
            card.innerHTML = `
                <div class="livro-capa">
                    <img src="${livro.capa}" alt="${livro.titulo}" 
                         onerror="this.style.display='none'; this.parentElement.innerHTML='📚';">
                </div>
                <h3>${livro.titulo}</h3>
                <p><strong>Autor:</strong> ${livro.autor}</p>
                <p><strong>Ano:</strong> ${livro.ano}</p>
                ${livro.data_reserva ? `<p><small>Reservado em: ${new Date(livro.data_reserva).toLocaleDateString()}</small></p>` : ''}
                <div class="livro-actions">
                    <button class="btn btn-primary" disabled>✓ Reservado</button>
                </div>
            `;
            container.appendChild(card);
        });
    } else {
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Erro ao carregar reservas.</p>';
    }
}

// Carregar favoritos
async function carregarFavoritos() {
    const container = document.getElementById('favoritos-container');
    if (!container) return;

    if (!usuarioLogado) {
        window.location.href = 'index.html';
        return;
    }

    container.innerHTML = '<p>Carregando favoritos...</p>';

    const favoritos = await fazerRequisicao(`/favoritos/${usuarioLogado.id}`);
    
    if (favoritos) {
        container.innerHTML = '';
        
        if (favoritos.length === 0) {
            container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Nenhum livro favoritado.</p>';
            return;
        }
        
        favoritos.forEach(livro => {
            const card = document.createElement('div');
            card.className = 'livro-card';
            card.innerHTML = `
                <div class="livro-capa">
                    <img src="${livro.capa}" alt="${livro.titulo}" 
                         onerror="this.style.display='none'; this.parentElement.innerHTML='📚';">
                </div>
                <h3>${livro.titulo}</h3>
                <p><strong>Autor:</strong> ${livro.autor}</p>
                <p><strong>Ano:</strong> ${livro.ano}</p>
                ${livro.data_favorito ? `<p><small>Favoritado em: ${new Date(livro.data_favorito).toLocaleDateString()}</small></p>` : ''}
                <div class="livro-actions">
                    <button class="btn btn-secondary" onclick="favoritarLivro(${livro.id}, this)">❤️ Remover</button>
                </div>
            `;
            container.appendChild(card);
        });
    } else {
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Erro ao carregar favoritos.</p>';
    }
}

// Reservar livro
async function reservarLivro(livroId) {
    if (!usuarioLogado) {
        alert('Faça login para reservar livros!');
        window.location.href = 'index.html';
        return;
    }
    
    if (!confirm('Deseja reservar este livro?')) {
        return;
    }
    
    const resultado = await fazerRequisicao('/reservar', 'POST', {
        usuario_id: usuarioLogado.id,
        livro_id: livroId
    });
    
    if (resultado && resultado.success) {
        alert('Livro reservado com sucesso!');
        window.location.reload();
    } else {
        alert(resultado ? resultado.message : 'Erro ao reservar livro');
    }
}

// Favoritar livro (TOGGLE)
async function favoritarLivro(livroId) {
    if (!usuarioLogado) {
        alert('Faça login para favoritar livros!');
        window.location.href = 'index.html';
        return;
    }
    
    const resultado = await fazerRequisicao('/favoritar', 'POST', {
        usuario_id: usuarioLogado.id,
        livro_id: livroId
    });
    
    if (resultado && resultado.success) {
        alert(resultado.message);
        window.location.reload();
    } else {
        alert(resultado ? resultado.message : 'Erro ao favoritar livro');
    }
}

// Buscar livros
async function buscarLivros() {
    const termo = document.getElementById('searchInput').value.toLowerCase();
    const container = document.getElementById('livros-container');
    
    if (!termo) {
        carregarCatalogo();
        return;
    }
    
    container.innerHTML = '<p>Buscando livros...</p>';
    
    const livros = await fazerRequisicao(`/buscar/${termo}`);
    
    if (livros) {
        container.innerHTML = '';
        
        if (livros.length === 0) {
            container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Nenhum livro encontrado.</p>';
            return;
        }
        
        for (const livro of livros) {
            const reservado = await verificarReserva(livro.id);
            const favorito = await verificarFavorito(livro.id);

            const card = criarCardLivro(livro, reservado, favorito);
            container.appendChild(card);
        }
    } else {
        container.innerHTML = '<p style="text-align:center; grid-column:1/-1; padding:2rem;">Erro na busca.</p>';
    }
}

// Sair da conta
function sair() {
    if (confirm('Deseja sair da sua conta?')) {
        usuarioLogado = null;
        localStorage.removeItem('usuarioLogado');
        window.location.href = 'index.html';
    }
}