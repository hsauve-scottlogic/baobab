import { computed, Injectable, signal } from '@angular/core';
import { findRegion } from './regions';

const STORAGE_KEY = 'baobab.region';

/**
 * Remembers the user's chosen area in this browser only (localStorage).
 * Nothing is sent to a server.
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  private readonly _regionId = signal<string | null>(readStored());

  readonly regionId = this._regionId.asReadonly();
  readonly region = computed(() => findRegion(this._regionId()) ?? null);

  setRegion(id: string | null): void {
    const valid = id && findRegion(id) ? id : null;
    this._regionId.set(valid);
    try {
      if (valid) localStorage.setItem(STORAGE_KEY, valid);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Storage can be unavailable (private browsing); the choice still applies for this visit.
    }
  }
}

function readStored(): string | null {
  try {
    const id = localStorage.getItem(STORAGE_KEY);
    return id && findRegion(id) ? id : null;
  } catch {
    return null;
  }
}
