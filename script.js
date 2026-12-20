
function iniciarAbas() {
    document.querySelectorAll('.tab-container').forEach(container => {
        if (!container.hasAttribute('data-initialized')) {
            const uniqueId = Math.floor(Math.random() * 100000);

            const tabs = container.querySelectorAll('.tab-buttons label');
            const contents = container.querySelectorAll('.tab-content');

            tabs.forEach(tab => {
                const tabId = `${tab.getAttribute('data-tab')}-${uniqueId}`;
                tab.setAttribute('data-tab', tabId);
            });

            contents.forEach(content => {
                const contentId = `${content.getAttribute('data-content')}-${uniqueId}`;
                content.setAttribute('data-content', contentId);
            });

            tabs.forEach(tab => {
                tab.addEventListener('click', () => {
                    contents.forEach(content => {
                        content.classList.remove('active');
                    });

                    tabs.forEach(label => {
                        label.style.borderBottom = "thick solid #292929";
                    });

                    container.querySelector(
                        `.tab-content[data-content="${tab.getAttribute('data-tab')}"]`
                    ).classList.add('active');

                    tab.style.borderBottom = "3px solid var(--cor-grupo)";
                });
            });

            if (tabs.length > 0) {
                tabs[0].click();
            }

            container.setAttribute('data-initialized', 'true');
        }
    });

    console.log("Abas iniciadas ou reiniciadas!");
}

document.addEventListener("DOMContentLoaded", iniciarAbas);

const observerMadnezz = new MutationObserver(() => {
    iniciarAbas();
});

observerMadnezz.observe(document.body, {
    childList: true,
    subtree: true
});


/* CALCULO AUTOMATICO DE PA */

function calcularLancamentoPA(item) {

    const linhas = item.textContent.trim().split(/\r?\n/);

    let total = 0;
    let encontrouValores = false;

    // Procura valores individuais a partir da terceira linha.
    linhas.slice(2).forEach(linha => {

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


/* CALCULO GERAL DOS RECURSOS */

function calcularRecursos() {

    document.querySelectorAll('.controle-recurso').forEach(recurso => {

        let disponivel = Number(recurso.dataset.inicial) || 0;
        let gasto = 0;

        recurso.querySelectorAll('.lancamento').forEach(item => {

            let valor = 0;

            if (item.hasAttribute('data-valor')) {

                // Mantém os lançamentos antigos.
                valor = Number(item.dataset.valor) || 0;

            } else if (recurso.dataset.recurso === 'pa') {

                // Calcula automaticamente os lançamentos de PA.
                valor = calcularLancamentoPA(item);

            } else {

                return;
            }

            if (valor > 0) {
                disponivel += valor;
            } else {
                gasto += Math.abs(valor);
            }

        });

        const saldo = disponivel - gasto;

        const disponivelElemento = recurso.querySelector('[data-total="disponivel"]');
        const gastoElemento = recurso.querySelector('[data-total="gasto"]');
        const saldoElemento = recurso.querySelector('[data-total="saldo"]');

        if (disponivelElemento) {
            disponivelElemento.textContent = disponivel;
        }

        if (gastoElemento) {
            gastoElemento.textContent = gasto > 0 ? -gasto : 0;
        }

        if (saldoElemento) {
            saldoElemento.textContent = saldo;
        }

    });


    /* TOTAL GERAL DE OURO */

    let ouroDisponivel = 0;
    let ouroGasto = 0;

    document.querySelectorAll('.controle-recurso[data-categoria]').forEach(recurso => {

        const disponivel = recurso.querySelector('[data-total="disponivel"]');
        const gasto = recurso.querySelector('[data-total="gasto"]');

        if (disponivel) {
            ouroDisponivel += Number(disponivel.textContent) || 0;
        }

        if (gasto) {
            ouroGasto += Math.abs(Number(gasto.textContent)) || 0;
        }

    });

    const totalDisponivel = document.querySelector('[data-ouro-total="disponivel"]');
    const totalGasto = document.querySelector('[data-ouro-total="gasto"]');
    const totalSaldo = document.querySelector('[data-ouro-total="saldo"]');

    if (totalDisponivel) {
        totalDisponivel.textContent = ouroDisponivel;
    }

    if (totalGasto) {
        totalGasto.textContent = ouroGasto > 0 ? -ouroGasto : 0;
    }

    if (totalSaldo) {
        totalSaldo.textContent = ouroDisponivel - ouroGasto;
    }

}


/* INICIALIZACAO */

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', calcularRecursos);
} else {
    calcularRecursos();
}

setInterval(calcularRecursos, 1000);
