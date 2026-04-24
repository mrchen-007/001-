import { useState, useEffect, useCallback } from 'react';
import { storage } from '@/lib/storage';
import type { CodeSnippet } from '@/lib/types';

export function useCode() {
  const [codes, setCodes] = useState<CodeSnippet[]>([]);
  const [loading, setLoading] = useState(true);

  // 加载代码片段
  useEffect(() => {
    const loadCodes = async () => {
      try {
        const data = await storage.getAllCodes();
        setCodes(data as CodeSnippet[]);
      } catch (error) {
        console.error('Failed to load codes:', error);
      } finally {
        setLoading(false);
      }
    };
    loadCodes();
  }, []);

  // 创建代码片段
  const createCode = useCallback(async (data: Omit<CodeSnippet, 'id' | 'createdAt' | 'updatedAt'>) => {
    const id = `C${Date.now()}`;
    const now = new Date().toISOString();
    const code: CodeSnippet = {
      ...data,
      id,
      createdAt: now,
      updatedAt: now,
    };
    await storage.saveCode(code);
    setCodes(prev => [...prev, code]);
    return code;
  }, []);

  // 更新代码片段
  const updateCode = useCallback(async (id: string, data: Partial<CodeSnippet>) => {
    const existing = codes.find(c => c.id === id);
    if (!existing) return;

    const updated = {
      ...existing,
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await storage.saveCode(updated);
    setCodes(prev => prev.map(c => c.id === id ? updated : c));
  }, [codes]);

  // 删除代码片段
  const deleteCode = useCallback(async (id: string) => {
    await storage.deleteCode(id);
    setCodes(prev => prev.filter(c => c.id !== id));
  }, []);

  // 按标签搜索
  const getByTag = useCallback((tag: string) => {
    return codes.filter(c => c.tags.includes(tag));
  }, [codes]);

  // 按语言搜索
  const getByLanguage = useCallback((language: string) => {
    return codes.filter(c => c.language === language);
  }, [codes]);

  // 获取所有标签
  const getAllTags = useCallback(() => {
    const tags = new Set<string>();
    codes.forEach(c => c.tags.forEach(t => tags.add(t)));
    return Array.from(tags);
  }, [codes]);

  return {
    codes,
    loading,
    createCode,
    updateCode,
    deleteCode,
    getByTag,
    getByLanguage,
    getAllTags,
  };
}