import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import type { Supplier } from '@/lib/types';

export function useSuppliers() {
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadSuppliers = async () => {
      try {
        const data = await storage.getAllSuppliers();
        setSuppliers(data as Supplier[]);
      } catch (error) {
        console.error('Failed to load suppliers:', error);
      } finally {
        setLoading(false);
      }
    };
    loadSuppliers();
  }, []);

  const addSupplier = async (data: Omit<Supplier, 'id'>) => {
    const id = `S${Date.now()}`;
    const supplier: Supplier = { ...data, id };
    await storage.saveSupplier(supplier);
    setSuppliers(prev => [...prev, supplier]);
    return supplier;
  };

  const updateSupplier = async (id: string, data: Partial<Supplier>) => {
    const existing = suppliers.find(s => s.id === id);
    if (!existing) return;

    const updated = { ...existing, ...data };
    await storage.saveSupplier(updated);
    setSuppliers(prev => prev.map(s => s.id === id ? updated : s));
  };

  const deleteSupplier = async (id: string) => {
    await storage.delete('suppliers', id);
    setSuppliers(prev => prev.filter(s => s.id !== id));
  };

  return {
    suppliers,
    loading,
    addSupplier,
    updateSupplier,
    deleteSupplier,
  };
}