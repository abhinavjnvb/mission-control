'use client';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { User, Calendar, AlertCircle, GripVertical, Trash2 } from 'lucide-react';
import { useMissionControl } from '@/lib/store';
import { useState } from 'react';

interface TaskCardProps {
  id: string;
  title: string;
  assignee: string | null;
  status: string;
  priority: string;
  dueDate: string;
}

const priorityColors = {
  high: 'text-red-400 bg-red-400/10',
  medium: 'text-amber-400 bg-amber-400/10',
  low: 'text-slate-400 bg-slate-400/10',
};

export function TaskCard({ id, title, assignee, priority, dueDate }: TaskCardProps) {
  const { deleteTask } = useMissionControl();
  const [isHovering, setIsHovering] = useState(false);
  
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-slate-800 border border-slate-700 rounded-lg p-4 hover:border-slate-600 transition-colors group relative"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 text-slate-600 hover:text-slate-400 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="w-4 h-4" />
        </button>
        
        <div className="flex-1">
          <div className="flex items-start justify-between mb-2">
            <span className={`text-xs px-2 py-1 rounded-full ${priorityColors[priority as keyof typeof priorityColors]}`}>
              {priority}
            </span>
            {priority === 'high' && <AlertCircle className="w-4 h-4 text-red-400" />}
          </div>
          
          <h4 className="font-medium text-slate-100 mb-3 group-hover:text-emerald-400 transition-colors">
            {title}
          </h4>
          
          <div className="flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{assignee || 'Unassigned'}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              <span>{dueDate}</span>
            </div>
          </div>
        </div>
        
        {isHovering && (
          <button
            onClick={() => deleteTask(id)}
            className="text-slate-600 hover:text-red-400 transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
