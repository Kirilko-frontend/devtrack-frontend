import type { ReactNode } from 'react';

import styles from './styles.module.scss';

interface IProps {
  label: string;
  children: ReactNode;
  htmlFor?: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
  className?: string;
}

// Label + control + hint/error. Errors replace the hint so the field height
// only changes when there is something to say.
function FormField({ label, children, htmlFor, error, hint, isRequired = false, className }: IProps) {
  const message = error ?? hint;

  return (
    <div className={`${styles['form-field']} ${className ?? ''}`}>
      <label className={styles['form-field__label']} htmlFor={htmlFor}>
        {label}

        {isRequired && (
          <span className={styles['form-field__required']} aria-hidden="true">
            *
          </span>
        )}
      </label>

      {children}

      {message && (
        <p
          className={`${styles['form-field__message']} ${
            error ? styles['form-field__message--error'] : ''
          }`}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}

export default FormField;
