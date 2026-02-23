'use client';

import { DndContext, DragEndEvent, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, arrayMove, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { useMissionControl } from '@/lib/store';
import { TaskCard } from './TaskCard';
import { useState } from 'react';
import { Plus, X } from 'lucide-react';

const columns = [
  { id: 'backlog', title: 'Backlog', color: 'border-slate-600' },
  { id: 'in_progress', title: 'In Progress', color: 'border-blue-500' },
  { id: 'review', title: 'Review', color: 'border-amber-500' },
  { id: 'done', title: 'Done', color: 'border-emerald-500' },
];

export function KanbanBoard() {
  const { tasks, moveTask, addTask } = useMissionControl();
  const [isAdding, setIsAdding] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 5 } })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const activeId = active.id as string;
    const overId = over.id as string;
    
    // Check if dropped on a column
    const columnIds = columns.map(c => c.id);
    if (columnIds.includes(overId)) {
      moveTask(activeId, overId as any);
      return;
    }
    
    // Check if dropped on another task
    const overTask = tasks.find(t => t.id === overId);
    if (overTask && overTask.id !== activeId) {
      moveTask(activeId, overTask.status);
    }
  };

  const handleAddTask = (columnId: string) => {
    if (!newTaskTitle.trim()) return;
    
    const newTask = {
      id: Date.now().toString(),
      title: newTaskTitle,
      assignee: null,
      status: columnId as any,
      priority: 'medium' as const,
      dueDate: 'No date',
    };
    
    addTask(newTask);
    setNewTaskTitle('');
    setIsAdding(null);
  };

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {columns.map((column) => (
          <Column
            key={column.id}
            column={column}
            tasks={tasks.filter(t => t.status === column.id)}
            isAdding={isAdding === column.id}
            onAddClick={() => setIsAdding(column.id)}
            onCancelAdd={() => { setIsAdding(null); setNewTaskTitle(''); }}
            onSubmitAdd={() => handleAddTask(column.id)}
            newTaskTitle={newTaskTitle}
            onTitleChange={setNewTaskTitle}
          />
        ))}
      </div>
    </DndContext>
  );
}

function Column({ 
  column, 
  tasks, 
  isAdding, 
  onAddClick, 
  onCancelAdd, 
  onSubmitAdd,
  newTaskTitle,
  onTitleChange 
}: {
  column: typeof columns[0];
  tasks: any[];
  isAdding: boolean;
  onAddClick: () => void;
  onCancelAdd: () => void;
  onSubmitAdd: () => void;
  newTaskTitle: string;
  onTitleChange: (v: string) => void;
}) {
  return (
    <div className="bg-slate-900/50 rounded-xl min-h-[500px]">
      <div className={`p-4 border-b-2 ${column.color}`}>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-100">{column.title}</h3>
          <span className="text-xs text-slate-500 bg-slate-800 px-2 py-1 rounded-full">
            {tasks.length}
          </span>
        </div>
      </div>
      
      <div className="p-4 space-y-3">
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} {...task} />
          ))}
        </SortableContext>
        
        {isAdding ? (
          <div className="bg-slate-800 border border-slate-700 rounded-lg p-3">
            <input
              type="text"
              value={newTaskTitle}
              onChange={(e) => onTitleChange(e.target.value)}
              placeholder="Enter task title..."
              className="w-full bg-transparent text-slate-100 placeholder-slate-500 text-sm focus:outline-none mb-2"
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') onSubmitAdd();
                if (e.key === 'Escape') onCancelAdd();
              }}
            />
            <div className="flex gap-2">
              <button
                onClick={onSubmitAdd}
                className="px-3 py-1 bg-emerald-500 text-slate-950 rounded text-xs font-medium hover:bg-emerald-600 transition-colors"
              >
                Add
              </button>
              <button
                onClick={onCancelAdd}
                className="p-1 text-slate-500 hover:text-slate-300 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={onAddClick}
            className="w-full py-2 text-slate-500 hover:text-slate-300 text-sm transition-colors flex items-center justify-center gap-1"
          >
            <Plus className="w-4 h-4" />
            Add task
          </button>
        )}
      </div>
    </div>
  );
}
