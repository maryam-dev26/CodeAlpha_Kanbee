import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DashboardLayout from '../../components/dashboard/DashboardLayout'
import DeleteTaskDialog from '../../components/tasks/DeleteTaskDialog'
import TaskCard from '../../components/tasks/TaskCard'
import TaskFormModal from '../../components/tasks/TaskFormModal'
import type { TaskFormMode } from '../../components/tasks/TaskFormModal'
import { fetchProject } from '../../services/projects'
import { deleteTask, fetchProjectTasks, updateTaskStatus } from '../../services/tasks'
import { getRequestErrorInfo } from '../../utils/apiError'
import type { RequestErrorInfo } from '../../utils/apiError'
import type { Project } from '../../types/project'
import type { Task, TaskStatus } from '../../types/task'

interface EmptyTasksProps {
  onCreate: () => void
}

function EmptyTasks({ onCreate }: EmptyTasksProps) {
  return (
    <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
      <span
        aria-hidden="true"
        className="flex h-14 w-14 items-center justify-center rounded-full bg-indigo-50 text-indigo-600"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-7 w-7"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 6h11M9 12h11M9 18h11" />
          <path strokeLinecap="round" strokeLinejoin="round" d="m4 6 1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2" />
        </svg>
      </span>
      <h3 className="mt-5 text-base font-semibold text-slate-900">No tasks yet</h3>
      <p className="mt-2 max-w-sm text-sm text-slate-500">
        This project does not have any tasks yet. Create your first task to start tracking work.
      </p>
      <button
        type="button"
        onClick={onCreate}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
          className="h-4 w-4"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
        </svg>
        Create task
      </button>
    </div>
  )
}

function projectTaskCount(count: number): string {
  return `${count} ${count === 1 ? 'task' : 'tasks'}`
}

function ProjectTasksPage() {
  const { projectId } = useParams<{ projectId: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [reloadToken, setReloadToken] = useState(0)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<RequestErrorInfo | null>(null)
  const [updatingStatusIds, setUpdatingStatusIds] = useState<string[]>([])
  const [statusErrors, setStatusErrors] = useState<Record<string, string>>({})
  const [successMessage, setSuccessMessage] = useState('')

  useEffect(() => {
    let isActive = true
    const activeProjectId = projectId

    async function loadProjectAndTasks() {
      if (!activeProjectId) {
        if (isActive) {
          setIsLoading(false)
          setLoadError('Project not found.')
        }
        return
      }

      setIsLoading(true)
      setLoadError(null)

      try {
        const [loadedProject, loadedTasks] = await Promise.all([
          fetchProject(activeProjectId),
          fetchProjectTasks(activeProjectId),
        ])

        if (isActive) {
          setProject(loadedProject)
          setTasks(loadedTasks)
        }
      } catch (error) {
        if (isActive) {
          setLoadError(getRequestErrorInfo(error).message)
        }
      } finally {
        if (isActive) {
          setIsLoading(false)
        }
      }
    }

    loadProjectAndTasks()

    return () => {
      isActive = false
    }
  }, [projectId, reloadToken])

  function handleTaskSaved(task: Task, mode: TaskFormMode) {
    if (mode === 'edit') {
      setTasks((previous) => previous.map((item) => (item.id === task.id ? task : item)))
      setSuccessMessage(`Task “${task.title}” was updated successfully.`)
    } else {
      setTasks((previous) => [task, ...previous])
      setSuccessMessage(`Task “${task.title}” was created successfully.`)
    }
  }

  function handleEditTask(task: Task) {
    setIsCreateOpen(false)
    setEditingTask(task)
  }

  async function handleStatusChange(task: Task, status: TaskStatus) {
    if (task.status === status || updatingStatusIds.includes(task.id)) {
      return
    }

    setUpdatingStatusIds((previous) => [...previous, task.id])
    setStatusErrors((previous) => {
      const next = { ...previous }
      delete next[task.id]
      return next
    })

    try {
      const updatedTask = await updateTaskStatus(task.id, status)
      setTasks((previous) =>
        previous.map((item) => (item.id === updatedTask.id ? updatedTask : item)),
      )
      setSuccessMessage(`Task “${updatedTask.title}” status was updated successfully.`)
    } catch (error) {
      setStatusErrors((previous) => ({
        ...previous,
        [task.id]: getRequestErrorInfo(error).message,
      }))
    } finally {
      setUpdatingStatusIds((previous) => previous.filter((id) => id !== task.id))
    }
  }

  function handleDeleteRequest(task: Task) {
    setDeleteError(null)
    setTaskToDelete(task)
  }

  function handleDeleteClose() {
    if (isDeleting) {
      return
    }

    setTaskToDelete(null)
    setDeleteError(null)
  }

  async function handleDeleteConfirm() {
    if (!taskToDelete || isDeleting) {
      return
    }

    const task = taskToDelete
    setIsDeleting(true)
    setDeleteError(null)

    try {
      await deleteTask(task.id)
      setTasks((previous) => previous.filter((item) => item.id !== task.id))
      setSuccessMessage(`Task “${task.title}” was deleted successfully.`)
      setTaskToDelete(null)
    } catch (error) {
      setDeleteError(getRequestErrorInfo(error))
    } finally {
      setIsDeleting(false)
    }
  }

  function closeTaskForm() {
    setIsCreateOpen(false)
    setEditingTask(null)
  }

  return (
    <DashboardLayout title={project ? `Tasks · ${project.name}` : 'Tasks'}>
      <section className="mx-auto w-full max-w-5xl">
        <Link
          to="/projects"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:underline"
        >
          <span aria-hidden="true">&larr;</span>
          Back to projects
        </Link>

        {isLoading ? (
          <div
            role="status"
            className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-6 py-16"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              aria-hidden="true"
              className="h-5 w-5 animate-spin text-indigo-600"
            >
              <circle cx="12" cy="12" r="9" className="opacity-25" />
              <path strokeLinecap="round" d="M21 12a9 9 0 0 0-9-9" />
            </svg>
            <span className="text-sm text-slate-500">Loading tasks...</span>
          </div>
        ) : loadError ? (
          <div
            role="alert"
            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-6 py-8 text-center"
          >
            <p className="text-sm text-red-700">{loadError}</p>
            <button
              type="button"
              onClick={() => setReloadToken((previous) => previous + 1)}
              className="mt-4 inline-flex items-center justify-center rounded-lg border border-red-300 bg-white px-4 py-2 text-sm font-semibold text-red-700 transition-colors hover:bg-red-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500 focus-visible:ring-offset-2"
            >
              Try again
            </button>
          </div>
        ) : project ? (
          <>
            <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-slate-900">
                  {project.name}
                </h2>
                <p
                  className={`mt-2 text-sm ${
                    project.description ? 'text-slate-500' : 'italic text-slate-400'
                  }`}
                >
                  {project.description || 'No description provided.'}
                </p>
                <p className="mt-2 text-xs font-medium text-slate-400">
                  {projectTaskCount(tasks.length)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsCreateOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                  className="h-4 w-4"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v14M5 12h14" />
                </svg>
                New task
              </button>
            </div>

            {successMessage && (
              <div
                role="status"
                className="mt-6 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                  className="mt-0.5 h-4 w-4 shrink-0"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
                </svg>
                <p>{successMessage}</p>
              </div>
            )}

            {tasks.length === 0 ? (
              <EmptyTasks onCreate={() => setIsCreateOpen(true)} />
            ) : (
              <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
                {tasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    isStatusUpdating={updatingStatusIds.includes(task.id)}
                    statusError={statusErrors[task.id] ?? null}
                    onEdit={handleEditTask}
                    onDelete={handleDeleteRequest}
                    onStatusChange={handleStatusChange}
                  />
                ))}
              </div>
            )}

            {(isCreateOpen || editingTask) && (
              <TaskFormModal
                key={editingTask?.id ?? 'create-task'}
                projectId={project.id}
                task={editingTask ?? undefined}
                onClose={closeTaskForm}
                onSaved={handleTaskSaved}
              />
            )}

            {taskToDelete && (
              <DeleteTaskDialog
                taskTitle={taskToDelete.title}
                isDeleting={isDeleting}
                error={deleteError}
                onClose={handleDeleteClose}
                onConfirm={handleDeleteConfirm}
              />
            )}
          </>
        ) : null}
      </section>
    </DashboardLayout>
  )
}

export default ProjectTasksPage
