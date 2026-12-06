import type { TextareaHTMLAttributes } from 'react';

import styles from './styles.module.scss';

interface IProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  isInvalid?: boolean;
}

function Textarea({ isInvalid = false, className, rows = 4, ...props }: IProps) {
  return (
    <textarea
      className={`${styles['textarea']} ${isInvalid ? styles['textarea--invalid'] : ''} ${
        className ?? ''
      }`}
      rows={rows}
      aria-invalid={isInvalid || undefined}
      {...props}
    />
  );
}

export default Textarea;
