import { richiestaAPI, jsonOptions } from './data.js';

// Stato condiviso da tutti i componenti che lo importano. null = visitatore non autenticato.
export const auth = Vue.reactive({ utente: null });

export async function login(email, password) {
    auth.utente = await richiestaAPI('auth/login', jsonOptions('POST', { email, password }));
}

export async function registra(dati) {
    auth.utente = await richiestaAPI('auth/register', jsonOptions('POST', dati));
}

export async function logout() {
    await richiestaAPI('auth/logout', { method: 'POST' });   // prima il successo...
    auth.utente = null;                                      // ...poi azzero lo stato
}

// Dopo un refresh lo stato JavaScript si perde ma il cookie di sessione puo' essere ancora valido.
export async function ripristinaSessione() {
    auth.utente = await richiestaAPI('auth/me');
}