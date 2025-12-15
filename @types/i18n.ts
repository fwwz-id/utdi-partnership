import { routing } from '@/i18n/routing';
import { formats } from '@/i18n/request';

import en from '@/translations/en.json';
import id from '@/translations/id.json';

declare module 'next-intl' {
  export

    interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: typeof en | typeof id;
    Formats: typeof formats;
  }
}