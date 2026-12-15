import type { ChatSession, DiagnosisReport, FarmKhataEntry } from "@/lib/types";

const IDB_NAME = "smartagri_local_db";
const IDB_VERSION = 2;
const STORE_CHATS = "chat_sessions";
const STORE_SCANS = "leaf_scans";
const STORE_KHATA = "farm_khata_entries";

const LS_CHATS_PREFIX = "agrismart_chat_sessions_v1_";
const LS_SCANS_PREFIX = "agrismart_scan_history_v1_";
const LS_KHATA_PREFIX = "agrismart_farm_khata_v1_";

interface StoredChatEntry {
  key: string; // `${userId}:${id}`
  userId: string;
  session: ChatSession;
}

interface StoredScanEntry {
  key: string; // `${userId}:${id}`
  userId: string;
  scan: DiagnosisReport;
}

interface StoredKhataEntry {
  key: string; // `${userId}:${id}`
  userId: string;
  entry: FarmKhataEntry;
}

function openDatabase(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) {
    return Promise.resolve(null);
  }

  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE_CHATS)) {
          const chatStore = db.createObjectStore(STORE_CHATS, {
            keyPath: "key",
          });
          chatStore.createIndex("by_user", "userId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_SCANS)) {
          const scanStore = db.createObjectStore(STORE_SCANS, {
            keyPath: "key",
          });
          scanStore.createIndex("by_user", "userId", { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_KHATA)) {
          const khataStore = db.createObjectStore(STORE_KHATA, {
            keyPath: "key",
          });
          khataStore.createIndex("by_user", "userId", { unique: false });
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function readLocalStorageJson<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as T[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function loadLocalChatSessions(
  userId: string
): Promise<ChatSession[]> {
  if (!userId) return [];
  const lsFallback = readLocalStorageJson<ChatSession>(
    `${LS_CHATS_PREFIX}${userId}`
  );
  const db = await openDatabase();
  if (!db) return lsFallback;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_CHATS, "readonly");
      const store = tx.objectStore(STORE_CHATS);
      const index = store.index("by_user");
      const req = index.getAll(userId);
      req.onsuccess = () => {
        const rows = (req.result ?? []) as StoredChatEntry[];
        const sessions = rows.map((r) => r.session).filter(Boolean);
        resolve(sessions.length > 0 ? sessions : lsFallback);
      };
      req.onerror = () => resolve(lsFallback);
    } catch {
      resolve(lsFallback);
    }
  });
}

export async function saveLocalChatSessions(
  userId: string,
  sessions: ChatSession[]
): Promise<void> {
  if (!userId || typeof window === "undefined") return;

  const trimmed = sessions.slice(0, 40);
  try {
    window.localStorage.setItem(
      `${LS_CHATS_PREFIX}${userId}`,
      JSON.stringify(trimmed)
    );
  } catch {
    // Ignore localStorage quota limits; IndexedDB holds full capacity
  }

  const db = await openDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_CHATS, "readwrite");
      const store = tx.objectStore(STORE_CHATS);
      const index = store.index("by_user");
      const cursorReq = index.openCursor(userId);
      const keepIds = new Set(trimmed.map((s) => `${userId}:${s.id}`));

      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          const entry = cursor.value as StoredChatEntry;
          if (!keepIds.has(entry.key)) {
            cursor.delete();
          }
          cursor.continue();
        } else {
          for (const session of trimmed) {
            store.put({
              key: `${userId}:${session.id}`,
              userId,
              session,
            } satisfies StoredChatEntry);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadLocalLeafScans(
  userId: string
): Promise<DiagnosisReport[]> {
  if (!userId) return [];
  const lsFallback = readLocalStorageJson<DiagnosisReport>(
    `${LS_SCANS_PREFIX}${userId}`
  );
  const db = await openDatabase();
  if (!db) return lsFallback;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_SCANS, "readonly");
      const store = tx.objectStore(STORE_SCANS);
      const index = store.index("by_user");
      const req = index.getAll(userId);
      req.onsuccess = () => {
        const rows = (req.result ?? []) as StoredScanEntry[];
        const scans = rows.map((r) => r.scan).filter(Boolean);
        resolve(scans.length > 0 ? scans : lsFallback);
      };
      req.onerror = () => resolve(lsFallback);
    } catch {
      resolve(lsFallback);
    }
  });
}

export async function saveLocalLeafScans(
  userId: string,
  scans: DiagnosisReport[]
): Promise<void> {
  if (!userId || typeof window === "undefined") return;

  const trimmed = scans.slice(0, 40);
  // Write metadata-safe compact copy to localStorage (avoids 5 MB QuotaExceededError)
  try {
    const compact = trimmed.slice(0, 20).map((s) => ({
      ...s,
      imageDataUrl: s.imageDataUrl.startsWith("data:")
        ? s.thumbnailUrl && !s.thumbnailUrl.startsWith("data:")
          ? s.thumbnailUrl
          : ""
        : s.imageDataUrl,
      thumbnailUrl:
        s.thumbnailUrl && s.thumbnailUrl.length < 75000 ? s.thumbnailUrl : "",
    }));
    window.localStorage.setItem(
      `${LS_SCANS_PREFIX}${userId}`,
      JSON.stringify(compact)
    );
  } catch {
    // Ignore localStorage quota exceeded; IndexedDB persists full images safely
  }

  const db = await openDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_SCANS, "readwrite");
      const store = tx.objectStore(STORE_SCANS);
      const index = store.index("by_user");
      const cursorReq = index.openCursor(userId);
      const keepIds = new Set(trimmed.map((s) => `${userId}:${s.id}`));

      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          const entry = cursor.value as StoredScanEntry;
          if (!keepIds.has(entry.key)) {
            cursor.delete();
          }
          cursor.continue();
        } else {
          for (const scan of trimmed) {
            store.put({
              key: `${userId}:${scan.id}`,
              userId,
              scan,
            } satisfies StoredScanEntry);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function loadLocalKhataEntries(
  userId: string
): Promise<FarmKhataEntry[]> {
  if (!userId) return [];
  const lsFallback = readLocalStorageJson<FarmKhataEntry>(
    `${LS_KHATA_PREFIX}${userId}`
  );
  const db = await openDatabase();
  if (!db) return lsFallback;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_KHATA, "readonly");
      const store = tx.objectStore(STORE_KHATA);
      const index = store.index("by_user");
      const req = index.getAll(userId);
      req.onsuccess = () => {
        const rows = (req.result ?? []) as StoredKhataEntry[];
        const entries = rows.map((r) => r.entry).filter(Boolean);
        resolve(entries.length > 0 ? entries : lsFallback);
      };
      req.onerror = () => resolve(lsFallback);
    } catch {
      resolve(lsFallback);
    }
  });
}

export async function saveLocalKhataEntries(
  userId: string,
  entries: FarmKhataEntry[]
): Promise<void> {
  if (!userId || typeof window === "undefined") return;

  const trimmed = entries.slice(0, 200);
  try {
    window.localStorage.setItem(
      `${LS_KHATA_PREFIX}${userId}`,
      JSON.stringify(trimmed)
    );
  } catch {
    // Ignore localStorage quota limits
  }

  const db = await openDatabase();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_KHATA, "readwrite");
      const store = tx.objectStore(STORE_KHATA);
      const index = store.index("by_user");
      const cursorReq = index.openCursor(userId);
      const keepIds = new Set(trimmed.map((e) => `${userId}:${e.id}`));

      cursorReq.onsuccess = () => {
        const cursor = cursorReq.result;
        if (cursor) {
          const item = cursor.value as StoredKhataEntry;
          if (!keepIds.has(item.key)) {
            cursor.delete();
          }
          cursor.continue();
        } else {
          for (const entry of trimmed) {
            store.put({
              key: `${userId}:${entry.id}`,
              userId,
              entry,
            } satisfies StoredKhataEntry);
          }
        }
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
      tx.onabort = () => resolve();
    } catch {
      resolve();
    }
  });
}

export async function clearUserIndexedDbData(userId?: string | null): Promise<void> {
  if (!userId) return;
  await Promise.all([
    saveLocalChatSessions(userId, []),
    saveLocalLeafScans(userId, []),
    saveLocalKhataEntries(userId, []),
  ]);
}
