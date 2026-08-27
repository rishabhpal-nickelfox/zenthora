export enum PaymentSourceEnum {
  EPS = 'EPS',
  MERCHANT = 'MERCHANT'
}

export const PaymentSourceEnumValue = new Map<string, string>([
  [PaymentSourceEnum.EPS, 'Online'],
  [PaymentSourceEnum.MERCHANT, 'Merchant']
]);
