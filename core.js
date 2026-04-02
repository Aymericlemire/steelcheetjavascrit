// Core: filtres, recherche, copy, try-it et démos (hors Atelier JS)

// Filter by category
let currentCategory = 'all';

function filterCategory(category) {
    currentCategory = category;
    const categories = document.querySelectorAll('.category');
    const buttons = document.querySelectorAll('.nav-btn');

    // Update buttons
    buttons.forEach(btn => {
        btn.classList.toggle('active', btn.dataset.category === category);
    });

    // Show/hide categories
    categories.forEach(cat => {
        const catName = cat.dataset.category;
        if (category === 'all' || catName === category) {
            cat.classList.remove('hidden');
        } else {
            cat.classList.add('hidden');
        }
    });
}

// Search functionality
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.toLowerCase();
        const cards = document.querySelectorAll('.code-card');

        if (query === '') {
            // Reset to category view
            cards.forEach(card => {
                card.style.display = '';
            });
            filterCategory(currentCategory);
            return;
        }

        // Show all categories
        document.querySelectorAll('.category').forEach(cat => {
            cat.classList.remove('hidden');
        });

        // Filter cards
        cards.forEach(card => {
            const title = card.querySelector('.code-card-title').textContent.toLowerCase();
            const description = card.querySelector('.code-description').textContent.toLowerCase();
            const code = card.querySelector('pre').textContent.toLowerCase();

            if (title.includes(query) || description.includes(query) || code.includes(query)) {
                card.style.display = 'block';
            } else {
                card.style.display = 'none';
            }
        });
    });
}

// Copy code functionality
function copyCode(button) {
    const card = button.closest('.code-card');
    const code = card.querySelector('pre').textContent;

    navigator.clipboard.writeText(code).then(() => {
        const originalText = button.textContent;
        button.textContent = '✓ Copié!';
        button.style.background = 'var(--accent-green)';
        button.style.color = 'var(--bg-primary)';
        button.style.borderColor = 'var(--accent-green)';

        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = 'transparent';
            button.style.color = 'var(--accent-cyan)';
            button.style.borderColor = 'var(--accent-cyan)';
        }, 2000);
    });
}

// Try it - map() demo
function tryMap() {
    const input = document.getElementById('mapInput').value;
    const numbers = input.split(',').map(n => parseFloat(n.trim()));
    const doubled = numbers.map(n => n * 2);

    document.getElementById('mapResult').innerHTML = `
        <strong>Original:</strong> [${numbers.join(', ')}]<br>
        <strong>Doublé:</strong> [${doubled.join(', ')}]
    `;
}

// Advanced mode toggle (affiche/masque “cas réels”)
const advancedModeToggle = document.getElementById('advancedModeToggle');
if (advancedModeToggle) {
    const apply = () => {
        document.body.classList.toggle('advanced-mode-off', !advancedModeToggle.checked);
    };
    advancedModeToggle.addEventListener('change', apply);
    apply();
}

// Try it - RegExp demo
function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => {
        switch (ch) {
            case '&': return '&amp;';
            case '<': return '&lt;';
            case '>': return '&gt;';
            case '"': return '&quot;';
            case "'": return '&#39;';
            default: return ch;
        }
    });
}

function tryRegex() {
    const text = document.getElementById('regexText').value;
    const pattern = document.getElementById('regexPattern').value;
    const flagsInput = document.getElementById('regexFlags').value || '';

    const resultEl = document.getElementById('regexResult');
    if (!resultEl) return;
    resultEl.textContent = '...';

    try {
        // matchAll() itère mieux avec le flag global (g)
        let flags = flagsInput;
        if (!flags.includes('g')) flags += 'g';

        const re = new RegExp(pattern, flags);
        const matches = [...text.matchAll(re)].map(m => ({
            match: m[0],
            index: m.index,
            groups: m.groups ? m.groups : undefined
        }));

        resultEl.innerHTML = `
            <strong>Pattern :</strong> <code>${escapeHtml(pattern)}</code><br>
            <strong>Flags :</strong> <code>${escapeHtml(flags)}</code><br>
            <strong>Match(s) :</strong> ${matches.length}<br>
        `;

        const pre = document.createElement('pre');
        pre.style.marginTop = '10px';
        pre.style.whiteSpace = 'pre-wrap';
        pre.textContent = JSON.stringify(matches, null, 2);
        resultEl.appendChild(pre);
    } catch (err) {
        resultEl.innerHTML = `<span style="color: var(--accent-magenta); font-weight: 700;">Erreur regex :</span> ${escapeHtml(err.message)}`;
    }
}

// Try it - Promise.all simulation (sans réseau)
async function tryPromiseAllSim() {
    const delaysRaw = document.getElementById('promiseDelays').value;
    const failIndexRaw = document.getElementById('promiseFailIndex').value;
    const resultEl = document.getElementById('promiseAllResult');

    const delays = delaysRaw.split(',').map(s => parseInt(s.trim(), 10)).filter(n => Number.isFinite(n));
    const failIndex = parseInt(failIndexRaw, 10);

    if (delays.length === 0) {
        resultEl.innerHTML = `<span style="color: var(--accent-magenta); font-weight: 700;">Erreur :</span> Delays invalides.`;
        return;
    }

    if (!Number.isFinite(failIndex)) {
        resultEl.innerHTML = `<span style="color: var(--accent-magenta); font-weight: 700;">Erreur :</span> Index invalide.`;
        return;
    }

    resultEl.textContent = '...';

    const promises = delays.map((d, i) => new Promise((resolve, reject) => {
        setTimeout(() => {
            if (i === failIndex) {
                reject(new Error(`Tâche ${i} échoue (délai ${d}ms)`));
            } else {
                resolve(`Tâche ${i} OK (délai ${d}ms)`);
            }
        }, d);
    }));

    try {
        const settled = await Promise.allSettled(promises);
        const allOutput = await Promise.all(promises);

        resultEl.innerHTML = `<strong>Promise.allSettled :</strong><br>`;
        const pre1 = document.createElement('pre');
        pre1.style.marginTop = '10px';
        pre1.style.whiteSpace = 'pre-wrap';
        pre1.textContent = JSON.stringify(settled, null, 2);
        resultEl.appendChild(pre1);

        const label = document.createElement('div');
        label.innerHTML = `<strong style="display:block; margin-top:14px;">Promise.all :</strong> OK`;
        resultEl.appendChild(label);

        const pre2 = document.createElement('pre');
        pre2.style.marginTop = '10px';
        pre2.style.whiteSpace = 'pre-wrap';
        pre2.textContent = JSON.stringify(allOutput, null, 2);
        resultEl.appendChild(pre2);
    } catch (err) {
        const settled = await Promise.allSettled(promises);
        resultEl.innerHTML = `<strong>Promise.allSettled :</strong><br>`;
        const pre1 = document.createElement('pre');
        pre1.style.marginTop = '10px';
        pre1.style.whiteSpace = 'pre-wrap';
        pre1.textContent = JSON.stringify(settled, null, 2);
        resultEl.appendChild(pre1);

        const label = document.createElement('div');
        label.innerHTML = `<strong style="display:block; margin-top:14px;">Promise.all :</strong> <span style="color: var(--accent-magenta); font-weight: 700;">REJET</span><br>`;
        resultEl.appendChild(label);

        const pre2 = document.createElement('pre');
        pre2.style.marginTop = '10px';
        pre2.style.whiteSpace = 'pre-wrap';
        pre2.textContent = err.message;
        resultEl.appendChild(pre2);
    }
}

// Try it - Debounce demo
function debounceRuntime(fn, getWait) {
    let t;
    return (...args) => {
        clearTimeout(t);
        const wait = Number(getWait());
        t = setTimeout(() => fn(...args), Number.isFinite(wait) ? wait : 300);
    };
}

let debounceDemoToken = 0;
let debounceImmediateCalls = 0;
let debounceCalls = 0;
let debounceHandler = null;

function resetDebounceDemo() {
    debounceDemoToken++;
    debounceImmediateCalls = 0;
    debounceCalls = 0;

    const resultEl = document.getElementById('debounceResult');
    if (resultEl) {
        resultEl.textContent = `Immédiat: 0 | Debounced: 0`;
    }
}

(function initDebounceDemo() {
    const inputEl = document.getElementById('debounceInput');
    const delayEl = document.getElementById('debounceDelayInput');
    const resultEl = document.getElementById('debounceResult');
    if (!inputEl || !delayEl || !resultEl) return;

    const getWait = () => delayEl.value;

    debounceHandler = debounceRuntime((value, token) => {
        if (token !== debounceDemoToken) return; // ignore un ancien timer après reset
        debounceCalls++;
        resultEl.textContent =
            `Immédiat: ${debounceImmediateCalls} | Debounced: ${debounceCalls}\nDernière valeur debounced: ${value}`;
    }, getWait);

    inputEl.addEventListener('input', () => {
        debounceImmediateCalls++;
        // On montre immédiatement le compteur (sans attendre le debounce)
        resultEl.textContent = `Immédiat: ${debounceImmediateCalls} | Debounced: ${debounceCalls}`;
        debounceHandler(inputEl.value, debounceDemoToken);
    });

    resetDebounceDemo();
})();

// Try it - asyncPool simulation
async function tryAsyncPoolSim() {
    const tasksCountEl = document.getElementById('poolTasks');
    const poolLimitEl = document.getElementById('poolLimit');
    const minDelayEl = document.getElementById('poolMinDelay');
    const maxDelayEl = document.getElementById('poolMaxDelay');
    const resultEl = document.getElementById('asyncPoolResult');

    if (!tasksCountEl || !poolLimitEl || !minDelayEl || !maxDelayEl || !resultEl) return;

    const tasksCount = parseInt(tasksCountEl.value, 10);
    const poolLimit = parseInt(poolLimitEl.value, 10);
    const minDelay = parseInt(minDelayEl.value, 10);
    const maxDelay = parseInt(maxDelayEl.value, 10);

    if (![tasksCount, poolLimit, minDelay, maxDelay].every(Number.isFinite) || tasksCount < 1 || poolLimit < 1) {
        resultEl.textContent = 'Erreur : valeurs invalides (tasks/poolLimit/minDelay/maxDelay).';
        return;
    }
    if (minDelay > maxDelay) {
        resultEl.textContent = 'Erreur : minDelay > maxDelay.';
        return;
    }

    resultEl.textContent = 'Simulation en cours...';

    async function asyncPool(poolLimitInner, array, iteratorFn) {
        const ret = [];
        const executing = [];

        for (const item of array) {
            const p = Promise.resolve().then(() => iteratorFn(item));
            ret.push(p);

            if (poolLimitInner <= array.length) {
                const e = p.finally(() => {
                    const idx = executing.indexOf(e);
                    if (idx >= 0) executing.splice(idx, 1);
                });
                executing.push(e);
                if (executing.length >= poolLimitInner) {
                    await Promise.race(executing);
                }
            }
        }

        return Promise.all(ret);
    }

    const tasks = Array.from({ length: tasksCount }, (_, i) => i);
    const doneInOrder = [];

    const rndDelay = () => {
        const a = minDelay;
        const b = maxDelay;
        return a + Math.floor(Math.random() * (b - a + 1));
    };

    const results = await asyncPool(poolLimit, tasks, async (id) => {
        const delay = rndDelay();
        await new Promise(resolve => setTimeout(resolve, delay));
        doneInOrder.push({ id, delay });
        return { id, delay };
    });

    const completionLines = doneInOrder.map((x, idx) => `${idx + 1}. tâche ${x.id} terminée (${x.delay}ms)`).join('\n');

    resultEl.textContent =
        `Ordre de terminaison (max concurrence = ${poolLimit})\n${completionLines}\n\nRésultats (dans l’ordre des tâches)\n${JSON.stringify(results, null, 2)}`;
}

