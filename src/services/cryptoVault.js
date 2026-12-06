// Zero-Trust Web Crypto Vault (PBKDF2 + AES-GCM 256-bit) & 7-Second Offline Recovery DB
const DB_NAME = 'AetherZeroTrustDB_v2';
const DB_VERSION = 1;
const STORE_VAULT = 'vault';
const STORE_RECOVERY = 'offline_recovery';

function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_VAULT)) db.createObjectStore(STORE_VAULT);
      if (!db.objectStoreNames.contains(STORE_RECOVERY)) db.createObjectStore(STORE_RECOVERY);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function deriveKey(passphrase, salt) {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 150000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptAndStoreSecrets(passphrase, payloadObj) {
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const encoded = new TextEncoder().encode(JSON.stringify(payloadObj));
  const ciphertext = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, encoded);

  const record = {
    salt: Array.from(salt),
    iv: Array.from(iv),
    ciphertext: Array.from(new Uint8Array(ciphertext)),
    updatedAt: Date.now()
  };

  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VAULT, 'readwrite');
    tx.objectStore(STORE_VAULT).put(record, 'master_secrets');
    tx.oncomplete = () => resolve(true);
    tx.onerror = () => reject(tx.error);
  });
}

export async function decryptStoredSecrets(passphrase) {
  const db = await openDB();
  const record = await new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_VAULT, 'readonly');
    const req = tx.objectStore(STORE_VAULT).get('master_secrets');
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
  if (!record) return null;

  const salt = new Uint8Array(record.salt);
  const iv = new Uint8Array(record.iv);
  const ciphertext = new Uint8Array(record.ciphertext);
  const key = await deriveKey(passphrase, salt);
  const plainBuf = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  return JSON.parse(new TextDecoder().decode(plainBuf));
}

export async function hasVaultRecord() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_VAULT, 'readonly');
      const req = tx.objectStore(STORE_VAULT).get('master_secrets');
      req.onsuccess = () => resolve(Boolean(req.result));
      req.onerror = () => resolve(false);
    });
  } catch {
    return false;
  }
}

// 7-Second Local Offline Crash Buffer (IndexedDB + localStorage mirror)
export async function saveOfflineRecoverySnapshot(snapshot) {
  const payload = {
    ...snapshot,
    savedAt: Date.now()
  };
  try {
    localStorage.setItem('aether_7s_recovery_meta', JSON.stringify({ savedAt: payload.savedAt, fileCount: snapshot.files?.length || 0 }));
  } catch {}
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_RECOVERY, 'readwrite');
    tx.objectStore(STORE_RECOVERY).put(payload, 'latest_draft');
    tx.oncomplete = () => resolve(payload.savedAt);
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadOfflineRecoverySnapshot() {
  try {
    const db = await openDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_RECOVERY, 'readonly');
      const req = tx.objectStore(STORE_RECOVERY).get('latest_draft');
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}
