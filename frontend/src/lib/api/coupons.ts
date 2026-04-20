import { apiClient } from './client';

export interface CouponValidation {
  id: string;
  code: string;
  discountType: 'PERCENTAGE' | 'FIXED';
  discountValue: number;
  discount: number;
}

export const couponsApi = {
  validate: (code: string, orderAmount: number) =>
    apiClient
      .post<CouponValidation>('/coupons/validate', { code, orderAmount })
      .then((r) => r.data),
};
