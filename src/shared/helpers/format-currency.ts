export function formatCurrency(amount: number | string, currency = 'USD') {
    return new Intl.NumberFormat('es-BO', {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    }).format(Number(amount));
}
