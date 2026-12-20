
function calcularLancamentoPA(item) {

    const linhas = item.textContent.trim().split(/\r?\n/);

    let total = 0;
    let encontrouValores = false;

    // Procura valores individuais a partir da segunda linha.
    linhas.slice(1).forEach(linha => {

        const correspondencia = linha.match(/^\s*([+-]?\d+)\s*PA\b/i);

        if (correspondencia) {
            total += Number(correspondencia[1]);
            encontrouValores = true;
        }

    });

    // Se encontrou valores individuais, atualiza o cabeçalho.
    if (encontrouValores) {

        const primeiroTexto = Array.from(item.childNodes).find(
            node => node.nodeType === Node.TEXT_NODE
        );

        if (primeiroTexto) {
            primeiroTexto.nodeValue = primeiroTexto.nodeValue.replace(
                /^(\s*\d{2}\.\d{2}\.\d{2}\s*[—-]\s*)[+-]?\d+\s*PA\b/i,
                (match, inicio) => {
                    const valorFormatado = total > 0
                        ? `+${total} PA`
                        : `${total} PA`;

                    return inicio + valorFormatado;
                }
            );
        }

        return total;
    }

    // Se não existem valores individuais,
    // reconhece o total informado na primeira linha.
    const cabecalho = linhas[0].match(
        /^\s*\d{2}\.\d{2}\.\d{2}\s*[—-]\s*([+-]?\d+)\s*PA\b/i
    );

    if (cabecalho) {
        return Number(cabecalho[1]);
    }

    return 0;
}
