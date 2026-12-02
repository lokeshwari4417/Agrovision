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
import { useToast } from '../components/ui/useToast';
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
  const { showToast } = useToast();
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
      showToast('Farm activity updated.');
    } else {
      storageService.addFarmTask({
        ...form,
        title: form.title.trim(),
        description: form.description.trim(),
      });
      setTasks(storageService.getFarmTasks());
      showToast('Farm activity added.');
    }
    setFormOpen(false);
    setEditingId(null);
  };

  const handleToggle = (task) => {
    const updated = storageService.updateFarmTask(task.id, { completed: !task.completed });
    setTasks(updated);
    showToast(task.completed ? 'Marked as upcoming.' : 'Activity completed!', 'info');
  };

  const handleDelete = () => {
    if (!deleteTarget) return;
    const updated = storageService.deleteFarmTask(deleteTarget.id);
    setTasks(updated);
    setDeleteTarget(null);
    showToast('Farm activity deleted.', 'info');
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
    <div className="page-enter space-y-8">
      <PageHeader
        badge="Local Task Manager"
        title="Farm Activity Planner"
        subtitle="Create, edit, filter, and track field activities stored securely in your browser."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#456B50] text-white text-[15px] font-semibold hover:bg-[#253F2D] transition-colors cursor-pointer"
          >
            <Plus className="w-5 h-5" />
            New Activity
          </button>
        }
      />

      {/* Progress Bar */}
      <div className="agro-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[13px] font-bold uppercase tracking-wider text-[#788278]">
            Completion Progress
          </p>
          <p className="text-2xl font-extrabold text-[#253F2D] mt-0.5">
            {completedCount} of {tasks.length} activities completed ({pct}%)
          </p>
        </div>
        <div className="w-full sm:w-72 h-3.5 rounded-full bg-[#E9EDE6] overflow-hidden">
          <div
            className="h-full bg-[#456B50] rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Create / Edit Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#253F2D]/35 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
        >
          <form onSubmit={handleSave} className="agro-card max-w-lg w-full p-7 space-y-4 animate-[fadeSlideUp_0.18s_ease-out]">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-[#253F2D]">
                {editingId ? 'Edit Farm Activity' : 'Create Farm Activity'}
              </h2>
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                aria-label="Close modal"
                className="p-2 rounded-xl text-[#788278] hover:bg-[#FAF9F4] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label htmlFor="task-title" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Activity Title *
              </label>
              <input
                id="task-title"
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g., Inspect tomato lower leaves for early blight"
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              />
            </div>

            <div>
              <label htmlFor="task-desc" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                Description
              </label>
              <textarea
                id="task-desc"
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional field notes..."
                className="w-full px-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label htmlFor="task-crop" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Crop
                </label>
                <select
                  id="task-crop"
                  value={form.cropName}
                  onChange={(e) => setForm({ ...form, cropName: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px]"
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
                <label htmlFor="task-cat" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Category
                </label>
                <select
                  id="task-cat"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px]"
                >
                  {TASK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="task-date" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Due Date *
                </label>
                <input
                  id="task-date"
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px]"
                />
              </div>

              <div>
                <label htmlFor="task-prio" className="block text-[15px] font-semibold text-[#253F2D] mb-1.5">
                  Priority
                </label>
                <select
                  id="task-prio"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px]"
                >
                  {PRIORITIES.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {formError && <p className="text-[14px] text-[#C06B4D] font-medium">{formError}</p>}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-5 py-2.5 rounded-xl border border-[#E9EDE6] text-[15px] font-semibold text-[#25352A] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-[#456B50] text-white text-[15px] font-semibold hover:bg-[#253F2D] cursor-pointer"
              >
                {editingId ? 'Save Changes' : 'Add Activity'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Search & Filters */}
      <div className="agro-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-5 h-5 text-[#788278] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search activities..."
            aria-label="Search activities"
            className="w-full pl-11 pr-4 py-2.5 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[15px] focus:bg-white focus:border-[#456B50] outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Upcoming', 'Completed'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-4 py-2 rounded-xl text-[14px] font-semibold cursor-pointer ${
                statusFilter === st
                  ? 'bg-[#456B50] text-white'
                  : 'bg-[#FAF9F4] text-[#25352A] border border-[#E9EDE6]'
              }`}
            >
              {st}
            </button>
          ))}
          <select
            aria-label="Filter by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-[#E9EDE6] bg-[#FAF9F4] text-[14px] font-semibold text-[#253F2D]"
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
        <div className="agro-card p-10 text-center text-[15px] text-[#788278]">
          No activities match your current filters.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredTasks.map((task) => (
            <div
              key={task.id}
              className={`agro-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                task.completed ? 'opacity-75 bg-[#FAF9F4]' : ''
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0">
                <button
                  type="button"
                  onClick={() => handleToggle(task)}
                  aria-label={task.completed ? 'Mark as pending' : 'Mark as completed'}
                  className="mt-0.5 text-[#456B50] hover:text-[#253F2D] cursor-pointer shrink-0"
                >
                  {task.completed ? (
                    <CheckCircle2 className="w-6 h-6" />
                  ) : (
                    <Circle className="w-6 h-6 text-[#8EAA86]" />
                  )}
                </button>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3
                      className={`font-bold text-[18px] text-[#253F2D] ${
                        task.completed ? 'line-through' : ''
                      }`}
                    >
                      {task.title}
                    </h3>
                    <span className="text-[13px] font-semibold px-3 py-0.5 rounded-full bg-[#E6F0E5] text-[#253F2D]">
                      {task.category}
                    </span>
                    <span
                      className={`text-[13px] font-semibold px-3 py-0.5 rounded-full ${
                        task.priority === 'High'
                          ? 'bg-[#FBF0EB] text-[#B85738]'
                          : task.priority === 'Medium'
                            ? 'bg-[#FCF6E4] text-[#856414]'
                            : 'bg-[#FAF9F4] text-[#788278] border border-[#E9EDE6]'
                      }`}
                    >
                      {task.priority}
                    </span>
                  </div>
                  {task.description && (
                    <p className="text-[15px] text-[#788278] mt-1">{task.description}</p>
                  )}
                  <p className="text-[14px] text-[#788278] mt-1.5">
                    Crop: <strong className="text-[#25352A]">{task.cropName}</strong> • Due:{' '}
                    <strong className="text-[#25352A]">{task.dueDate}</strong>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                <button
                  type="button"
                  onClick={() => openEdit(task)}
                  aria-label="Edit activity"
                  className="p-2.5 rounded-xl border border-[#E9EDE6] text-[#253F2D] hover:bg-[#E6F0E5]/50 cursor-pointer"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(task)}
                  aria-label="Delete activity"
                  className="p-2.5 rounded-xl border border-[#D98263]/40 text-[#D98263] hover:bg-[#FBF0EB] cursor-pointer"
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
