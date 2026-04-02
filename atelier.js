// Atelier JS: exécute du code utilisateur sur les cartes du cheat sheet

function getCardsForLab() {
    const categories = document.querySelectorAll('.category[data-category]');
    const cards = [];

    categories.forEach(cat => {
        const category = cat.dataset.category;
        const cardEls = cat.querySelectorAll('.code-card');
        cardEls.forEach(cardEl => {
            const titleEl = cardEl.querySelector('.code-card-title');
            const descEl = cardEl.querySelector('.code-description');
            const preEl = cardEl.querySelector('pre');

            const title = titleEl ? titleEl.textContent.trim() : '(Sans titre)';
            const description = descEl ? descEl.textContent.trim() : '';
            const code = preEl ? preEl.textContent : '';

            cards.push({ title, category, description, code, element: cardEl });
        });
    });

    return cards;
}

function clearJsLab() {
    const out = document.getElementById('jsLabResult');
    if (out) out.textContent = '';
}

async function runJsLab() {
    const codeEl = document.getElementById('jsLabCode');
    const outEl = document.getElementById('jsLabResult');
    if (!codeEl || !outEl) return;

    outEl.textContent = 'Exécution...';

    const api = {
        cards: getCardsForLab(),
        findCards: (predicate) => getCardsForLab().filter(predicate),
        search: (query) => {
            const q = String(query).toLowerCase();
            return getCardsForLab().filter(c =>
                c.title.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q) ||
                (c.code || '').toLowerCase().includes(q)
            );
        }
    };

    const lines = [];
    const labConsole = {
        log: (...args) => lines.push(args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')),
        error: (...args) => lines.push(`Erreur: ${args.map(a => (typeof a === 'string' ? a : JSON.stringify(a))).join(' ')}`)
    };

    try {
        // Permet à l'utilisateur d'utiliser `return ...` dans le textarea.
        const wrapped = new Function('api', 'console', `"use strict";\n${codeEl.value}\n`);

        let result = wrapped(api, labConsole);
        if (result && typeof result.then === 'function') {
            result = await result;
        }

        const suffix = (result === undefined) ? '' : `\nRésultat:\n${typeof result === 'string' ? result : JSON.stringify(result, null, 2)}`;
        const logsText = lines.length ? lines.join('\n') : '(aucun log)';
        outEl.textContent = `Logs:\n${logsText}${suffix}`;
    } catch (err) {
        const msg = err && err.message ? err.message : String(err);
        outEl.textContent = `Erreur d’exécution: ${msg}`;
    }
}

