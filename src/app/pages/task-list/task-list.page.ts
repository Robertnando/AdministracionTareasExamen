// src/app/pages/task-list/task-list.page.ts
import { Component, computed, effect, signal } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonList,
  IonItem,
  IonLabel,
  IonBadge,
  IonChip,
  IonSearchbar,
  IonSegment,
  IonSegmentButton,
  IonFab,
  IonFabButton,
  IonReorderGroup,
  IonReorder,
  IonToggle,
  IonText,
  IonInput,
  IonTextarea,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular/standalone';

import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { NgFor, NgIf, NgClass, DatePipe } from '@angular/common';
import { TaskService } from '../../services/task.service';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../../models/task.model';
import { addIcons } from 'ionicons';
import { addCircle, calendar, list, trash, create, checkmarkCircle, download } from 'ionicons/icons';


type ViewMode = 'list' | 'calendar';

@Component({
  selector: 'app-task-list',
  standalone: true,
  templateUrl: './task-list.page.html',
  styleUrls: ['./task-list.page.scss'],
  imports: [
    // Ionic
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonList,
    IonItem,
    IonLabel,
    IonBadge,
    IonChip,
    IonSearchbar,
    IonSegment,
    IonSegmentButton,
    IonFab,
    IonFabButton,
    IonReorderGroup,
    IonReorder,
    IonToggle,
    IonText,
    IonInput,
    IonTextarea,
    IonSelect,
    IonSelectOption,
    // Angular
    FormsModule,
    ReactiveFormsModule,
    NgFor,
    NgIf,
    NgClass,
    DatePipe,
  ],
})
export class TaskListPage {
  // Estado UI
  viewMode: ViewMode = 'list';
  showForm = false;
  isEditing = false;
  editingId: string | null = null;

  search = signal('');
  filterCategory = signal<TaskCategory | 'all'>('all');
  filterPriority = signal<TaskPriority | 'all'>('all');
  filterStatus = signal<TaskStatus | 'all'>('all');

  form: FormGroup;

  // Para resaltar tareas próximas a vencer
  dueSoon = computed(() => this.taskService.getTasksDueSoon(24));

  tasks = signal<Task[]>([]);

  // Versión filtrada + buscada
  filteredTasks = computed(() => {
    const query = this.search().toLowerCase().trim();
    const cat = this.filterCategory();
    const prio = this.filterPriority();
    const stat = this.filterStatus();

    return this.tasks().filter(t => {
      if (cat !== 'all' && t.category !== cat) return false;
      if (prio !== 'all' && t.priority !== prio) return false;
      if (stat !== 'all' && t.status !== stat) return false;

      if (!query) return true;
      return (
        t.title.toLowerCase().includes(query) ||
        (t.description ?? '').toLowerCase().includes(query) ||
        (t.notes ?? '').toLowerCase().includes(query)
      );
    });
  });

  // Agrupación por fecha para "vista calendario" (simplificada)
  calendarGroups = computed(() => {
    const groups: { date: string; tasks: Task[] }[] = [];
    const byDate: Record<string, Task[]> = {};

    this.filteredTasks().forEach(t => {
      const dateKey = t.dueDate.slice(0, 10); // YYYY-MM-DD
      if (!byDate[dateKey]) byDate[dateKey] = [];
      byDate[dateKey].push(t);
    });

    Object.keys(byDate)
      .sort()
      .forEach(date => {
        groups.push({
          date,
          tasks: byDate[date].sort(
            (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime(),
          ),
        });
      });

    return groups;
  });

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
  ) {
    addIcons({ addCircle, calendar, list, trash, create, checkmarkCircle, download });

    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      category: ['personal', Validators.required],
      priority: ['medium', Validators.required],
      status: ['initial', Validators.required],
      dueDate: ['', Validators.required],
      reminderDate: [''],
      notes: [''],
    });

    // Escuchamos el servicio
    effect(() => {
      this.taskService.tasks$.subscribe(tasks => {
        this.tasks.set(tasks);
      });
    });
  }

  toggleView(mode: ViewMode) {
    this.viewMode = mode;
  }

    exportTasks() {
    const tasks = this.tasks();
    if (!tasks.length) {
      alert('No hay tareas para exportar.');
      return;
    }

    const json = JSON.stringify(tasks, null, 2);

    // Intentar copiar al portapapeles
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(json)
        .then(() => {
          alert(
            'Copia de seguridad generada y copiada al portapapeles.\n\n' +
            'Pega el contenido en un archivo .json para guardarlo como respaldo.'
          );
        })
        .catch(() => {
          this.showExportPrompt(json);
        });
    } else {
      this.showExportPrompt(json);
    }
  }

  private showExportPrompt(json: string) {
    alert(
      'Copia y pega el siguiente JSON en un archivo .json para tu respaldo:\n\n' +
      json
    );
  }


  openNewTaskForm() {
    this.showForm = true;
    this.isEditing = false;
    this.editingId = null;
    this.form.reset({
      title: '',
      description: '',
      category: 'personal',
      priority: 'medium',
      status: 'initial',
      dueDate: '',
      reminderDate: '',
      notes: '',
    });
  }

  openEditTask(task: Task) {
    this.showForm = true;
    this.isEditing = true;
    this.editingId = task.id;
    this.form.setValue({
      title: task.title,
      description: task.description ?? '',
      category: task.category,
      priority: task.priority,
      status: task.status,
      dueDate: task.dueDate,
      reminderDate: task.reminderDate ?? '',
      notes: task.notes ?? '',
    });
  }

  closeForm() {
    this.showForm = false;
    this.isEditing = false;
    this.editingId = null;
  }

  saveTask() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.value as {
      title: string;
      description?: string;
      category: TaskCategory;
      priority: TaskPriority;
      status: TaskStatus;
      dueDate: string;
      reminderDate?: string;
      notes?: string;
    };

    if (this.isEditing && this.editingId) {
      this.taskService.updateTask(this.editingId, value);
    } else {
      this.taskService.addTask(value);
    }

    this.closeForm();
  }

  deleteTask(task: Task) {
    if (confirm(`¿Eliminar la tarea "${task.title}"?`)) {
      this.taskService.deleteTask(task.id);
    }
  }

  toggleCompleted(task: Task, ev: CustomEvent) {
    const completed = (ev.detail as any).checked;
    this.taskService.markCompleted(task.id, completed);
  }

  handleReorder(ev: CustomEvent) {
    const detail = ev.detail as any;
    const from = detail.from as number;
    const to = detail.to as number;

    const current = [...this.filteredTasks()];
    const [moved] = current.splice(from, 1);
    current.splice(to, 0, moved);

    // Reordenamos respecto a la lista completa original
    const idsInOrder = this.tasks()
      .filter(t => !this.search() || current.some(c => c.id === t.id)) // mantiene las otras al final
      .map(t => t.id);

    // Ajustamos con el orden de current al frente
    const reorderedUnique: string[] = [];
    current.forEach(t => {
      if (!reorderedUnique.includes(t.id)) reorderedUnique.push(t.id);
    });
    this.tasks()
      .filter(t => !reorderedUnique.includes(t.id))
      .forEach(t => reorderedUnique.push(t.id));

    this.taskService.reorderTasks(reorderedUnique);
    detail.complete();
  }

  getPriorityColor(priority: TaskPriority): string {
    switch (priority) {
      case 'high':
        return 'danger';
      case 'medium':
        return 'warning';
      default:
        return 'success';
    }
  }

  getStatusColor(status: TaskStatus): string {
    switch (status) {
      case 'initial':
        return 'medium';
      case 'in-progress':
        return 'primary';
      case 'completed':
        return 'success';
    }
  }

  isDueSoon(task: Task): boolean {
    return this.dueSoon().some(t => t.id === task.id);
  }

  // Helper para saber si un control tiene error
  hasError(controlName: string, error: string): boolean {
    const c = this.form.get(controlName);
    return !!c && c.touched && c.hasError(error);
  }

  onCategoryChange(ev: any) {
    const value = (ev.detail?.value ?? 'all') as 'all' | TaskCategory;
    this.filterCategory.set(value);
  }

  onPriorityChange(ev: any) {
    const value = (ev.detail?.value ?? 'all') as 'all' | TaskPriority;
    this.filterPriority.set(value);
  }

  onStatusChange(ev: any) {
    const value = (ev.detail?.value ?? 'all') as 'all' | TaskStatus;
    this.filterStatus.set(value);
  }

}
