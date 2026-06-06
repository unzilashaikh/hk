export const PAYMENT_METHODS = [{ id: 'cod', label: 'Cash on delivery', short: 'COD' }];

export const PAYMENT_STATUSES = {
  cod: { id: 'cod', label: 'Pay on delivery' },
};

export function getPaymentMethodLabel() {
  return 'Cash on delivery';
}

export function getPaymentStatusMeta() {
  return PAYMENT_STATUSES.cod;
}
