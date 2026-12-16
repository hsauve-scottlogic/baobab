import { InjectionToken } from '@angular/core';
import type { SupabaseClient } from '@supabase/supabase-js';
import { SITE } from './site';

/**
 * Loads the Supabase SDK on first use and returns the one shared client.
 *
 * The SDK is only needed by organisations and admins (sign-in, their own listings, reviewing),
 * so it is kept out of the initial bundle: visitors read public listings through plain HTTP
 * (see `ListingsApi.approved`) and never download it. Only `AuthService` and `ListingsApi` use
 * this, so tests replace those two services instead of faking Supabase.
 */
export const SUPABASE = new InjectionToken<() => Promise<SupabaseClient>>('SUPABASE', {
  providedIn: 'root',
  factory: () => {
    let client: Promise<SupabaseClient> | undefined;
    return () =>
      (client ??= import('@supabase/supabase-js').then(({ createClient }) =>
        createClient(SITE.supabase.url, SITE.supabase.publishableKey),
      ));
  },
});

/**
 * Whether this browser may have a signed-in organisation: a saved session, or a magic link
 * just opened. Checked without loading the SDK, so visitors don't pay for it.
 */
export function mayHaveSession(): boolean {
  try {
    if (/[#&](access_token|error_description)=/.test(location.hash)) return true;
    for (let i = 0; i < localStorage.length; i++) {
      if (/^sb-.+-auth-token$/.test(localStorage.key(i) ?? '')) return true;
    }
  } catch {
    // Storage unavailable (private browsing): no saved session.
  }
  return false;
}
