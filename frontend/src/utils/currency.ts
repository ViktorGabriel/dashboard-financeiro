/**
 * Converte texto digitado pelo usuário em centavos, sem passar por ponto flutuante.
 * Aceita formatos brasileiros e internacionais:
 *   "1.234,56" · "1234,56" · "1,234.56" · "1234.56" · "R$ 1.500" · "10"
 * Retorna `null` para entradas inválidas, negativas ou com mais de 2 casas decimais.
 */
export function parseCurrencyToCents(input: string): number | null {
  const cleaned = input.replace(/R\$/gi, '').replace(/\s/g, '');
  if (!cleaned || !/^[\d.,]+$/.test(cleaned)) return null;

  const lastComma = cleaned.lastIndexOf(',');
  const lastDot = cleaned.lastIndexOf('.');
  let integerPart: string | null;
  let fractionPart = '';

  if (lastComma !== -1 && lastDot !== -1) {
    // Ambos presentes: o último separador é o decimal; o outro só pode agrupar milhares.
    const decimalIndex = Math.max(lastComma, lastDot);
    const thousandsSeparator = lastComma > lastDot ? '.' : ',';
    integerPart = stripThousands(cleaned.slice(0, decimalIndex), thousandsSeparator);
    fractionPart = cleaned.slice(decimalIndex + 1);
  } else if (lastComma !== -1 || lastDot !== -1) {
    const separator = lastComma !== -1 ? ',' : '.';
    const occurrences = cleaned.split(separator).length - 1;
    const digitsAfter = cleaned.length - cleaned.lastIndexOf(separator) - 1;
    const isThousands = occurrences > 1 || (separator === '.' && digitsAfter === 3);

    if (isThousands) {
      integerPart = stripThousands(cleaned, separator);
    } else {
      [integerPart, fractionPart] = cleaned.split(separator);
    }
  } else {
    integerPart = cleaned;
  }

  if (!integerPart || !/^\d+$/.test(integerPart) || !/^\d{0,2}$/.test(fractionPart)) return null;
  if (fractionPart === '' && /[.,]$/.test(cleaned)) return null;

  const cents = Number(integerPart) * 100 + Number(fractionPart.padEnd(2, '0'));
  return Number.isSafeInteger(cents) ? cents : null;
}

/** Remove separadores de milhar somente se os grupos forem válidos (ex.: 1.234.567). */
function stripThousands(value: string, separator: string): string | null {
  if (!value.includes(separator)) return value;
  const escaped = separator === '.' ? '\\.' : separator;
  const valid = new RegExp(`^\\d{1,3}(${escaped}\\d{3})+$`).test(value);
  return valid ? value.split(separator).join('') : null;
}

/** Formata centavos para preencher um campo de texto (ex.: 123456 → "1234,56"). */
export function centsToInputValue(cents: number): string {
  const sign = cents < 0 ? '-' : '';
  const abs = Math.abs(Math.round(cents));
  return `${sign}${Math.floor(abs / 100)},${String(abs % 100).padStart(2, '0')}`;
}

/** Converte texto de porcentagem ("10,5" ou "10.5") em número; `null` se inválido. */
export function parsePercentage(input: string): number | null {
  const normalized = input.replace('%', '').replace(/\s/g, '').replace(',', '.');
  if (!normalized || !/^-?\d+(\.\d+)?$/.test(normalized)) return null;
  return Number(normalized);
}
