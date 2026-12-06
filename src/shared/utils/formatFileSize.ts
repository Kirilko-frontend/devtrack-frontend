const UNITS = ['B', 'KB', 'MB', 'GB'];

function formatFileSize(bytes: number) {
  let value = bytes;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < UNITS.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  const digits = unitIndex === 0 || value >= 10 ? 0 : 1;

  return `${value.toFixed(digits)} ${UNITS[unitIndex]}`;
}

export default formatFileSize;
