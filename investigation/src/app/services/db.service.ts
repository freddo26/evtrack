import { Injectable } from '@angular/core';
import { openDB, DBSchema } from 'idb';

interface CaseDB extends DBSchema {
  cases: {
    key: string;
    value: {
      id: string;
      name: string;
      status: string;
      verifiedBy: string;
      progress: string;
      picture?: string;
      adminMessage?: string;
      createdAt?: Date;
    };
  };
  files: {
    key: number;
    value: {
      caseID: string;
      filename: string;
      data: string;
      type: 'crime_scene' | 'evidence' | 'report';
      uploadedAt: Date;
    };
  };
  logs: {
    key: number;
    value: {
      caseID: string;
      caseName: string;
      userBadge: string;
      filename: string;
      uploadedAt: Date;
    };
  };
}

@Injectable({
  providedIn: 'root',
})
export class DbService {
  dbPromise = openDB<CaseDB>('policeDB', 8, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('cases')) {
        db.createObjectStore('cases', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('files')) {
        db.createObjectStore('files', { keyPath: 'id', autoIncrement: true });
      }
      if (db.objectStoreNames.contains('logs')) {
        db.deleteObjectStore('logs');
      }
      db.createObjectStore('logs', { keyPath: 'id', autoIncrement: true });
    },
  });

  // --- CASE METHODS ---
  async getAllCases() {
    const db = await this.dbPromise;
    return db.getAll('cases');
  }

  async addCase(caseData: any) {
    const db = await this.dbPromise;
    return db.add('cases', caseData);
  }

  async updateCase(caseData: any) {
    const db = await this.dbPromise;
    const existing = await db.get('cases', caseData.id);
    if (!existing) {
      return db.add('cases', caseData);
    } else {
      return db.put('cases', { ...existing, ...caseData });
    }
  }

  async updateCaseStatus(caseId: string, newStatus: string, message: string = '') {
    const db = await this.dbPromise;
    const existing = await db.get('cases', caseId);
    if (existing) {
      existing.status = newStatus;
      existing.adminMessage = message;
      await db.put('cases', existing);
      return true;
    }
    return false;
  }

  // --- FILE METHODS ---
  async addFile(file: any) {
    const db = await this.dbPromise;
    return db.add('files', { ...file, uploadedAt: new Date() });
  }

  async getFilesByCase(caseID: string) {
    const db = await this.dbPromise;
    const allFiles = await db.getAll('files');
    return allFiles.filter(f => f.caseID === caseID);
  }

  async getAllFiles() {
    const db = await this.dbPromise;
    return db.getAll('files');
  }

  // --- LOG METHODS (Fixes homepage and activitylog errors) ---
  async addLog(log: any) {
    const db = await this.dbPromise;
    return db.add('logs', { ...log, uploadedAt: new Date() });
  }

  async getAllActivityLogs() {
    const db = await this.dbPromise;
    return await db.getAll('logs');
  }
}