import { computed, Provider, signal } from '@angular/core';
import type { Session } from '@supabase/supabase-js';
import { of } from 'rxjs';
import { AuthService } from '../app/core/auth.service';
import { ListingsApi } from '../app/core/listings-api';
import { AdminUser, Listing, ModeratedListing, Profile } from '../app/core/models';

/** Stand-ins for the two services that talk to Supabase. Spy on their methods in specs. */

export interface FakeAuthOptions {
  signedIn?: boolean;
  admin?: boolean;
  trusted?: boolean;
  email?: string;
  organisationName?: string;
}

export function createFakeAuth(options: FakeAuthOptions = {}) {
  const { signedIn = true, admin = false, trusted = false } = options;
  const email = options.email ?? 'org@example.org';
  const session = signal<Session | null>(
    signedIn ? ({ user: { id: 'user-1', email } } as Session) : null,
  );
  const profile = signal<Profile | null>(
    signedIn
      ? {
          id: 'user-1',
          organisationName: options.organisationName ?? 'Sunny Days',
          role: admin ? 'admin' : 'submitter',
          trusted,
        }
      : null,
  );
  return {
    session,
    profile,
    email: computed(() => session()?.user.email ?? null),
    signedIn: computed(() => session() !== null),
    isAdmin: computed(() => profile()?.role === 'admin'),
    ready: () => Promise.resolve(),
    sendSignInLink: (_email: string, _next?: string) => Promise.resolve(),
    signOut: () => Promise.resolve(),
    updateOrganisationName: (_name: string) => Promise.resolve(),
    admins: () => Promise.resolve<AdminUser[]>(admin ? [{ id: 'user-1', email }] : []),
    setAdmin: (_email: string, _admin: boolean) => Promise.resolve(),
  };
}

export type FakeAuth = ReturnType<typeof createFakeAuth>;

export function createFakeListingsApi(approved: Listing[] = []) {
  return {
    approved: (_type: string) =>
      of(approved.map((l): ModeratedListing => ({ ...l, status: 'approved', createdAt: '' }))),
    mine: (_ownerId: string) => Promise.resolve<ModeratedListing[]>([]),
    pending: () => Promise.resolve<ModeratedListing[]>([]),
    get: (_id: string): Promise<ModeratedListing> => Promise.reject(new Error('not found')),
    create: (listing: Omit<Listing, 'id'>) =>
      Promise.resolve<ModeratedListing>({
        ...listing,
        id: 'new-1',
        status: 'pending',
        createdAt: '2026-12-16T10:00:00Z',
      }),
    update: (id: string, listing: Omit<Listing, 'id'>) =>
      Promise.resolve<ModeratedListing>({
        ...listing,
        id,
        status: 'pending',
        createdAt: '2026-12-16T10:00:00Z',
      }),
    approve: (_id: string) => Promise.resolve(),
    reject: (_id: string, _reason: string) => Promise.resolve(),
  };
}

export type FakeListingsApi = ReturnType<typeof createFakeListingsApi>;

export function provideFakes(auth: FakeAuth, api: FakeListingsApi): Provider[] {
  return [
    { provide: AuthService, useValue: auth },
    { provide: ListingsApi, useValue: api },
  ];
}

/** A listing in the shape the app uses, with overrides. */
export function moderated(overrides: Partial<ModeratedListing> = {}): ModeratedListing {
  return {
    id: 'l-1',
    type: 'activities',
    title: 'Free family swim',
    organisation: 'Sunny Days',
    description: 'Swimming for families.',
    category: 'sport',
    region: 'leeds',
    schedule: 'Sundays at 10am',
    cost: 'free',
    status: 'pending',
    createdAt: '2026-12-15T09:30:00Z',
    ...overrides,
  };
}
