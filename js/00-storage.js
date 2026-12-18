
// Camada de armazenamento 0.9.1 — funciona no GitHub Pages, sem servidor.
// O JSON permanece idêntico ao da 0.9.0; imagens da campanha continuam
// no estado exportável, enquanto o estado é salvo inteiro no IndexedDB.
'use strict';
const AUTOSAVE_INTERVAL_MS = 5 * 60 * 1000;

function showLastCampaignSave(savedAt) {
    const indicator = document.getElementById('lastCampaignSave');
    if (!indicator || !Number.isFinite(savedAt) || savedAt <= 0) return;
    const date = new Date(savedAt);
    if (Number.isNaN(date.getTime())) return;
    indicator.dateTime = date.toISOString();
    indicator.title = date.toLocaleString('pt-BR');
    indicator.textContent = 'Último save: ' + date.toLocaleTimeString('pt-BR', {
        hour: '2-digit', minute: '2-digit'
    });
    indicator.hidden = false;
}

function readCampaignSaveTimestamp(loaded) {
    if (!loaded) return loaded;
    showLastCampaignSave(loaded.localSavedAt);
    delete loaded.localSavedAt;
    return loaded;
}
function createBregathyelStore(legacyKey) {
    const store = {
        key: legacyKey, blocked: false, backend: 'pending', db: null,
        ready: false, pending: null, writing: null, lastError: null,
        async init() {
            let legacyRaw = null;
            try { legacyRaw = localStorage.getItem(this.key); }
            catch (err) { /* acesso a storage pode estar desativado */ }
            let fallback = null;
            if (legacyRaw) {
                try {
                    fallback = JSON.parse(legacyRaw);
                    if (!fallback || typeof fallback !== 'object' ||
                        (!Array.isArray(fallback.characters) && !fallback.character))
                        throw new Error('Formato inválido');
                } catch (err) { this.blocked = true; fallback = null; }
            }
            try {
                this.db = await this.openDatabase();
                this.backend = 'indexedDB';
                const stored = await this.readDB();
                if (stored !== undefined) {
                    let parsed;
                    try {
                        parsed = JSON.parse(stored);
                        if (!parsed || typeof parsed !== 'object' ||
                            (!Array.isArray(parsed.characters) && !parsed.character)) throw Error('Dados inválidos');
                    } catch (err) { throw Error('O banco existente contém dados inválidos. A versão antiga foi preservada.'); }
                    this.blocked = false;
                    this.ready = true;
                    return readCampaignSaveTimestamp(parsed);
                }
                if (fallback && !this.blocked) {
                    await this.writeDB(legacyRaw); // só considerar migrado após confirmação
                }
                this.ready = true;
                return readCampaignSaveTimestamp(fallback);
            } catch (err) {
                if (this.db) {
                    this.db.close(); this.db = null;
                    // Não sobrescrever uma base existente e possivelmente corrompida.
                    throw err;
                }
                // O navegador pode não fornecer IndexedDB (privacidade, file:// etc).
                this.backend = 'localStorage';
                this.ready = true;
                return readCampaignSaveTimestamp(fallback);
            }
        },
        openDatabase() {
            return new Promise((resolve, reject) => {
                if (!('indexedDB' in window)) return reject(Error('IndexedDB não disponível'));
                let request;
                try { request = indexedDB.open(this.key, 1); }
                catch (err) { return reject(err); }
                request.onupgradeneeded = () => {
                    const db = request.result;
                    if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
                };
                request.onsuccess = () => resolve(request.result);
                request.onerror = () => reject(request.error || Error('Não foi possível abrir IndexedDB'));
                request.onblocked = () => reject(Error('Feche outras abas do aplicativo e recarregue.'));
            });
        },
        readDB() {
            return new Promise((resolve, reject) => {
                const tx = this.db.transaction('kv', 'readonly');
                const req = tx.objectStore('kv').get('campaign');
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error || Error('Erro ao ler campanha'));
            });
        },
        writeDB(raw) {
            return new Promise((resolve, reject) => {
                const tx = this.db.transaction('kv', 'readwrite');
                tx.objectStore('kv').put(raw, 'campaign');
                tx.oncomplete = () => resolve();
                tx.onerror = () => reject(tx.error || Error('Falha no IndexedDB'));
                tx.onabort = () => reject(tx.error || Error('Gravação interrompida'));
            });
        },
        startAutosave() {
            window.setInterval(async () => {
                if (!this.ready || this.blocked || this.writing) return;
                try {
                    await this.save();
                } catch (err) {
                    if (this.lastError !== err) this.reportSaveError(err);
                }
            }, AUTOSAVE_INTERVAL_MS);
        },
        reportSaveError(err) {
            this.lastError = err;
            const status = document.getElementById('storageStatus');
            if (status) { status.hidden = false; status.textContent = 'Erro ao salvar — exporte um backup'; }
            if (typeof toast === 'function') toast('Falha ao salvar no dispositivo. Exporte um backup antes de fechar a página.');
        },
        confirmSave(savedAt) {
            if (this.lastError) {
                const status = document.getElementById('storageStatus');
                if (status) status.hidden = true;
            }
            this.lastError = null;
            showLastCampaignSave(savedAt);
        },
        save() {
            if (this.blocked || !this.ready) throw Error('Dados protegidos ou ainda não carregados.');
            const savedAt = Date.now();
            const snapshot = packState({ ...state, localSavedAt: savedAt });
            if (this.backend === 'localStorage') {
                localStorage.setItem(this.key, snapshot);
                this.confirmSave(savedAt);
                return Promise.resolve();
            }
            this.pending = { snapshot, savedAt }; // coalescer alterações feitas durante a mesma gravação
            if (!this.writing) {
                this.writing = Promise.resolve().then(async () => {
                    while (this.pending !== null) {
                        const pending = this.pending;
                        this.pending = null;
                        await this.writeDB(pending.snapshot);
                        this.confirmSave(pending.savedAt);
                    }
                }).catch(err => {
                    this.pending = null;
                    this.reportSaveError(err);
                    throw err;
                }).finally(() => {
                    this.writing = null;
                    if (this.pending !== null && this.ready && !this.blocked) {
                        try { this.save(); } catch (err) { this.lastError = err; }
                    }
                });
                this.writing.catch(() => {}); // callbacks antigos ainda chamam save sem await
            }
            return this.writing;
        },
        async flush() {
            const task = this.save();
            await task;
            if (this.lastError) throw this.lastError;
            return true;
        }
    };
    return store;
}

// Somente caminhos gerados na distribuição oficial podem ser tratados como arte fixa.
const BREG_ASSET_RE = /^assets\/images\/(?:[a-f0-9]{24}\.(?:png|webp|jpe?g|svg)|v108_saco_(?:pequeno|medio|grande)_inteiro\.png)$/;
function isBundledAsset(src) { return typeof src === 'string' && src.startsWith('assets/images/') && localFiles.has(src); }
const bregAssetCache = new Map();
async function embedBundledAssets(jsonString) {
    const paths = [...new Set(jsonString.match(/assets\/(?:images|audio)\/[a-f0-9]{24}\.[a-z0-9]+/g) || [])];
    let result = jsonString;
    for (const path of paths) {
        let uri = bregAssetCache.get(path);
        if (!uri) {
            const res = await fetch(localArt(path));
            if (!res.ok) throw new Error('Arte indisponível: ' + path);
            const blob = await res.blob();
            uri = await new Promise((resolve, reject) => {
                const r = new FileReader();
                r.onload = () => resolve(r.result);
                r.onerror = () => reject(Error('Falha ao ler arte'));
                r.readAsDataURL(blob);
            });
            bregAssetCache.set(path, uri);
        }
        result = result.split(path).join(uri);
    }
    return result;
}

