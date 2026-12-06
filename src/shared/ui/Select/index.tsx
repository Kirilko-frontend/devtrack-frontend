import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';

import styles from './styles.module.scss';
import Input from '../Input';
import Button from '../Button';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

interface IProps<T extends string> {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  placeholder?: string;
  icon?: ReactNode;
  className?: string;
  disabled?: boolean;
  placement?: 'top' | 'bottom';
  // Form variant: stretches to the container and matches Input height/typography.
  isFullWidth?: boolean;
  isInvalid?: boolean;
  id?: string;
  action?: {
    label: string;
    onClick: (value: string) => void | Promise<void>;
  };
}

function Select<T extends string>({
  value,
  options,
  onChange,
  placeholder = 'Select',
  icon,
  className,
  disabled = false,
  placement = 'bottom',
  isFullWidth = false,
  isInvalid = false,
  id,
  action,
}: IProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [actionName, setActionName] = useState<string>('');
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    // Capture phase: Modal stops mousedown propagation inside the dialog.
    document.addEventListener('mousedown', handlePointerDown, true);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown, true);
    };
  }, [isOpen]);

  const selectedOption = options.find((option) => option.value === value);

  const handleSelect = (optionValue: T) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  const handleActionClick = () => {
    setIsOpen(false);
    setIsAdding(true);
  };

  const handleAddClick = async () => {
    const trimmedValue = actionName.trim();

    if (!trimmedValue || !action) {
      return;
    }

    try {
      await action.onClick(trimmedValue);

      setActionName('');
      setIsAdding(false);
    } catch (error) {
      console.error('SELECT ADD ERROR:', error);
    }
  };

  const handleCanel = () => {
    setIsAdding(false);
  };

  return (
    <div
      ref={rootRef}
      onKeyDown={(event) => {
        // Close the list first; stopping propagation keeps a parent Modal open.
        if (event.key === 'Escape' && isOpen) {
          event.stopPropagation();
          setIsOpen(false);
        }
      }}
      className={`${styles['select']} ${isFullWidth ? styles['select--full'] : ''} ${
        isInvalid ? styles['select--invalid'] : ''
      } ${className ?? ''}`}
    >
      {isAdding ? (
        <div className={styles['select__adding']}>
          <Input
            className={styles['select__adding-input']}
            value={actionName}
            onChange={(e) => setActionName(e.target.value)}
            onKeyDown={(event) => {
              // Enter would submit the surrounding form instead of adding the item.
              if (event.key === 'Enter') {
                event.preventDefault();
                void handleAddClick();
              }

              if (event.key === 'Escape') {
                event.stopPropagation();
                handleCanel();
              }
            }}
            placeholder={action?.label}
            autoFocus
          />
          <div className={styles['select__adding-actions']}>
            <Button
              className={styles['select__adding-action']}
              onClick={handleAddClick}
              type="button"
              variant="accent"
              disabled={!actionName.trim()}
              aria-label="Add"
              title="Add"
            >
              <Check size={16} />
            </Button>
            <Button
              className={styles['select__adding-action']}
              onClick={handleCanel}
              type="button"
              aria-label="Cancel"
              title="Cancel"
            >
              <X size={16} />
            </Button>
          </div>
        </div>
      ) : (
        <button
          className={`${styles['select__trigger']} ${isOpen ? styles['select__trigger--open'] : ''}`}
          id={id}
          type="button"
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          aria-invalid={isInvalid || undefined}
          onClick={() => setIsOpen((current) => !current)}
        >
          {icon && <span className={styles['select__icon']}>{icon}</span>}

          <span
            className={`${styles['select__value']} ${
              selectedOption ? styles['select__value--selected'] : ''
            }`}
          >
            {selectedOption?.label ?? placeholder}
          </span>

          <ChevronDown className={styles['select__arrow']} size={16} />
        </button>
      )}

      {isOpen && !disabled && (
        <ul
          className={`${styles['select__options']} ${styles[`select__options--${placement}`]}`}
        >
          {options.map((option) => (
            <li className={styles['select__option-item']} key={option.value}>
              <button
                className={`${styles['select__option']} ${
                  option.value === value ? styles['select__option--active'] : ''
                }`}
                type="button"
                onClick={() => handleSelect(option.value)}
              >
                {option.label}
              </button>
            </li>
          ))}

          {action && (
            <li className={`${styles['select__action-item']} ${styles['select__option-item']}`}>
              <button
                className={`${styles['select__action']} ${styles['select__option']}`}
                type="button"
                onClick={handleActionClick}
              >
                <Plus size={18} /> {action.label}
              </button>
            </li>
          )}
        </ul>
      )}
    </div>
  );
}

export default Select;
