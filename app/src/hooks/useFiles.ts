import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/lib/storage';
import type { FileRecord } from '@/lib/types';

export function useFiles() {
  const [files, setFiles] = useState<FileRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载文件列表
  useEffect(() => {
    const loadFiles = async () => {
      try {
        const data = await storage.getAllFiles();
        setFiles(data as FileRecord[]);
      } catch (error) {
        console.error('Failed to load files:', error);
      } finally {
        setLoading(false);
      }
    };
    loadFiles();
  }, []);

  // 添加文件（手动创建或导入）
  const addFile = useCallback(async (data: Omit<FileRecord, 'id' | 'createdAt' | 'synced' | 'localModified'>) => {
    const id = `F${Date.now()}`;
    const file: FileRecord = {
      ...data,
      id,
      synced: false,
      localModified: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    await storage.saveFile(file);
    setFiles(prev => [...prev, file]);
    return file;
  }, []);

  // 更新文件
  const updateFile = useCallback(async (id: string, data: Partial<FileRecord>) => {
    const existing = files.find(f => f.id === id);
    if (!existing) return;

    const updated = {
      ...existing,
      ...data,
      localModified: new Date().toISOString(),
    };
    await storage.saveFile(updated);
    setFiles(prev => prev.map(f => f.id === id ? updated : f));
  }, [files]);

  // 删除文件
  const deleteFile = useCallback(async (id: string) => {
    await storage.deleteFile(id);
    setFiles(prev => prev.filter(f => f.id !== id));
  }, []);

  // 标记同步状态
  const markSynced = useCallback(async (id: string) => {
    const file = files.find(f => f.id === id);
    if (file) {
      const updated = {
        ...file,
        synced: true,
        cloudModified: new Date().toISOString(),
      };
      await storage.saveFile(updated);
      setFiles(prev => prev.map(f => f.id === id ? updated : f));
    }
  }, [files]);

  // 统计信息
  const getStats = useCallback(() => {
    const byType = files.reduce((acc, f) => {
      acc[f.type] = (acc[f.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const syncedCount = files.filter(f => f.synced).length;
    const unsyncedCount = files.length - syncedCount;

    return {
      total: files.length,
      byType,
      synced: syncedCount,
      unsynced: unsyncedCount,
    };
  }, [files]);

  return {
    files,
    loading,
    addFile,
    updateFile,
    deleteFile,
    markSynced,
    getStats,
  };
}