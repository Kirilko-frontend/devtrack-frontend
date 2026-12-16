import { useState } from 'react';
import clsx from 'clsx';

import { DEFAULT_LANGUAGE, LANGUAGES, type LanguageCode } from './config';

import styles from './styles.module.scss';

/**
 * Static language switcher. For now it only keeps the selected language in local state —
 * translations will be wired in later.
 */
function LanguageSwitcher() {
  const [language, setLanguage] = useState<LanguageCode>(DEFAULT_LANGUAGE);

  return (
    <div className={styles['language-switcher']} role="group" aria-label="Interface language">
      {LANGUAGES.map(({ code, label, name }) => (
        <button
          key={code}
          className={clsx(
            styles['language-switcher__button'],
            language === code && styles['language-switcher__button--active']
          )}
          type="button"
          lang={code}
          title={name}
          aria-label={name}
          aria-pressed={language === code}
          onClick={() => setLanguage(code)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

export default LanguageSwitcher;
