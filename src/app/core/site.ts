/** Site-wide settings. Replace the placeholder email before launch. */
export const SITE = {
  contactEmail: 'hello@baobab.example',
  migrantHelpUrl: 'https://www.migranthelpuk.org',
  /**
   * The Supabase project that stores listings and organisation accounts.
   * Both values are public by design: the database's row-level security protects the data.
   * Local development: the values `npx supabase status` prints (API URL and publishable key).
   * Production: Project Settings → API in the Supabase dashboard.
   */
  supabase: {
    url: 'https://xsrurhdnnqaekchramij.supabase.co',
    publishableKey: 'sb_publishable_m0iS-qx_0PlG7EEenCyB0Q_KhQ0TMTj',
  },
} as const;
