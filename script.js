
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
