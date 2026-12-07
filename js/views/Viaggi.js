const CHIAVE_VIAGGI = 'unitrip_viaggi_creati';

// Recupera i viaggi creati e salvati nel browser
export function getViaggiCreati() {
    try {
        const dati = localStorage.getItem(CHIAVE_VIAGGI);
        return dati ? JSON.parse(dati) : [];
    } catch (errore) {
        console.error('Errore nel recupero dei viaggi:', errore);
        return [];
    }
}

// Salva un nuovo viaggio
export function salvaViaggio(viaggio) {
    const viaggi = getViaggiCreati();

    viaggi.push(viaggio);

    localStorage.setItem(
        CHIAVE_VIAGGI,
        JSON.stringify(viaggi)
    );
}

// Recupera un viaggio creato tramite ID
export function getViaggioCreato(id) {
    return getViaggiCreati().find(
        viaggio => String(viaggio.id) === String(id)
    );
}
