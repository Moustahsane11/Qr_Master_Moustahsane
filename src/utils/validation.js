export const validateContent = (text) => {
  if (!text || !text.trim()) return 'Please add something to encode.';
  if (text.length > 500) return 'Keep it under 500 characters for a crisp QR.';
  const urlLike = /^(https?:\/\/)/i;
  const isLikelyUrl = text.includes('.') && /\s/.test(text) === false;
  if (isLikelyUrl && !urlLike.test(text)) {
    return 'URL looks incomplete. Add https:// for best results.';
  }
  return '';
};
