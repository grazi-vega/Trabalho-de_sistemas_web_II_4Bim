const PREFIXO_FAVORITOS = 'retalho_favoritos';

function chaveFavoritos() {
    if (document.body.dataset.cliente !== 'true') return null;

    const usuarioId = document.body.dataset.usuarioId;
    return usuarioId ? `${PREFIXO_FAVORITOS}:${usuarioId}` : null;
}

function obterFavoritos() {
    const chave = chaveFavoritos();
    if (!chave) return [];

    try {
        return JSON.parse(localStorage.getItem(chave)) || [];
    } catch {
        return [];
    }
}

function salvarFavoritos(lista) {
    const chave = chaveFavoritos();
    if (chave) {
        localStorage.setItem(chave, JSON.stringify(lista));
    }
}

// Atualiza o contador no cabeçalho e no subtítulo da página de favoritos
function atualizarContadoresFavoritos() {
    const favoritos = obterFavoritos();
    const total = favoritos.length;

    const contadorHeader = document.getElementById('contador-header-favoritos');
    if (contadorHeader) {
        contadorHeader.textContent = total;
    }

    const contadorPagina = document.getElementById('contador-pagina-favoritos');
    if (contadorPagina) {
        contadorPagina.textContent = total === 1
            ? '1 peça salva esperando por você.'
            : `${total} peças salvas esperando por você.`;
    }
}

// Deixa os corações marcados nas páginas de catálogo/estilos
function sincronizarBotoesFavoritos() {
    const favoritos = obterFavoritos();
    const ids = favoritos.map(item => String(item.id));

    document.querySelectorAll('.icone-favorito').forEach(botao => {
        const id = String(botao.dataset.id);
        const favoritado = ids.includes(id);
        const icone = botao.querySelector('[data-favorito-icone]');

        botao.classList.toggle('favoritado', favoritado);
        if (icone) {
            icone.textContent = favoritado ? '♥' : '♡';
        } else {
            botao.textContent = favoritado ? '♥' : '♡';
        }
        botao.setAttribute('aria-pressed', String(favoritado));
        botao.setAttribute('aria-label', favoritado ? 'Remover dos favoritos' : 'Adicionar aos favoritos');
    });
}

// Monta os cards na tela /produtos/favoritos
function renderizarTelaFavoritos() {
    const grade = document.getElementById('grade-favoritos');
    const vazio = document.getElementById('favoritos-vazio');

    if (!grade) return; // Só executa na página de favoritos

    const favoritos = obterFavoritos();

    if (favoritos.length === 0) {
        grade.innerHTML = '';
        vazio.style.display = 'block';
        return;
    }

    vazio.style.display = 'none';

    grade.innerHTML = favoritos.map(item => `
        <article class="cartao-produto">
            <div class="produto-imagem">
                ${item.imagem
            ? `<img src="${item.imagem}" alt="${item.nome}">`
            : `<div class="imagem-indisponivel">Imagem indisponível</div>`
        }

                <span class="selo-produto">PEÇA ÚNICA</span>

                <button type="button"
                    class="icone-favorito favoritado"
                    data-id="${item.id}"
                    aria-label="Remover dos favoritos"
                    aria-pressed="true"
                    title="Remover dos favoritos">
                    ♥
                </button>
            </div>

            <div class="produto-informacoes">
                <span class="produto-categoria">${item.categoria || 'Garimpo'}</span>
                <h3>${item.nome}</h3>
                <p>${item.descricao || ''}</p>
                <span class="produto-tamanho">Tamanho: ${item.tamanho}</span>

                <div class="produto-rodape">
                    <strong>R$ ${Number(item.preco).toFixed(2).replace('.', ',')}</strong>
                    <a href="/produtos/${item.id}">VER PEÇA →</a>
                </div>

                <form action="/carrinho/adicionar/${item.id}" method="POST" style="margin-top: 14px;">
                    <button type="submit" class="btn-favorito-sacola">+ ADICIONAR À SACOLA</button>
                </form>
            </div>
        </article>
    `).join('');
}

// Clique no botão de coração em qualquer tela
document.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.icone-favorito');
    if (!botao) return;

    if (document.body.dataset.cliente !== 'true') {
        const destino = encodeURIComponent(window.location.pathname + window.location.search);
        window.location.href = `/login?returnTo=${destino}`;
        return;
    }

    const id = String(botao.dataset.id);
    let favoritos = obterFavoritos();
    const index = favoritos.findIndex(item => String(item.id) === id);

    if (index > -1) {
        // Remove dos favoritos e diminui contador
        favoritos.splice(index, 1);
    } else {
        // Adiciona aos favoritos e aumenta contador
        favoritos.push({
            id,
            nome: botao.dataset.nome,
            descricao: botao.dataset.descricao,
            preco: botao.dataset.preco,
            tamanho: botao.dataset.tamanho,
            categoria: botao.dataset.categoria,
            imagem: botao.dataset.imagem
        });
    }

    salvarFavoritos(favoritos);
    sincronizarBotoesFavoritos();
    atualizarContadoresFavoritos();
    renderizarTelaFavoritos();
});

// Inicializa ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    // Remove a chave antiga compartilhada por todas as contas.
    localStorage.removeItem(PREFIXO_FAVORITOS);
    sincronizarBotoesFavoritos();
    atualizarContadoresFavoritos();
    renderizarTelaFavoritos();
});

window.addEventListener('pageshow', () => {
    sincronizarBotoesFavoritos();
    atualizarContadoresFavoritos();
    renderizarTelaFavoritos();
});