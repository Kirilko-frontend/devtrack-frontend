import { useCallback, useEffect, useId, useRef, useState } from 'react';

import { X } from 'lucide-react';

import { Button } from '@/shared/ui';

import { AUTOFOCUS_SELECTOR, CLOSE_ANIMATION_DURATION } from './config';
import styles from './styles.module.scss';

type ModalSize = 'sm' | 'md' | 'lg';

interface IProps {
  onClose: () => void;
  title?: string;
  description?: string;
  size?: ModalSize;
  children: React.ReactNode;
}

function Modal({ onClose, title, description, size = 'md', children }: IProps) {
  const [isClosing, setIsClosing] = useState(false);
  const bodyRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  const handleClose = useCallback(() => {
    if (isClosing) {
      return;
    }

    setIsClosing(true);

    window.setTimeout(() => {
      onClose();
    }, CLOSE_ANIMATION_DURATION);
  }, [isClosing, onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleClose]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  // Focus the first field on open and give focus back to the trigger on close,
  // so keyboard users continue where they were.
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;

    bodyRef.current?.querySelector<HTMLElement>(AUTOFOCUS_SELECTOR)?.focus();

    return () => {
      previouslyFocused?.focus?.();
    };
  }, []);

  return (
    <div
      className={`${styles['modal']} ${isClosing ? styles['modal--closing'] : ''}`}
      onMouseDown={handleClose}
    >
      <div
        className={`${styles['modal__dialog']} ${styles[`modal__dialog--${size}`]}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={title ? titleId : undefined}
        aria-describedby={description ? descriptionId : undefined}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className={styles['modal__header']}>
          <div className={styles['modal__heading']}>
            {title && (
              <h2 className={styles['modal__title']} id={titleId}>
                {title}
              </h2>
            )}

            {description && (
              <p className={styles['modal__description']} id={descriptionId}>
                {description}
              </p>
            )}
          </div>

          <Button
            className={styles['modal__button']}
            type="button"
            aria-label="Close"
            onClick={handleClose}
          >
            <X />
          </Button>
        </div>

        <div className={styles['modal__body']} ref={bodyRef}>
          {children}
        </div>
      </div>
    </div>
  );
}

export default Modal;
