// Formatter reusado: construir `Intl.NumberFormat` é caro e roda por célula a
// cada render. A instância é criada uma vez; a string formatada é idêntica.
const numberFormatter = new Intl.NumberFormat("pt-BR");

/**
 * Formata um número no locale pt-BR (separador de milhar).
 * @param {number} value
 * @returns {string}
 */
export const formatNumber = (value) => numberFormatter.format(value);
