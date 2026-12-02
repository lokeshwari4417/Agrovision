import { useState, useMemo } from 'react';
import {
  CalendarCheck2,
  Plus,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Search,
  X,
} from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { storageService } from '../services/storageService';
import { CROPS_DATA } from '../data/cropsData';

const TASK_CATEGORIES = ['Irrigation', 'Fertilization', 'Scouting', 'Planting', 'Harvesting', 'Maintenance'];
const PRIORITIES = ['Low', 'Medium', 'High'];

const EMPTY_FORM = {
  title: '',
  description: '',
  cropName: 'Tomato',
  category: 'Scouting',
  dueDate: new Date().toISOString().slice(0, 10),
  priority: 'Medium',
};

export default function FarmActivityPlanner() {
  const [tasks, setTasks] = useState(() => storageService.getFarmTasks());
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [formError, setFormError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (task) => {
    setEditingId(task.id);
    setForm({
      title: task.title || '',
      description: task.description || '',
      cropName: task.cropName || 'Tomato',
      category: task.category || 'Scouting',
      dueDate: task.dueDate || '',
      priority: task.priority || 'Medium',
    });
    setFormError('');
    setFormOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError('Activity title is required.');
      return;
    }
    if (!form.dueDate) {
      setFormError('Due date is required.');
      return;
    }

    if (editingId) {
      const updated = storageService.updateFarmTask(editingId, {
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      setTasks(updated);
    } else {
      storageService.addFarmTask({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      setTasks(storageService.getFarmTasks());
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const handleToggle = (task) => {
    const updated = storageService.updateFarmTask(task.id, { completed: !task.completed });
    setTasks(updated);
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const updated = storageService.deleteFarmTask(deleteTarget.id);
    setTasks(updated);
    setDeleteTarget(null);
  };

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tasks.filter((t) => {
      const matchSearch =
        !q ||
        t.title?.toLowerCase().includes(q) ||
        t.cropName?.toLowerCase().includes(q) ||
        t.description?.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Completed' && t.completed) ||
        (statusFilter === 'Upcoming' && !t.completed);
      const matchCat = categoryFilter === 'All' || t.category === categoryFilter;
      return matchSearch && matchStatus && matchCat;
    });
  }, [tasks, search, statusFilter, categoryFilter]);

  const completedCount = tasks.filter((t) => t.completed).length;
  const pct = tasks.length > 0 ? Math.round((completedCount / tasks.length) * 100) : 0;

  return (
    <div className="page-enter space-y-6">
      <PageHeader
        badge="Local Task Manager"
        title="Farm Activity Planner"
        subtitle="Create, edit, filter, and track field activities stored securely in your browser."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#153D2B] text-white text-sm font-semibold hover:bg-[#0F2D1F] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Activity
          </button>
        }
      />

      {/* Progress Bar */}
      <div className="agro-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#55685D]">
            Completion Progress
          </p>
          <p className="text-xl font-extrabold text-[#153D2B] mt-0.5">
            {completedCount} of {tasks.length} activities completed ({pct}%)
          </p>
        </div>
        <div className="w-full sm:w-64 h-3 rounded-full bg-[#E2EAE4] overflow-hidden">
          <div
            className="h-full bg-[#23834D] rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form onSubmit={handleSave} className="agro-card max-w-lg w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#153D2B]">
                {editingId ? 'Edit Farm Activity' : 'Create Farm Activity'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-[#55685D] hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label htmlFor="task-title" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Activity Title *
              </label>
              <input
                id="task-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Inspect tomato lower leaves for early blight"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
            </div>

            <div>
              <label htmlFor="task-desc" className="block text-sm font-semibold text-[#153D2B] mb-1">
                Description
              </label>
              <textarea
                id="task-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional field notes..."
                className="w-full px-3.5 py-2 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="task-crop" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Crop
                </label>
                <select
                  id="task-crop"
                  value={form.cropName}
                  onChange={(e) => setForm({ ...form, cropName: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm"
                >
                  {CROPS_DATA.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="General / All">General / All</option>
                </select>
              </div>

              <div>
                <label htmlFor="task-cat" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Category
                </label>
                <select
                  id="task-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm"
                >
                  {TASK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="task-date" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Due Date *
                </label>
                <input
                  id="task-date"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm"
                />
              </div>

              <div>
                <label htmlFor="task-prio" className="block text-sm font-semibold text-[#153D2B] mb-1">
                  Priority
                </label>
                <select
                  id="task-prio"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formError && <p className="text-xs text-red-600">{formError}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 rounded-xl border border-[#E2EAE4] text-sm font-semibold text-[#24352B] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#153D2B] text-white text-sm font-semibold hover:bg-[#0F2D1F] cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Add Activity'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filters */}
      <div className="agro-card p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#55685D] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activities..."
            aria-label="Search activities"
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-sm focus:bg-white focus:border-[#23834D] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Upcoming', 'Completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#153D2B] text-white'
                  : 'bg-[#F7FAF5] text-[#24352B] border border-[#E2EAE4]'
              }`}
            >
              {st}
            </button>
          ))}
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-[#E2EAE4] bg-[#F7FAF5] text-xs font-semibold text-[#153D2B]"
          >
            <option value="All">All Categories</option>
            {TASK_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Task List */}
      {tasks.length === 0 ? (
        <EmptyState
          icon={CalendarCheck2}
          title="No Farm Activities Yet"
          description="Keep track of irrigation schedules, fertilizer applications, and leaf scouting by adding your first farm activity."
          actionLabel="Create First Activity"
          onAction={openCreate}
        />
      ) : filteredTasks.length === 0 ? (
        <div className="agro-card p-8 text-center text-sm text-[#55685D]">
          No activities match your current filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`agro-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                task.completed ? 'opacity-75 bg-[#F7FAF5]' : ''
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <button
                  type="button"
                  onClick={() => handleToggle(task)}
                  aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
                  className="mt-0.5 text-[#23834D] hover:text-[#153D2B] cursor-pointer shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <Circle className="w-5 h-5 text-[#9AB8A2]" />
                  )}
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-bold text-sm sm:text-base text-[#153D2B] ${
                        task.completed ? 'line-through' : ''
                      }`}
                    >
                      {task.title}
                    </h3>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#DDF3E3] text-[#153D2B]">
                      {task.category}
                    </span>
                    <span
                      className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                        task.priority === 'High'
                          ? 'bg-red-50 text-red-700'
                          : task.priority === 'Medium'
                            ? 'bg-amber-50 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-xs text-[#55685D] mt-1">{task.description}</p>
                  )}
                  <p className="text-[11px] text-[#55685D] mt-1.5">
                    Crop: <strong>{task.cropName}</strong> • Due: <strong>{task.dueDate}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => openEdit(task)}
                  aria-label="Edit activity"
                  className="p-2 rounded-lg border border-[#E2EAE4] text-[#153D2B] hover:bg-[#F7FAF5] cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(task)}
                  aria-label="Delete activity"
                  className="p-2 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Farm Activity?"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
