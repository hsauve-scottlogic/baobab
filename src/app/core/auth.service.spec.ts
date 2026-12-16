import { TestBed } from '@angular/core/testing';
import type { AuthChangeEvent, Session, SupabaseClient } from '@supabase/supabase-js';
import { AuthService, safePath } from './auth.service';
import { SUPABASE } from './supabase';

type Listener = (event: AuthChangeEvent, session: Session | null) => void;

/** Just enough of the Supabase client for AuthService. Like the real one, it reports the stored
 * session as INITIAL_SESSION once something subscribes. */
function fakeSupabase(initial: Session | null, profileRow: Record<string, unknown> | null) {
  return {
    auth: {
      onAuthStateChange: (fn: Listener) => {
        queueMicrotask(() => fn('INITIAL_SESSION', initial));
        return { data: { subscription: { unsubscribe() {} } } };
      },
      signInWithOtp: vi.fn().mockResolvedValue({ error: null }),
      signOut: vi.fn().mockResolvedValue({ error: null }),
    },
    from: () => ({
      select: () => ({
        eq: () => ({ maybeSingle: () => Promise.resolve({ data: profileRow, error: null }) }),
      }),
    }),
  };
}

const session = { user: { id: 'u1', email: 'org@example.org' } } as Session;

describe('AuthService', () => {
  function setup(initial: Session | null, profileRow: Record<string, unknown> | null = null) {
    const client = fakeSupabase(initial, profileRow);
    TestBed.configureTestingModule({
      providers: [
        { provide: SUPABASE, useValue: () => Promise.resolve(client as unknown as SupabaseClient) },
      ],
    });
    return { auth: TestBed.inject(AuthService), client };
  }

  it('loads the session and profile, then reports ready', async () => {
    const { auth } = setup(session, {
      id: 'u1',
      organisation_name: 'Riverside',
      role: 'admin',
      trusted: false,
    });
    await auth.ready();

    expect(auth.signedIn()).toBe(true);
    expect(auth.email()).toBe('org@example.org');
    expect(auth.profile()).toEqual({
      id: 'u1',
      organisationName: 'Riverside',
      role: 'admin',
      trusted: false,
    });
    expect(auth.isAdmin()).toBe(true);
  });

  it('is ready and signed out when there is no session', async () => {
    const { auth } = setup(null);
    await auth.ready();

    expect(auth.signedIn()).toBe(false);
    expect(auth.isAdmin()).toBe(false);
  });

  it('sends a magic link that only returns to a page on this site', async () => {
    const { auth, client } = setup(null);
    await auth.sendSignInLink('org@example.org', '//evil.example');
    expect(client.auth.signInWithOtp).toHaveBeenCalledWith({
      email: 'org@example.org',
      options: { emailRedirectTo: `${location.origin}/account` },
    });
  });
});

describe('safePath', () => {
  it('keeps in-site paths', () => {
    expect(safePath('/submit?type=education')).toBe('/submit?type=education');
  });

  it('falls back to My listings for anything else', () => {
    for (const bad of [
      undefined,
      '',
      'https://evil.example',
      '//evil.example',
      '/\\evil.example',
    ]) {
      expect(safePath(bad)).toBe('/account');
    }
  });
});
