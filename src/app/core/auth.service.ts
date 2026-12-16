import { computed, inject, Injectable, signal } from '@angular/core';
import type { Session, SupabaseClient } from '@supabase/supabase-js';
import { Profile, Role } from './models';
import { mayHaveSession, SUPABASE } from './supabase';

interface ProfileRow {
  id: string;
  organisation_name: string;
  role: Role;
  trusted: boolean;
}

/**
 * Organisation sign-in (email magic link). Visitors never need an account; only organisations
 * adding listings and admins reviewing them sign in.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly supabase = inject(SUPABASE);

  private readonly _session = signal<Session | null>(null);
  private readonly _profile = signal<Profile | null>(null);
  private started?: Promise<void>;

  readonly session = this._session.asReadonly();
  readonly profile = this._profile.asReadonly();
  readonly email = computed(() => this._session()?.user.email ?? null);
  readonly signedIn = computed(() => this._session() !== null);
  /** For showing admin pages only: the database enforces admin rights on its own. */
  readonly isAdmin = computed(() => this._profile()?.role === 'admin');

  constructor() {
    // Returning organisations see their links in the header straight away; visitors skip this.
    if (mayHaveSession()) void this.ready();
  }

  /**
   * Loads Supabase on first call, then resolves once the stored session (including one from a
   * magic link) and the profile are known.
   */
  ready(): Promise<void> {
    return (this.started ??= this.start());
  }

  private async start(): Promise<void> {
    const supabase = await this.supabase();
    await new Promise<void>((resolve) => {
      supabase.auth.onAuthStateChange((event, session) => {
        this._session.set(session);
        // Supabase warns against awaiting its own calls inside this callback, so defer the fetch.
        setTimeout(async () => {
          try {
            if (session?.user.id !== this._profile()?.id) await this.loadProfile(supabase, session);
          } finally {
            // Even if the profile can't load, the guards must not wait forever.
            if (event === 'INITIAL_SESSION') resolve();
          }
        });
      });
    });
  }

  /**
   * Emails a sign-in link. `next` is the in-app path to return to after clicking it; the full
   * URL must be allowed in Supabase's redirect URLs (Authentication → URL Configuration).
   */
  async sendSignInLink(email: string, next?: string): Promise<void> {
    const supabase = await this.supabase();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${location.origin}${safePath(next)}` },
    });
    if (error) throw error;
  }

  async signOut(): Promise<void> {
    const supabase = await this.supabase();
    await supabase.auth.signOut();
  }

  async updateOrganisationName(name: string): Promise<void> {
    const profile = this._profile();
    if (!profile) throw new Error('Not signed in');
    const organisationName = name.trim();
    const supabase = await this.supabase();
    const { error } = await supabase
      .from('profiles')
      .update({ organisation_name: organisationName })
      .eq('id', profile.id);
    if (error) throw error;
    this._profile.set({ ...profile, organisationName });
  }

  private async loadProfile(supabase: SupabaseClient, session: Session | null): Promise<void> {
    if (!session) {
      this._profile.set(null);
      return;
    }
    const { data } = await supabase
      .from('profiles')
      .select('id, organisation_name, role, trusted')
      .eq('id', session.user.id)
      .maybeSingle<ProfileRow>();
    this._profile.set(
      data
        ? {
            id: data.id,
            organisationName: data.organisation_name,
            role: data.role,
            trusted: data.trusted,
          }
        : null,
    );
  }
}

/** Only same-site paths, so a crafted `?next=` cannot send people to another website. */
export function safePath(path: string | null | undefined): string {
  return path && path.startsWith('/') && !path.startsWith('//') && !path.includes('\\')
    ? path
    : '/account';
}
