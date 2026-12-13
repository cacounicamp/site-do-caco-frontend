/**
 * Serviço para gerenciar os locais dos eventos (papel ADMIN)
 */

import { httpClient } from '@/shared/lib/http';

class LocationService {
  async getAll() {
    return httpClient.get('admin/locations');
  }

  /**
   * @param {{name: string, address: string|null, locationUrl: string|null}} data
   */
  async create(data) {
    return httpClient.post('admin/locations', data);
  }

  async update(locationId, data) {
    return httpClient.put(`admin/locations/${locationId}`, data);
  }

  /** Falha com 400 se o local for usado por algum evento. */
  async remove(locationId) {
    return httpClient.delete(`admin/locations/${locationId}`);
  }
}

export const locationService = new LocationService();
