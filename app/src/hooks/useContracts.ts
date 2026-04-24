import { useState, useEffect } from 'react';
import { storage } from '@/lib/storage';
import type { Contract } from '@/lib/types';

export function useContracts() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadContracts = async () => {
      try {
        const data = await storage.getAllContracts();
        setContracts(data as Contract[]);
      } catch (error) {
        console.error('Failed to load contracts:', error);
      } finally {
        setLoading(false);
      }
    };
    loadContracts();
  }, []);

  const createContract = async (data: Omit<Contract, 'id' | 'createdAt'>) => {
    const id = `C${Date.now()}`;
    const contract: Contract = {
      ...data,
      id,
      createdAt: new Date().toISOString(),
    };
    await storage.saveContract(contract);
    setContracts(prev => [...prev, contract]);
    return contract;
  };

  const updateContract = async (id: string, data: Partial<Contract>) => {
    const existing = contracts.find(c => c.id === id);
    if (!existing) return;

    const updated = { ...existing, ...data };
    await storage.saveContract(updated);
    setContracts(prev => prev.map(c => c.id === id ? updated : c));
  };

  const deleteContract = async (id: string) => {
    await storage.delete('contracts', id);
    setContracts(prev => prev.filter(c => c.id !== id));
  };

  // 按状态筛选
  const getByStatus = (status: Contract['status']) => {
    return contracts.filter(c => c.status === status);
  };

  return {
    contracts,
    loading,
    createContract,
    updateContract,
    deleteContract,
    getByStatus,
  };
}