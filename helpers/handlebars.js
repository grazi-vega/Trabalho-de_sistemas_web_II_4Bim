module.exports = {
    formatarPreco(valor) {
        return Number(valor).toFixed(2).replace('.', ',');
    },
    formatarData(data) {
        if (!data) return '-';
        return new Date(data).toLocaleDateString('pt-BR');
    },
    eq(a, b) {
        return a === b;
    }
};
