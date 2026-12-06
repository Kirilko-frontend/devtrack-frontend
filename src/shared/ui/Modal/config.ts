// Must match --duration-base: the overlay/dialog closing animations run this long.
const CLOSE_ANIMATION_DURATION = 250;

// First field to focus when the dialog opens; the close button is skipped on purpose.
const AUTOFOCUS_SELECTOR =
  'input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), [aria-haspopup="listbox"]:not([disabled])';

export { CLOSE_ANIMATION_DURATION, AUTOFOCUS_SELECTOR };
