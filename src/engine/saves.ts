import { SCHEMA_VERSION } from './engine';

import { VAR_NAMES } from './types';
import type {
  GameState,
  HistoryEntry,
  Speaker,
  VarName,
} from './types';

export type SlotId = 'auto' | 'slot1' | 'slot2' | 'slot3';

export interface SaveFile {
  app: 'the-unremembered';
  schemaVersion: number;
  savedAt: number;
  state: GameState;
}

export const SLOT_IDS: readonly SlotId[] = [
  'auto',
  'slot1',
  'slot2',
  'slot3',
] as const;

const APP_NAME = 'the-unremembered';
const DATABASE_NAME = 'the-unremembered';
const STORE_NAME = 'saves';
const STORAGE_PREFIX = 'the-unremembered:save:';
export const MAX_IMPORT_SIZE = 1024 * 1024;

const SPEAKERS: readonly Speaker[] = [
  'narrator',
  'wall',
  'galib',
  'phone',
  'voice',
  'n',
  'child',
  'duplicate',
  'fourth',
  'author',
];

const HISTORY_KINDS = [
  'typed',
  'object',
  'action',
  'event',
  'memory',
] as const;

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isBoolean(value: unknown): value is boolean {
  return typeof value === 'boolean';
}

function isNonNegativeInteger(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isSafeInteger(value) &&
    value >= 0
  );
}

function isFiniteNumber(value: unknown): value is number {
  return (
    typeof value === 'number' &&
    Number.isFinite(value)
  );
}

function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every(isString)
  );
}

function isUniqueStringArray(value: unknown): value is string[] {
  return (
    isStringArray(value) &&
    new Set(value).size === value.length
  );
}

function isVarRecord(
  value: unknown,
): value is Record<VarName, number> {
  if (!isRecord(value)) return false;

  return VAR_NAMES.every(name =>
    isFiniteNumber(value[name]) &&
    value[name] >= 0 &&
    value[name] <= 10,
  );
}

function isClueArray(
  value: unknown,
): value is { id: string; seq: number }[] {
  if (!Array.isArray(value)) return false;

  return value.every(item =>
    isRecord(item) &&
    isString(item.id) &&
    item.id.length > 0 &&
    isNonNegativeInteger(item.seq),
  );
}

function isKnowledgeRecord(
  value: unknown,
): value is Partial<Record<Speaker, string[]>> {
  if (!isRecord(value)) return false;

  return Object.entries(value).every(([speaker, knowledge]) =>
    SPEAKERS.includes(speaker as Speaker) &&
    isUniqueStringArray(knowledge),
  );
}

function isLooksRecord(
  value: unknown,
): value is Record<string, number> {
  if (!isRecord(value)) return false;

  return Object.values(value).every(
    item => isNonNegativeInteger(item),
  );
}

function isHistoryEntry(
  value: unknown,
): value is HistoryEntry {
  if (!isRecord(value)) return false;

  return (
    isNonNegativeInteger(value.seq) &&
    isString(value.sceneId) &&
    isString(value.input) &&
    HISTORY_KINDS.includes(
      value.kind as typeof HISTORY_KINDS[number],
    ) &&
    (
      value.result === null ||
      isString(value.result)
    ) &&
    isString(value.inWorldTime)
  );
}

function isHistoryArray(
  value: unknown,
): value is HistoryEntry[] {
  if (!Array.isArray(value)) return false;

  return value.every(isHistoryEntry);
}

function cleanKnowledge(
  value: Record<string, unknown>,
): Partial<Record<Speaker, string[]>> {
  const result: Partial<Record<Speaker, string[]>> = {};

  for (const speaker of SPEAKERS) {
    const knowledge = value[speaker];

    if (knowledge !== undefined) {
      result[speaker] = [...knowledge as string[]];
    }
  }

  return result;
}

function cleanHistoryEntry(
  entry: HistoryEntry,
): HistoryEntry {
  return {
    seq: entry.seq,
    sceneId: entry.sceneId,
    input: entry.input,
    kind: entry.kind,
    result: entry.result,
    inWorldTime: entry.inWorldTime,
  };
}

function cleanGameState(
  raw: Record<string, unknown>,
): GameState {
  const vars = {} as Record<VarName, number>;

  const rawVars = raw.vars as Record<string, number>;

  for (const name of VAR_NAMES) {
    vars[name] = rawVars[name];
  }

  const rawKnowledge =
    raw.characterKnowledge as Record<string, unknown>;

  return {
    schemaVersion: raw.schemaVersion as number,
    sceneId: raw.sceneId as string,
    chapter: raw.chapter as number,
    chapterEnded: raw.chapterEnded as boolean,

    vars,

    flags: [...raw.flags as string[]],
    applied: [...raw.applied as string[]],

    discoveredClues: (
      raw.discoveredClues as { id: string; seq: number }[]
    ).map(clue => ({
      id: clue.id,
      seq: clue.seq,
    })),

    openQuestions: [...raw.openQuestions as string[]],
    resolvedQuestions: [...raw.resolvedQuestions as string[]],
    visitedScenes: [...raw.visitedScenes as string[]],

    characterKnowledge: cleanKnowledge(rawKnowledge),

    looks: {
      ...raw.looks as Record<string, number>,
    },

    firedEvents: [...raw.firedEvents as string[]],

    turnsInScene: raw.turnsInScene as number,
    seq: raw.seq as number,

    memorySeed: raw.memorySeed as string | null,
    asking: raw.asking as 'memory' | null,

    history: (
      raw.history as HistoryEntry[]
    ).map(cleanHistoryEntry),
  };
}

export function validateSave(
  data: unknown,
): SaveFile | null {
  if (!isRecord(data)) return null;

  if (data.app !== APP_NAME) return null;

  if (
    !isNonNegativeInteger(data.schemaVersion) ||
    data.schemaVersion > SCHEMA_VERSION
  ) {
    return null;
  }

  if (!isNonNegativeInteger(data.savedAt)) {
    return null;
  }

  if (!isRecord(data.state)) return null;

  const state = data.state;

  if (
    !isNonNegativeInteger(state.schemaVersion) ||
    state.schemaVersion > SCHEMA_VERSION
  ) {
    return null;
  }

  if (!isString(state.sceneId) || state.sceneId.length === 0) {
    return null;
  }

  if (
    !isNonNegativeInteger(state.chapter) ||
    !isBoolean(state.chapterEnded)
  ) {
    return null;
  }

  if (!isVarRecord(state.vars)) return null;

  if (
    !isUniqueStringArray(state.flags) ||
    !isUniqueStringArray(state.applied)
  ) {
    return null;
  }

  if (!isClueArray(state.discoveredClues)) return null;

  if (
    !isUniqueStringArray(state.openQuestions) ||
    !isUniqueStringArray(state.resolvedQuestions) ||
    !isUniqueStringArray(state.visitedScenes)
  ) {
    return null;
  }

  if (!isKnowledgeRecord(state.characterKnowledge)) {
    return null;
  }

  if (!isLooksRecord(state.looks)) return null;

  if (!isUniqueStringArray(state.firedEvents)) {
    return null;
  }

  if (
    !isNonNegativeInteger(state.turnsInScene) ||
    !isNonNegativeInteger(state.seq)
  ) {
    return null;
  }

  if (
    state.memorySeed !== null &&
    (
      !isString(state.memorySeed) ||
      state.memorySeed.length > 280
    )
  ) {
    return null;
  }

  if (
    state.asking !== null &&
    state.asking !== 'memory'
  ) {
    return null;
  }

  if (!isHistoryArray(state.history)) return null;

  // The save envelope and game state must use the same version.
  if (state.schemaVersion !== data.schemaVersion) {
    return null;
  }

  return {
    app: APP_NAME,
    schemaVersion: data.schemaVersion,
    savedAt: data.savedAt,
    state: cleanGameState(state),
  };
}

type Migration = (
  raw: Record<string, unknown>,
) => Record<string, unknown>;

const MIGRATIONS: Record<number, Migration> = {
  0: raw => {
    const state = isRecord(raw.state)
      ? raw.state
      : null;

    if (!state) return raw;

    return {
      ...raw,
      schemaVersion: 1,
      state: {
        ...state,
        schemaVersion: 1,
        resolvedQuestions: [],
        asking: null,
      },
    };
  },
};

export function migrate(raw: unknown): unknown {
  if (!isRecord(raw)) return raw;

  let current: Record<string, unknown> = raw;

  if (
    !isNonNegativeInteger(current.schemaVersion)
  ) {
    return raw;
  }

  while (
    current.schemaVersion < SCHEMA_VERSION
  ) {
    const version = current.schemaVersion;
    const migration = MIGRATIONS[version];

    if (!migration) return current;

    current = migration(current);

    if (
      !isNonNegativeInteger(current.schemaVersion) ||
      current.schemaVersion <= version
    ) {
      return raw;
    }
  }

  return current;
}

export function exportSave(file: SaveFile): string {
  return JSON.stringify(file, null, 2);
}

export function importSave(
  text: string,
):
  | { ok: true; file: SaveFile }
  | {
      ok: false;
      reason: 'notJson' | 'notASave' | 'tooNew';
    } {
  if (typeof text !== 'string' || text.length > MAX_IMPORT_SIZE) {
    return {
      ok: false,
      reason: 'notJson',
    };
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch {
    return {
      ok: false,
      reason: 'notJson',
    };
  }

  if (!isRecord(parsed)) {
    return {
      ok: false,
      reason: 'notASave',
    };
  }

  if (
    isNonNegativeInteger(parsed.schemaVersion) &&
    parsed.schemaVersion > SCHEMA_VERSION
  ) {
    return {
      ok: false,
      reason: 'tooNew',
    };
  }

  const migrated = migrate(parsed);

  const file = validateSave(migrated);

  if (!file) {
    return {
      ok: false,
      reason: 'notASave',
    };
  }

  return {
    ok: true,
    file,
  };
}

type LoadResult =
  | { status: 'ok'; file: SaveFile }
  | { status: 'empty' }
  | { status: 'damaged' };

interface SaveStore {
  save(slot: SlotId, state: GameState): Promise<SaveFile>;
  load(slot: SlotId): Promise<LoadResult>;
  list(): Promise<Record<SlotId, LoadResult>>;
  remove(slot: SlotId): Promise<void>;
  kind(): Promise<'indexedDB' | 'localStorage' | 'memory'>;
}

function emptyResult(): LoadResult {
  return { status: 'empty' };
}

function damagedResult(): LoadResult {
  return { status: 'damaged' };
}

function validSlot(slot: string): slot is SlotId {
  return SLOT_IDS.includes(slot as SlotId);
}

function storageKey(slot: SlotId): string {
  return STORAGE_PREFIX + slot;
}

function safeReadLocalStorage(
  supplied: Storage | null | undefined,
): Storage | null {
  try {
    if (supplied !== undefined) return supplied;

    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

function safeReadIndexedDB(
  supplied: IDBFactory | null | undefined,
): IDBFactory | null {
  try {
    if (supplied !== undefined) return supplied;

    return globalThis.indexedDB ?? null;
  } catch {
    return null;
  }
}

function requestResult<T>(
  request: IDBRequest<T>,
): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(
      request.error ?? new Error('IndexedDB request failed'),
    );
  });
}

function transactionDone(
  transaction: IDBTransaction,
): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();

    transaction.onerror = () => reject(
      transaction.error ?? new Error('Transaction failed'),
    );

    transaction.onabort = () => reject(
      transaction.error ?? new Error('Transaction aborted'),
    );
  });
}

function openDatabase(
  factory: IDBFactory,
): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    let request: IDBOpenDBRequest;

    try {
      request = factory.open(DATABASE_NAME, 1);
    } catch (error) {
      reject(error);
      return;
    }

    request.onupgradeneeded = () => {
      const database = request.result;

      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);

    request.onerror = () => reject(
      request.error ?? new Error('Could not open database'),
    );

    request.onblocked = () => reject(
      new Error('Database opening was blocked'),
    );
  });
}

function decodeStored(value: unknown): LoadResult {
  if (value === undefined || value === null) {
    return emptyResult();
  }

  let parsed: unknown = value;

  if (typeof value === 'string') {
    try {
      parsed = JSON.parse(value);
    } catch {
      return damagedResult();
    }
  }

  if (!isRecord(parsed)) return damagedResult();

  if (
    isNonNegativeInteger(parsed.schemaVersion) &&
    parsed.schemaVersion > SCHEMA_VERSION
  ) {
    return damagedResult();
  }

  const migrated = migrate(parsed);
  const file = validateSave(migrated);

  if (!file) return damagedResult();

  return {
    status: 'ok',
    file,
  };
}

export function createSaveStore(
  options?: {
    indexedDB?: IDBFactory | null;
    localStorage?: Storage | null;
  },
): SaveStore {
  const suppliedIDB = options?.indexedDB;
  const suppliedLocalStorage = options?.localStorage;

  let backend:
    | 'indexedDB'
    | 'localStorage'
    | 'memory' = 'memory';

  let database: IDBDatabase | null = null;
  let local: Storage | null = null;

  const memory = new Map<SlotId, string>();

  let initialization: Promise<void> | null = null;

  // Each slot gets its own promise chain, ensuring writes
  // complete in the same order in which save() was called.
  const writeQueues = new Map<SlotId, Promise<unknown>>();

  function enqueue<T>(
    slot: SlotId,
    operation: () => Promise<T>,
  ): Promise<T> {
    const previous = writeQueues.get(slot) ?? Promise.resolve();

    const current = previous
      .catch(() => undefined)
      .then(operation);

    writeQueues.set(
      slot,
      current.then(
        () => undefined,
        () => undefined,
      ),
    );

    return current;
  }

  async function initialize(): Promise<void> {
    if (initialization) return initialization;

    initialization = (async () => {
      const factory = safeReadIndexedDB(suppliedIDB);

      if (factory) {
        try {
          const opened = await openDatabase(factory);

          database = opened;
          backend = 'indexedDB';
          return;
        } catch {
          database = null;
        }
      }

      const storage = safeReadLocalStorage(suppliedLocalStorage);

      if (storage) {
        try {
          const testKey = STORAGE_PREFIX + '__test__';

          storage.setItem(testKey, '1');
          storage.removeItem(testKey);

          local = storage;
          backend = 'localStorage';
          return;
        } catch {
          local = null;
        }
      }

      backend = 'memory';
    })();

    return initialization;
  }

  async function readSlot(slot: SlotId): Promise<LoadResult> {
    await initialize();

    if (backend === 'indexedDB' && database) {
      try {
        const transaction = database.transaction(
          STORE_NAME,
          'readonly',
        );

        const request = transaction
          .objectStore(STORE_NAME)
          .get(slot);

        const value = await requestResult(request);

        return decodeStored(value);
      } catch {
        return damagedResult();
      }
    }

    if (backend === 'localStorage' && local) {
      try {
        const value = local.getItem(storageKey(slot));

        if (value === null) return emptyResult();

        return decodeStored(value);
      } catch {
        return damagedResult();
      }
    }

    const value = memory.get(slot);

    if (value === undefined) return emptyResult();

    return decodeStored(value);
  }

  async function writeSlot(
    slot: SlotId,
    serialized: string,
  ): Promise<void> {
    await initialize();

    if (backend === 'indexedDB' && database) {
      const transaction = database.transaction(
        STORE_NAME,
        'readwrite',
      );

      const done = transactionDone(transaction);

      transaction.objectStore(STORE_NAME).put(
        serialized,
        slot,
      );

      await done;
      return;
    }

    if (backend === 'localStorage' && local) {
      local.setItem(storageKey(slot), serialized);
      return;
    }

    memory.set(slot, serialized);
  }

  async function removeSlot(slot: SlotId): Promise<void> {
    await initialize();

    if (backend === 'indexedDB' && database) {
      const transaction = database.transaction(
        STORE_NAME,
        'readwrite',
      );

      const done = transactionDone(transaction);

      transaction.objectStore(STORE_NAME).delete(slot);

      await done;
      return;
    }

    if (backend === 'localStorage' && local) {
      local.removeItem(storageKey(slot));
      return;
    }

    memory.delete(slot);
  }

  async function save(
    slot: SlotId,
    state: GameState,
  ): Promise<SaveFile> {
    if (!validSlot(slot)) {
      throw new Error('Invalid save slot');
    }

    // Snapshot the caller's state immediately so subsequent
    // mutations by the caller cannot change this queued save.
    const candidate = validateSave({
      app: APP_NAME,
      schemaVersion: SCHEMA_VERSION,
      savedAt: Date.now(),
      state,
    });

    if (!candidate) {
      throw new Error('Cannot save an invalid game state');
    }

    return enqueue(slot, async () => {
      const existing = await readSlot(slot);

      // Never overwrite damaged data automatically.
      if (existing.status === 'damaged') {
        throw new Error(
          `Save slot "${slot}" contains damaged data`,
        );
      }

      await writeSlot(slot, JSON.stringify(candidate));

      return candidate;
    });
  }

  async function load(slot: SlotId): Promise<LoadResult> {
    if (!validSlot(slot)) return damagedResult();

    await initialize();

    // Wait for previously requested writes to this slot.
    const pending = writeQueues.get(slot);

    if (pending) {
      await pending;
    }

    return readSlot(slot);
  }

  async function list(): Promise<Record<SlotId, LoadResult>> {
    const result = {} as Record<SlotId, LoadResult>;

    for (const slot of SLOT_IDS) {
      result[slot] = await load(slot);
    }

    return result;
  }

  async function remove(slot: SlotId): Promise<void> {
    if (!validSlot(slot)) {
      throw new Error('Invalid save slot');
    }

    // Removing is always the player's own choice, so a damaged save can be cleared too.
    await enqueue(slot, () => removeSlot(slot));
  }

  async function kind(): Promise<
    'indexedDB' | 'localStorage' | 'memory'
  > {
    await initialize();
    return backend;
  }

  return {
    save,
    load,
    list,
    remove,
    kind,
  };
}
