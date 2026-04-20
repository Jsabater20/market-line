import { apiClient } from './client';
import type { AddressData } from '@/components/shared/AddressForm';

export interface Address {
  id: string;
  label: string;
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  isDefault: boolean;
}

export interface Profile {
  firstName: string;
  lastName: string;
  phone: string | null;
  avatar: string | null;
  birthDate: string | null;
}

export const usersApi = {
  getProfile: () =>
    apiClient.get<Profile>('/users/me').then((r) => r.data),

  updateProfile: (data: Partial<Profile>) =>
    apiClient.patch<Profile>('/users/me', data).then((r) => r.data),

  getAddresses: () =>
    apiClient.get<Address[]>('/users/me/addresses').then((r) => r.data),

  createAddress: (data: AddressData) =>
    apiClient.post<Address>('/users/me/addresses', data).then((r) => r.data),

  updateAddress: (id: string, data: Partial<AddressData>) =>
    apiClient.patch<Address>(`/users/me/addresses/${id}`, data).then((r) => r.data),

  deleteAddress: (id: string) =>
    apiClient.delete(`/users/me/addresses/${id}`),
};
