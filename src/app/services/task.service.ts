// src/app/services/task.service.ts
import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../models/task.model';

const STORAGE_KEY = 'administracion_tareas_examen';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private _tasks$ = new BehaviorSubject<Task[]>([]);
  tasks$ = this._tasks$.asObservable();

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const data: Task[] = JSON.parse(raw);
        this._tasks$.next(data);
      }
    } catch (e) {
      console.error('Error loading tasks from storage', e);
      this._tasks$.next([]);
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this._tasks$.value));
    } catch (e) {
      console.error('Error saving tasks to storage', e);
    }
  }

  get tasks(): Task[] {
    return this._tasks$.value;
  }

  addTask(input: {
    title: string;
    description?: string;
    category: TaskCategory;
    priority: TaskPriority;
    status: TaskStatus;
    dueDate: string;
    reminderDate?: string;
    notes?: string;
  }): Task {
    const now = new Date().toISOString();
    const task: Task = {
      id: crypto.randomUUID(),
      title: input.title,
      description: input.description || '',
      category: input.category,
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate,
      reminderDate: input.reminderDate,
      notes: input.notes || '',
      completed: input.status === 'completed',
      createdAt: now,
      updatedAt: now,
    };

    const updated = [...this.tasks, task];
    this._tasks$.next(updated);
    this.saveToStorage();
    return task;
  }

  updateTask(id: string, changes: Partial<Task>): Task | null {
    const updated = this.tasks.map(t => {
      if (t.id === id) {
        const merged: Task = {
          ...t,
          ...changes,
          updatedAt: new Date().toISOString(),
        };
        // sincronizar completed <-> status
        if (merged.status === 'completed') {
          merged.completed = true;
        } else if (changes.completed === false) {
          merged.status = 'initial';
        }
        return merged;
      }
      return t;
    });
    this._tasks$.next(updated);
    this.saveToStorage();
    return updated.find(t => t.id === id) ?? null;
  }

  deleteTask(id: string) {
    const updated = this.tasks.filter(t => t.id !== id);
    this._tasks$.next(updated);
    this.saveToStorage();
  }

  reorderTasks(idsInOrder: string[]) {
    const byId = new Map(this.tasks.map(t => [t.id, t]));
    const reordered: Task[] = [];
    idsInOrder.forEach(id => {
      const t = byId.get(id);
      if (t) reordered.push(t);
    });
    this._tasks$.next(reordered);
    this.saveToStorage();
  }

  markCompleted(id: string, completed = true) {
    this.updateTask(id, {
      completed,
      status: completed ? 'completed' : 'initial',
    });
  }

  // Utilidad: detectar tareas próximas a vencer (solo para resaltar, no notificación del SO)
  getTasksDueSoon(hours = 24): Task[] {
    const now = new Date();
    const limit = new Date(now.getTime() + hours * 60 * 60 * 1000);
    return this.tasks.filter(t => {
      const due = new Date(t.dueDate);
      return !t.completed && due >= now && due <= limit;
    });
  }
}
