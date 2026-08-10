// Hotkey Manager for Soundpad Pro

export function formatEventToHotkey(e: KeyboardEvent): { code: string; display: string } | null {
  // Ignore raw modifier keys alone
  const ignoreKeys = ['Control', 'Shift', 'Alt', 'Meta', 'CapsLock', 'Tab'];
  if (ignoreKeys.includes(e.key)) {
    return null;
  }

  const parts: string[] = [];
  const displayParts: string[] = [];

  if (e.ctrlKey) {
    parts.push('Ctrl');
    displayParts.push('CTRL');
  }
  if (e.altKey) {
    parts.push('Alt');
    displayParts.push('ALT');
  }
  if (e.shiftKey) {
    parts.push('Shift');
    displayParts.push('SHIFT');
  }

  // Get primary key code / display
  let mainCode = e.code;
  let mainDisplay = e.code;

  if (mainCode.startsWith('Numpad')) {
    const num = mainCode.replace('Numpad', '');
    mainDisplay = `NUM ${num}`;
  } else if (mainCode.startsWith('Key')) {
    mainDisplay = mainCode.replace('Key', '');
  } else if (mainCode.startsWith('Digit')) {
    mainDisplay = mainCode.replace('Digit', '');
  } else if (mainCode === 'Space') {
    mainDisplay = 'ESPAÇO';
  } else if (mainCode === 'Escape') {
    mainDisplay = 'ESC';
  } else if (mainCode.startsWith('F') && !isNaN(Number(mainCode.substring(1)))) {
    mainDisplay = mainCode;
  } else {
    mainDisplay = e.key.toUpperCase();
  }

  parts.push(mainCode);
  displayParts.push(mainDisplay);

  return {
    code: parts.join('+'),
    display: displayParts.join('+'),
  };
}

export function isUserTyping(): boolean {
  const active = document.activeElement;
  if (!active) return false;
  const tagName = active.tagName.toLowerCase();
  const isInput = tagName === 'input' || tagName === 'textarea' || tagName === 'select';
  const isEditable = active.getAttribute('contenteditable') === 'true';
  return isInput || isEditable;
}
