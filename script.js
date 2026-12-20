
/* =====================================
   INICIALIZAÇÃO DAS ABAS
===================================== */

function iniciarAbas() {

    document.querySelectorAll('.tab-container').forEach(container => {

        if (!container.hasAttribute('data-initialized')) {

            const uniqueId = Math.floor(Math.random() * 100000);
            const tabs = container.querySelectorAll('.tab-buttons label');
            const contents = container.querySelectorAll('.tab-content');

            if (!tabs.length || !contents.length) return;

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

                    const conteudo = container.querySelector(
                        `.tab-content[data-content="${tab.getAttribute('data-tab')}"]`
                    );

                    if (conteudo) conteudo.classList.add('active');

                    tab.style.borderBottom = "3px solid var(--cor-grupo)";

                });

            });

            tabs[0].click();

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


/* =====================================
   CÁLCULO DOS LANÇAMENTOS
===================================== */

function calcularLancamento(item, unidade, somarLinhas = true) {

    const linhas = item.textContent.trim().split(/\r?\n/);

    let total = 0;
    let encontrouValores = false;

    // Soma os valores individuais, quando aplicável.

    if (somarLinhas) {

        linhas.slice(1).forEach(linha => {

            const correspondencia = linha.match(
                new RegExp("^\\s*([+-]?\\d+)\\s*" + unidade + "\\b", "i")
            );

            if (correspondencia) {

                total += Number(correspondencia[1]);
                encontrouValores = true;

            }

        });

    }

    // Atualiza o cabeçalho quando existem valores individuais.

    if (encontrouValores) {

        const primeiroTexto = Array.from(item.childNodes).find(
            node => node.nodeType === Node.TEXT_NODE
        );

        if (primeiroTexto) {

            const regex = new RegExp(
                "^(\\s*\\d{2}\\.\\d{2}\\.\\d{2}\\s*[—-]\\s*)[+-]?\\d+\\s*" + unidade + "\\b",
                "i"
            );

            primeiroTexto.nodeValue = primeiroTexto.nodeValue.replace(
                regex,
                (match, inicio) => {

                    const formatado = total > 0
                        ? `+${total}`
                        : `${total}`;

                    return inicio + formatado + " " + unidade;

                }
            );

        }

        return total;

    }

    // Se não houver valores individuais, lê o cabeçalho.

    const cabecalho = linhas[0].match(
        new RegExp(
            "^\\s*\\d{2}\\.\\d{2}\\.\\d{2}\\s*[—-]\\s*([+-]?\\d+)\\s*" + unidade + "\\b",
            "i"
        )
    );

    if (cabecalho) {
        return Number(cabecalho[1]);
    }

    return 0;

}


/* =====================================
   CÁLCULO AUTOMÁTICO DOS RECURSOS
===================================== */

function calcularRecursos() {

    document.querySelectorAll('.controle-recurso').forEach(recurso => {

        let disponivel = Number(recurso.dataset.inicial) || 0;
        let gasto = 0;

        const tipoRecurso = (
            recurso.dataset.recurso ||
            recurso.dataset.categoria ||
            ''
        ).toLowerCase();

        recurso.querySelectorAll('.lancamento').forEach(item => {

            let valor = 0;

            if (item.hasAttribute('data-valor')) {

                valor = Number(item.dataset.valor) || 0;

            } else if (tipoRecurso === 'pa') {

                valor = calcularLancamento(item, 'PA');

            } else if (tipoRecurso === 'ph') {

                valor = calcularLancamento(item, 'PH');

                       } else if (tipoRecurso === 'niveis') {

                valor = calcularLancamento(item, 'nv', false);

            } else if (
                tipoRecurso === 'compras' ||
                tipoRecurso === 'tratamentos' ||
                tipoRecurso === 'oficiais'
            ) {

                valor = calcularLancamento(item, 'G');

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

        const elementoDisponivel = recurso.querySelector('[data-total="disponivel"]');
        const elementoGasto = recurso.querySelector('[data-total="gasto"]');
        const elementoSaldo = recurso.querySelector('[data-total="saldo"]');

        if (elementoDisponivel) {
            elementoDisponivel.textContent = disponivel;
        }

        if (elementoGasto) {
            elementoGasto.textContent = gasto > 0 ? -gasto : 0;
        }

        if (elementoSaldo) {
            elementoSaldo.textContent = saldo;
        }

    });


    /* =====================================
       TOTAL GERAL DE OURO
    ===================================== */

    let ouroDisponivel = 0;
    let ouroGasto = 0;

    document.querySelectorAll('.controle-recurso[data-categoria]').forEach(recurso => {

        ouroDisponivel += Number(
            recurso.querySelector('[data-total="disponivel"]')?.textContent
        ) || 0;

        ouroGasto += Math.abs(Number(
            recurso.querySelector('[data-total="gasto"]')?.textContent
        )) || 0;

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


/* =====================================
   INICIALIZAÇÃO DO CÁLCULO
===================================== */

if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', calcularRecursos);

} else {

    calcularRecursos();

}

setInterval(calcularRecursos, 1000);
