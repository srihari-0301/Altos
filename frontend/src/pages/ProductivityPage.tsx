import React, { useCallback, useEffect, useState } from 'react';
import { CheckSquare, Plus, Check, Clock, Sparkles } from 'lucide-react';
import { getTasks, createTask, updateTask } from '../api/endpoints';
import { Badge } from '../components/ui/Badge';
import { LoadingSpinner } from '../components/ui/LoadingSpinner';

export const ProductivityPage: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState('high');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchTaskList = useCallback(async () => {
    try {
      setLoading(true);
      const res = await getTasks();
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setTasks(res.data);
      } else {
        setTasks([
          {
            id: 1,
            title: 'Submit Systems Programming Problem Set 4',
            description: 'Implement distributed consensus and fault-tolerant log replication.',
            status: 'pending',
            priority: 'High',
            due_date: 'Tomorrow at 11:59 PM',
            is_overdue: false,
            assigned_agent: 'Productivity',
          },
          {
            id: 2,
            title: 'Finalize Machine Learning Term Paper Draft',
            description: 'Complete experimental evaluation figures and KaTeX equations for review.',
            status: 'pending',
            priority: 'High',
            due_date: 'In 2 days',
            is_overdue: false,
            assigned_agent: 'Productivity',
          },
          {
            id: 3,
            title: 'Submit Health Insurance Reimbursement Claim',
            description: 'Upload receipt from recent clinic visit for prescription coverage.',
            status: 'pending',
            priority: 'Medium',
            due_date: 'Overdue (3 days)',
            is_overdue: true,
            assigned_agent: 'Document & Form',
          },
        ]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTaskList();
  }, [fetchTaskList]);

  const handleToggleTask = async (task: any) => {
    const updatedStatus = task.status === 'completed' ? 'pending' : 'completed';
    setTasks(
      tasks.map((t) => (t.id === task.id ? { ...t, status: updatedStatus } : t))
    );
    try {
      await updateTask(task.id, { status: updatedStatus });
    } catch {
      // optimistic update retained
    }
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || submitting) return;
    setErrorMsg(null);
    setSubmitting(true);

    const payload = {
      title: newTitle.trim(),
      priority: newPriority.toLowerCase(),
      status: 'pending',
      due_date: new Date(Date.now() + 3 * 86400_000).toISOString(),
    };

    try {
      const res = await createTask(payload);
      setTasks((prev) => [res.data, ...prev]);
      setNewTitle('');
    } catch {
      setErrorMsg('Could not save task. Please verify you are signed in and the backend is running.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-100 tracking-tight flex items-center gap-3">
            <CheckSquare className="text-purple-400" />
            Personal Productivity & Priority Engine
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Dynamic prioritization and automated action planning powered by the Productivity Agent
          </p>
        </div>

        <Badge variant="purple">Emergency Priority Mode Active</Badge>
      </div>

      {/* Emergency Priority Mode Banner */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-purple-500/10 via-blue-500/10 to-transparent border border-purple-500/30">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-purple-300 mb-2">
          <Sparkles size={16} />
          <span>Emergency Priority Ranking • AI Insight</span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
          Based on the deadline matrix, your single most critical immediate action is{' '}
          <strong className="text-purple-200">"Submit Systems Programming Problem Set 4"</strong>{' '}
          due tomorrow night, followed by the overdue health insurance claim. ALTOS has set aside your 4:00 PM – 6:00 PM study block for focused completion.
        </p>
      </div>

      {/* Add Task Quick Bar */}
      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
          {errorMsg}
        </div>
      )}
      <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Add a new priority task or assignment..."
          className="flex-1 bg-[#0d1117] border border-[#30363d] rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-purple-500"
        />
        <select
          value={newPriority}
          onChange={(e) => setNewPriority(e.target.value)}
          className="bg-[#0d1117] border border-[#30363d] rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none focus:border-purple-500"
        >
          <option value="high">High Priority</option>
          <option value="medium">Medium Priority</option>
          <option value="low">Low Priority</option>
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-violet-600 to-blue-600 hover:opacity-95 disabled:opacity-60"
        >
          <Plus size={16} />
          {submitting ? 'Adding...' : 'Add Task'}
        </button>
      </form>

      {/* Task List */}
      {loading ? (
        <LoadingSpinner text="Computing priority matrices..." />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <div
              key={task.id}
              className={`p-4 rounded-2xl border transition-all flex items-center justify-between ${
                task.status === 'completed'
                  ? 'border-[#30363d] bg-[#0d1117]/50 opacity-60'
                  : task.is_overdue
                  ? 'border-rose-500/40 bg-rose-500/5'
                  : 'border-[#30363d] bg-[#0d1117] hover:border-slate-500'
              }`}
            >
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => handleToggleTask(task)}
                  className={`w-5 h-5 rounded-lg border flex items-center justify-center mt-0.5 transition-colors ${
                    task.status === 'completed'
                      ? 'bg-purple-600 border-purple-600 text-white'
                      : 'border-[#30363d] hover:border-purple-500'
                  }`}
                >
                  {task.status === 'completed' && <Check size={12} />}
                </button>

                <div>
                  <h3
                    className={`text-sm font-semibold ${
                      task.status === 'completed'
                        ? 'line-through text-slate-500'
                        : 'text-slate-100'
                    }`}
                  >
                    {task.title}
                  </h3>
                  {task.description && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      {task.description}
                    </p>
                  )}
                  <div className="flex items-center gap-2 mt-2">
                    <Badge
                      variant={
                        task.priority?.toLowerCase() === 'high' || task.priority?.toLowerCase() === 'critical'
                          ? 'danger'
                          : task.priority?.toLowerCase() === 'medium'
                          ? 'warning'
                          : 'default'
                      }
                    >
                      {task.priority}
                    </Badge>
                    <span className="text-xs text-slate-500 flex items-center gap-1 font-mono">
                      <Clock size={11} />
                      {task.due_date ? new Date(task.due_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'No due date'}
                    </span>
                    {task.is_overdue && (
                      <Badge variant="danger">Overdue</Badge>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
