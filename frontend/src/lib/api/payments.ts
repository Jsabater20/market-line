import { apiClient } from './client';

export interface MercadoPagoPreferenceResponse {
  preferenceId: string;
  initPoint: string;
}

export const paymentsApi = {
  createMercadoPagoPreference: (orderId: string) =>
    apiClient
      .post<MercadoPagoPreferenceResponse>('/payments/intent', { orderId, provider: 'MERCADOPAGO' })
      .then((r) => r.data),
};
