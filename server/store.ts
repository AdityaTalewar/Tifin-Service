import fs from 'node:fs';
import path from 'node:path';
import type { OrderRecord, UserPreferences, UserRecord } from './types.ts';

interface PersistedDatabase {
  users: UserRecord[];
  orders: OrderRecord[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_FILE = path.resolve(DATA_DIR, 'gharana-store.json');

function assertConfinedPath(targetPath: string, baseDir: string): void {
  const resolved = path.resolve(targetPath);
  const resolvedBase = path.resolve(baseDir);
  if (!resolved.startsWith(resolvedBase + path.sep)) {
    throw new Error('Invalid persistence file path outside confined data directory.');
  }
}

class DataStore {
  private state: PersistedDatabase = { users: [], orders: [] };
  private persistenceAvailable = true;

  constructor() {
    this.loadFromDisk();
  }

  private loadFromDisk(): void {
    try {
      assertConfinedPath(DB_FILE, DATA_DIR);
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      if (!fs.existsSync(DB_FILE)) {
        this.writeToDisk();
        return;
      }
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedDatabase>;
      this.state = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      };
    } catch (error) {
      this.persistenceAvailable = false;
      console.warn(
        '[DataStore] Disk persistence unavailable, falling back to memory store:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  private writeToDisk(): void {
    if (!this.persistenceAvailable) {
      return;
    }
    try {
      assertConfinedPath(DB_FILE, DATA_DIR);
      if (!fs.existsSync(DATA_DIR)) {
        fs.mkdirSync(DATA_DIR, { recursive: true });
      }
      const tempFile = path.resolve(DATA_DIR, `gharana-store.${process.pid}.tmp`);
      assertConfinedPath(tempFile, DATA_DIR);
      fs.writeFileSync(tempFile, JSON.stringify(this.state, null, 2), 'utf8');
      fs.renameSync(tempFile, DB_FILE);
    } catch (error) {
      this.persistenceAvailable = false;
      console.warn(
        '[DataStore] Failed to write store to disk:',
        error instanceof Error ? error.message : 'Unknown error'
      );
    }
  }

  public isDiskPersisted(): boolean {
    return this.persistenceAvailable;
  }

  public findUserByEmail(email: string): UserRecord | undefined {
    const normalized = email.trim().toLowerCase();
    return this.state.users.find((u) => u.email === normalized);
  }

  public findUserById(id: string): UserRecord | undefined {
    return this.state.users.find((u) => u.id === id);
  }

  public createUser(user: UserRecord): UserRecord {
    if (this.findUserByEmail(user.email)) {
      throw new Error('An account with this email already exists.');
    }
    this.state.users.push(user);
    this.writeToDisk();
    return user;
  }

  public updateUserPreferences(userId: string, preferences: UserPreferences): UserRecord | null {
    const user = this.findUserById(userId);
    if (!user) {
      return null;
    }
    user.preferences = preferences;
    this.writeToDisk();
    return user;
  }

  public createOrder(order: OrderRecord): OrderRecord {
    this.state.orders.unshift(order);
    this.writeToDisk();
    return order;
  }

  public listOrdersForUser(userId: string): OrderRecord[] {
    return this.state.orders.filter((order) => order.userId === userId);
  }
}

export const dataStore = new DataStore();
