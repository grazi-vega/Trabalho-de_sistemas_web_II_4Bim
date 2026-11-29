document.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.icone-favorito');

    if (!botao) return;

    const favoritado = botao.classList.toggle('favoritado');

    botao.textContent = favoritado ? '♥' : '♡';

    botao.setAttribute('aria-pressed', favoritado);
});