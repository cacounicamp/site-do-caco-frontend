import { useEffect, useMemo, useState } from 'react';
import { locationService } from '@/shared/services/locationService';

const INITIAL_FORM = {
  name: '',
  address: '',
  locationUrl: '',
};

export function useAdminLocationsVM() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);

  const loadLocations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await locationService.getAll();
      setLocations(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Erro ao carregar os locais');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLocations();
  }, []);

  const resetForm = () => {
    setForm(INITIAL_FORM);
    setEditingId(null);
  };

  const setField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const startEdit = (location) => {
    setEditingId(location.id);
    setForm({
      name: location.name || '',
      address: location.address || '',
      locationUrl: location.locationUrl || '',
    });
  };

  const saveLocation = async () => {
    try {
      setSubmitting(true);

      const payload = {
        name: form.name.trim(),
        address: form.address.trim() || null,
        locationUrl: form.locationUrl.trim() || null,
      };

      if (editingId) {
        const saved = await locationService.update(editingId, payload);
        setLocations((prev) => prev.map((item) => (item.id === editingId ? saved : item)));
      } else {
        const saved = await locationService.create(payload);
        setLocations((prev) => [...prev, saved]);
      }

      resetForm();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Erro ao salvar o local' };
    } finally {
      setSubmitting(false);
    }
  };

  const deleteLocation = async (id) => {
    try {
      await locationService.remove(id);
      setLocations((prev) => prev.filter((item) => item.id !== id));

      if (editingId === id) {
        resetForm();
      }

      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Erro ao excluir o local' };
    }
  };

  const sortedLocations = useMemo(
    () => [...locations].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [locations]
  );

  return {
    locations: sortedLocations,
    loading,
    submitting,
    error,
    form,
    isEditing: !!editingId,

    setField,
    resetForm,
    startEdit,
    saveLocation,
    deleteLocation,
    reload: loadLocations,
  };
}
