// Unico punto di accesso alle API: gestione degli errori centralizzata.
export async function richiestaAPI(path, options = {}) {
    const risposta = await fetch('./api/' + path, { cache: 'no-store', ...options });

    if (risposta.status === 204) return null;            // 204 non ha body JSON

    let dati = null;
    try {
        dati = await risposta.json();
    } catch (e) {
        // risposta non JSON: gestita sotto con un messaggio generico
    }

    if (!risposta.ok) {                                  // fetch NON lancia errori per 4xx/5xx
        const errore = new Error((dati && dati.errore) || 'Errore HTTP: ' + risposta.status);
        errore.status = risposta.status;
        errore.campi = (dati && dati.campi) || null;     // errori per campo, es. { email: '...' }
        throw errore;
    }
    return dati;
}

// Opzioni per POST/PUT con body JSON
export function jsonOptions(method, body) {
    return {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
    };
}

export function caricaViaggi() {
    return richiestaAPI('viaggi');
}

export function caricaViaggio(id) {
    return richiestaAPI('viaggi/' + id);
}

export function caricaCategorie() {
    return richiestaAPI('categorie');
}