export const countryFlag = (code) => {
  if (!code || code.length !== 2) return '';
  const offset = 0x1F1E6 - 65;
  return String.fromCodePoint(
    offset + code.toUpperCase().charCodeAt(0),
    offset + code.toUpperCase().charCodeAt(1),
  );
};
