// IndexedDB 存储封装
// 使用统一的数据存储方案，支持大容量数据

class IDBStorage {
  private dbName = 'CostManagementDB';
  private version = 1;
  private db: IDBDatabase | null = null;

  // 存储仓库配置
  private stores = {
    projects: 'projects',
    todos: 'todos',
    files: 'files',
    codes: 'codes',
    contracts: 'contracts',
    suppliers: 'suppliers',
  };

  // 初始化数据库
  async init(): Promise<void> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve();
      };

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // 项目台账
        if (!db.objectStoreNames.contains(this.stores.projects)) {
          const projectStore = db.createObjectStore(this.stores.projects, { keyPath: 'id' });
          projectStore.createIndex('createdAt', 'createdAt', { unique: false });
          projectStore.createIndex('status', 'status', { unique: false });
        }

        // 待办事项
        if (!db.objectStoreNames.contains(this.stores.todos)) {
          const todoStore = db.createObjectStore(this.stores.todos, { keyPath: 'id' });
          todoStore.createIndex('dueDate', 'dueDate', { unique: false });
          todoStore.createIndex('completed', 'completed', { unique: false });
          todoStore.createIndex('projectId', 'projectId', { unique: false });
        }

        // 文件记录
        if (!db.objectStoreNames.contains(this.stores.files)) {
          const fileStore = db.createObjectStore(this.stores.files, { keyPath: 'id' });
          fileStore.createIndex('projectId', 'projectId', { unique: false });
          fileStore.createIndex('type', 'type', { unique: false });
          fileStore.createIndex('synced', 'synced', { unique: false });
        }

        // 代码片段
        if (!db.objectStoreNames.contains(this.stores.codes)) {
          const codeStore = db.createObjectStore(this.stores.codes, { keyPath: 'id' });
          codeStore.createIndex('language', 'language', { unique: false });
          codeStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // 合同
        if (!db.objectStoreNames.contains(this.stores.contracts)) {
          const contractStore = db.createObjectStore(this.stores.contracts, { keyPath: 'id' });
          contractStore.createIndex('status', 'status', { unique: false });
        }

        // 供应商
        if (!db.objectStoreNames.contains(this.stores.suppliers)) {
          const supplierStore = db.createObjectStore(this.stores.suppliers, { keyPath: 'id' });
          supplierStore.createIndex('category', 'category', { unique: false });
        }
      };
    });
  }

  // 确保DB已初始化
  private async ensureDb(): Promise<IDBDatabase> {
    if (!this.db) {
      await this.init();
    }
    return this.db!;
  }

  // 通用：获取所有记录
  async getAll<T>(storeName: string): Promise<T[]> {
    const db = await this.ensureDb();
    return new Promise<T[]>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result as T[]);
    });
  }

  // 通用：根据ID获取
  async getById<T>(storeName: string, id: string): Promise<T | null> {
    const db = await this.ensureDb();
    return new Promise<T | null>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result || null);
    });
  }

  // 通用：保存记录
  async save<T>(storeName: string, data: T): Promise<void> {
    const db = await this.ensureDb();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // 通用：删除记录
  async delete(storeName: string, id: string): Promise<void> {
    const db = await this.ensureDb();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // 通用：清空仓库
  async clear(storeName: string): Promise<void> {
    const db = await this.ensureDb();
    return new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.clear();

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve();
    });
  }

  // 通用：查询（带索引）
  async query<T>(
    storeName: string,
    indexName: string,
    value: any
  ): Promise<T[]> {
    const db = await this.ensureDb();
    return new Promise<T[]>((resolve, reject) => {
      const transaction = db.transaction(storeName, 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result as T[]);
    });
  }

  // ---------- 特定存储方法 ----------

  // 项目相关
  async getAllProjects(): Promise<any[]> {
    return this.getAll('projects');
  }

  async getProjectById(id: string): Promise<any | null> {
    return this.getById('projects', id);
  }

  async saveProject(project: any): Promise<void> {
    // 自动计算核减额和核减率
    if (project.budgetValue && project.finalValue) {
      project.reduction = project.budgetValue - project.finalValue;
      project.reductionRate = project.budgetValue > 0
        ? ((project.reduction / project.budgetValue) * 100).toFixed(2)
        : 0;
    }
    project.updatedAt = new Date().toISOString();
    return this.save('projects', project);
  }

  async deleteProject(id: string): Promise<void> {
    // 删除项目时也删除相关待办和文件
    await this.delete('projects', id);
    // 删除关联待办
    const todos = await this.query('todos', 'projectId', id);
    await Promise.all(todos.map((t: any) => this.delete('todos', t.id)));
    // 删除关联文件
    const files = await this.query('files', 'projectId', id);
    await Promise.all(files.map((f: any) => this.delete('files', f.id)));
  }

  // 待办相关
  async getAllTodos(): Promise<any[]> {
    return this.getAll('todos');
  }

  async getPendingTodos(): Promise<any[]> {
    return this.query('todos', 'completed', false);
  }

  async saveTodo(todo: any): Promise<void> {
    return this.save('todos', todo);
  }

  async completeTodo(id: string): Promise<void> {
    const todo = await this.getById('todos', id);
    if (todo) {
      (todo as any).completed = true;
      await this.save('todos', todo);
    }
  }

  async deleteTodo(id: string): Promise<void> {
    await this.delete('todos', id);
  }

  // 文件相关
  async getAllFiles(): Promise<any[]> {
    return this.getAll('files');
  }

  async saveFile(file: any): Promise<void> {
    return this.save('files', file);
  }

  async deleteFile(id: string): Promise<void> {
    await this.delete('files', id);
  }

  // 代码片段相关
  async getAllCodes(): Promise<any[]> {
    return this.getAll('codes');
  }

  async saveCode(code: any): Promise<void> {
    return this.save('codes', code);
  }

  async deleteCode(id: string): Promise<void> {
    await this.delete('codes', id);
  }

  // 合同相关
  async getAllContracts(): Promise<any[]> {
    return this.getAll('contracts');
  }

  async saveContract(contract: any): Promise<void> {
    return this.save('contracts', contract);
  }

  // 供应商相关
  async getAllSuppliers(): Promise<any[]> {
    return this.getAll('suppliers');
  }

  async saveSupplier(supplier: any): Promise<void> {
    return this.save('suppliers', supplier);
  }
}

// 导出单例
export const storage = new IDBStorage();