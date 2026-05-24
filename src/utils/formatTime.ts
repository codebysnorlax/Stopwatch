export function formatTime(ms: number, showMs = true): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  
  const h = hours > 0 ? `${hours.toString().padStart(2, '0')}:` : '';
  const m = minutes.toString().padStart(2, '0');
  const s = seconds.toString().padStart(2, '0');
  
  let result = `${h}${m}:${s}`;
  
  if (showMs) {
    const milliseconds = Math.floor((ms % 1000) / 10); // 2 digits
    result += `.${milliseconds.toString().padStart(2, '0')}`;
  }
  
  return result;
}

export function parseTimeInput(input: string): number {
  // expects "HH:MM:SS" or "MM:SS" or "SS"
  const parts = input.split(':').map(Number).reverse();
  let ms = 0;
  if (parts[0]) ms += parts[0] * 1000;
  if (parts[1]) ms += parts[1] * 60 * 1000;
  if (parts[2]) ms += parts[2] * 3600 * 1000;
  return ms;
}
