// frontend/src/components/FieldManager.jsx
import React from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { FaGripVertical, FaTrash, FaEdit, FaCheck, FaTimes } from 'react-icons/fa';

function SortableField({ field, availableTypes, onUpdate, onRemove, isEditing, onToggleEdit }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: field.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const [localName, setLocalName] = React.useState(field.name);
  const [localType, setLocalType] = React.useState(field.type);

  const handleSave = () => {
    onUpdate(field.id, { name: localName, type: localType });
    onToggleEdit(field.id);
  };

  const handleCancel = () => {
    setLocalName(field.name);
    setLocalType(field.type);
    onToggleEdit(field.id);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group relative flex items-center gap-4 p-4 rounded-xl border transition-all duration-300 ${isEditing
          ? 'bg-indigo-600/10 border-indigo-500/50 shadow-[0_0_20px_rgba(79,70,229,0.1)]'
          : 'bg-slate-900/40 border-white/5 hover:border-white/10 hover:bg-slate-900/60'
        }`}
    >
      <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-slate-600 hover:text-slate-400 transition-colors">
        <FaGripVertical />
      </div>

      <div className="flex-1 flex items-center gap-4">
        {isEditing ? (
          <div className="flex-1 flex items-center gap-3">
            <input
              type="text"
              value={localName}
              onChange={(e) => setLocalName(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
              placeholder="Field name"
            />
            <select
              value={localType}
              onChange={(e) => setLocalType(e.target.value)}
              className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
            >
              {availableTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-slate-200 truncate">{field.name}</span>
              <span className="px-2 py-0.5 bg-slate-800 text-slate-400 text-[10px] font-bold uppercase tracking-wider rounded border border-white/5">
                {field.type}
              </span>
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {isEditing ? (
          <>
            <button onClick={handleSave} className="p-2 text-emerald-400 hover:bg-emerald-400/10 rounded-lg transition-colors">
              <FaCheck />
            </button>
            <button onClick={handleCancel} className="p-2 text-rose-400 hover:bg-rose-400/10 rounded-lg transition-colors">
              <FaTimes />
            </button>
          </>
        ) : (
          <>
            <button
              onClick={() => onToggleEdit(field.id)}
              className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-400/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
            >
              <FaEdit />
            </button>
            <button
              onClick={() => onRemove(field.id)}
              className="p-2 text-slate-500 hover:text-rose-400 hover:bg-rose-400/10 rounded-lg transition-all opacity-0 group-hover:opacity-100"
            >
              <FaTrash />
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function FieldManager({ fields, availableTypes, onAddField, onRemoveField, onUpdateField, onReorderFields }) {
  const [editingField, setEditingField] = React.useState(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;

    if (active.id !== over.id) {
      const oldIndex = fields.findIndex((field) => field.id === active.id);
      const newIndex = fields.findIndex((field) => field.id === over.id);
      const newOrder = arrayMove(fields, oldIndex, newIndex);
      onReorderFields(newOrder);
    }
  };

  const toggleEdit = (fieldId) => {
    setEditingField(editingField === fieldId ? null : fieldId);
  };

  return (
    <div className="glass-card">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-xl font-bold text-white mb-1">Schema Definition</h2>
          <p className="text-slate-500 text-xs">Configure the fields for your synthetic dataset.</p>
        </div>
        <button onClick={onAddField} className="btn-primary flex items-center gap-2 text-sm">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add Field
        </button>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragEnd={handleDragEnd}
      >
        <SortableContext
          items={fields.map(f => f.id)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-3">
            {fields.length === 0 ? (
              <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-2xl">
                <p className="text-slate-500 text-sm">No fields defined yet. Click "Add Field" to start.</p>
              </div>
            ) : (
              fields.map((field) => (
                <SortableField
                  key={field.id}
                  field={field}
                  availableTypes={availableTypes}
                  onUpdate={onUpdateField}
                  onRemove={onRemoveField}
                  isEditing={editingField === field.id}
                  onToggleEdit={toggleEdit}
                />
              ))
            )}
          </div>
        </SortableContext>
      </DndContext>

      <div className="mt-10 pt-8 border-t border-white/5">
        <h3 className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-4">Supported Generators</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {availableTypes.map(type => (
            <div key={type.value} className="bg-slate-950/50 border border-white/5 p-3 rounded-xl hover:border-indigo-500/30 transition-colors">
              <div className="text-xs font-bold text-slate-300">{type.label}</div>
              <div className="text-[10px] text-slate-500 leading-tight mt-1 truncate">{type.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default FieldManager;