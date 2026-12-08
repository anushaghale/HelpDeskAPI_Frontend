
import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  LoaderCircle,
  Pencil,
  Trash2,
  MessageSquare,
  Send,
  Lock,
    Upload,
  Download,
  File,
} from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Alert from '../../components/common/Alert'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import StatusBadge from '../../components/common/StatusBadge'
import TicketFormDialog from '../../components/tickets/TicketFormDialog'
import Toast from '../../components/common/Toast'
import ticketService from '../../services/ticketService'
import userService from '../../services/userService'
import { getApiErrorMessage } from '../../utils/apiError'

export default function TicketDetailsPage({
  isAdmin = false,
  isTechnician = false,
}) {
  const { ticketId } = useParams()
  const navigate = useNavigate()

  const basePath = isAdmin
    ? '/admin/tickets'
    : isTechnician
      ? '/technician/tickets'
      : '/employee/tickets'

  const [result, setResult] = useState(null)
  const [dialog, setDialog] = useState('')
  const [toast, setToast] = useState('')
  const [technicians, setTechnicians] = useState([])
  const [assigning, setAssigning] = useState(false)

  // Comment states
  const [comments, setComments] = useState([])
  const [commentsLoading, setCommentsLoading] = useState(true)
  const [commentText, setCommentText] = useState('')
  // Attachment states
const [attachments, setAttachments] = useState([])
const [attachmentsLoading, setAttachmentsLoading] = useState(true)
const [uploadingAttachment, setUploadingAttachment] = useState(false)
const [attachmentError, setAttachmentError] = useState('')
const [deletingAttachmentId, setDeletingAttachmentId] = useState(null)
  const [isInternal, setIsInternal] = useState(false)
  const [submittingComment, setSubmittingComment] = useState(false)
  const [commentError, setCommentError] = useState('')

  const current = result?.ticketId === ticketId ? result : null

  const canCreateInternalNote = isAdmin || isTechnician

  useEffect(() => {
    const controller = new AbortController()

    ticketService
      .getById(ticketId, controller.signal)
      .then((ticket) => setResult({ ticketId, ticket, error: '' }))
      .catch((requestError) => {
        if (!controller.signal.aborted) {
          setResult({
            ticketId,
            ticket: null,
            error: getApiErrorMessage(requestError),
          })
        }
      })

    return () => controller.abort()
  }, [ticketId])

  useEffect(() => {
    if (!isAdmin) return undefined

    const controller = new AbortController()

    userService
      .listTechnicians(controller.signal)
      .then(setTechnicians)
      .catch(() => setTechnicians([]))

    return () => controller.abort()
  }, [isAdmin])

  // Load comments after the ticket has loaded
  useEffect(() => {
    if (!current?.ticket) return undefined

    const controller = new AbortController()

    setCommentsLoading(true)
    setCommentError('')
    setComments([])

    ticketService
      .getComments(ticketId, controller.signal)
      .then((data) => {
        if (!controller.signal.aborted) {
          setComments(Array.isArray(data) ? data : [])
        }
      })
      .catch((error) => {
        if (!controller.signal.aborted) {
          setCommentError(getApiErrorMessage(error))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setCommentsLoading(false)
        }
      })

    return () => controller.abort()
  }, [ticketId, current?.ticket?.id])

  // Load ticket attachments
useEffect(() => {
  if (!current?.ticket) return undefined

  const controller = new AbortController()

  setAttachmentsLoading(true)
  setAttachmentError('')
  setAttachments([])

  ticketService
    .getAttachments(ticketId, controller.signal)
    .then((data) => {
      if (!controller.signal.aborted) {
        setAttachments(Array.isArray(data) ? data : [])
      }
    })
    .catch((error) => {
      if (!controller.signal.aborted) {
        setAttachmentError(getApiErrorMessage(error))
      }
    })
    .finally(() => {
      if (!controller.signal.aborted) {
        setAttachmentsLoading(false)
      }
    })

  return () => controller.abort()
}, [ticketId, current?.ticket?.id])

  async function assignTechnician(event) {
    const technicianId = Number(event.target.value)

    if (!technicianId) return

    setAssigning(true)

    try {
      const updated = await ticketService.assign(
        current.ticket.id,
        technicianId,
      )

      setResult({ ticketId, ticket: updated, error: '' })
      setToast('Technician assigned successfully.')
    } catch (error) {
      setToast(getApiErrorMessage(error))
    } finally {
      setAssigning(false)
    }
  }

  async function updateTicket(payload) {
    const updated = await ticketService.update(current.ticket.id, payload)

    setResult({ ticketId, ticket: updated, error: '' })
    setDialog('')
    setToast('Ticket updated successfully.')
  }

  async function deleteTicket() {
    await ticketService.remove(current.ticket.id)

    navigate(basePath, {
      replace: true,
      state: { notification: 'Ticket deleted successfully.' },
    })
  }

  async function submitComment(event) {
    event.preventDefault()

    if (!commentText.trim()) {
      setCommentError('Please enter a comment.')
      return
    }

    setSubmittingComment(true)
    setCommentError('')

    try {
      const created = await ticketService.addComment(current.ticket.id, {
        content: commentText.trim(),
        isInternal: canCreateInternalNote && isInternal,
      })

      setComments((previous) => [...previous, created])
      setCommentText('')
      setIsInternal(false)
      setToast('Comment added successfully.')
    } catch (error) {
      setCommentError(getApiErrorMessage(error))
    } finally {
      setSubmittingComment(false)
    }
  }

  async function uploadAttachment(event) {
  const file = event.target.files?.[0]
  event.target.value = ''

  if (!file) return

  const allowedExtensions = [
    '.pdf', '.png', '.jpg', '.jpeg',
    '.doc', '.docx', '.xls', '.xlsx', '.txt',
  ]

  const extension = file.name
    .slice(file.name.lastIndexOf('.'))
    .toLowerCase()

  if (!allowedExtensions.includes(extension)) {
    setAttachmentError('This file type is not allowed.')
    return
  }

  if (file.size > 10 * 1024 * 1024) {
    setAttachmentError('File size cannot exceed 10 MB.')
    return
  }

  setUploadingAttachment(true)
  setAttachmentError('')

  try {
    const uploaded = await ticketService.uploadAttachment(
      current.ticket.id,
      file,
    )

    setAttachments((previous) => [uploaded, ...previous])
    setToast('File uploaded successfully.')
  } catch (error) {
    setAttachmentError(getApiErrorMessage(error))
  } finally {
    setUploadingAttachment(false)
  }
}

async function downloadAttachment(attachment) {
  try {
    const blob = await ticketService.downloadAttachment(attachment.id)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = attachment.originalFileName
    document.body.appendChild(link)
    link.click()
    link.remove()

    window.URL.revokeObjectURL(url)
  } catch (error) {
    setAttachmentError(getApiErrorMessage(error))
  }
}

async function deleteAttachment(attachment) {
  if (!window.confirm(`Delete "${attachment.originalFileName}"?`)) {
    return
  }

  setDeletingAttachmentId(attachment.id)
  setAttachmentError('')

  try {
    await ticketService.deleteAttachment(attachment.id)

    setAttachments((previous) =>
      previous.filter((item) => item.id !== attachment.id),
    )

    setToast('Attachment deleted successfully.')
  } catch (error) {
    setAttachmentError(getApiErrorMessage(error))
  } finally {
    setDeletingAttachmentId(null)
  }
}

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-indigo-700"
        to={basePath}
      >
        <ArrowLeft size={16} /> Back to tickets
      </Link>

      {!current ? (
        <div
          className="flex min-h-56 items-center justify-center gap-3 text-sm text-slate-500"
          role="status"
        >
          <LoaderCircle
            className="animate-spin text-indigo-600"
            size={19}
          />
          Loading ticket…
        </div>
      ) : current.error ? (
        <Alert>{current.error}</Alert>
      ) : (
        <>
          <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <header className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-6 sm:flex-row sm:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                  Ticket #{current.ticket.id}
                </p>

                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  {current.ticket.title}
                </h1>
              </div>

              <StatusBadge status={current.ticket.status} />
            </header>

            <div className="space-y-6 px-6 py-6">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                  Description
                </h2>

                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                  {current.ticket.description}
                </p>
              </div>

              <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Category
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-700">
                    {current.ticket.category || 'Other'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Priority
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {current.ticket.priority || 'Medium'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Created
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {current.ticket.createdAt
                      ? new Date(current.ticket.createdAt).toLocaleString()
                      : '—'}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Last updated
                  </p>
                  <p className="mt-1 text-sm text-slate-700">
                    {current.ticket.updatedAt
                      ? new Date(current.ticket.updatedAt).toLocaleString()
                      : 'Not updated yet'}
                  </p>
                </div>
              </div>

              {isAdmin && (
                <div className="grid gap-4 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      Reported by
                    </p>
                    <p className="mt-1 text-sm font-medium text-slate-700">
                      Employee #{current.ticket.userId}
                    </p>
                  </div>

                  <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Assign technician

                    <select
                      disabled={assigning || technicians.length === 0}
                      value={current.ticket.assignedTechnicianId ?? ''}
                      onChange={assignTechnician}
                      className="mt-2 block w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm font-medium normal-case text-slate-700"
                    >
                      <option value="">Unassigned</option>

                      {technicians.map((person) => (
                        <option key={person.id} value={person.id}>
                          {person.name} · {person.email}
                        </option>
                      ))}
                    </select>

                    {technicians.length === 0 && (
                      <span className="mt-1 block text-xs font-normal normal-case text-slate-400">
                        No technicians available. Create a technician account first.
                      </span>
                    )}
                  </label>
                </div>
              )}

              <div className="flex flex-wrap gap-3 border-t border-slate-100 pt-5">
                <button
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                  onClick={() => setDialog('edit')}
                  type="button"
                >
                  <Pencil size={16} />
                  {isTechnician ? 'Update status' : 'Edit ticket'}
                </button>

                {!isTechnician && (
                  <button
                    className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 hover:bg-rose-50"
                    onClick={() => setDialog('delete')}
                    type="button"
                  >
                    <Trash2 size={16} /> Delete ticket
                  </button>
                )}
              </div>
            </div>
          </article>

          {/* Ticket attachments */}
<section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
  <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
    <div className="flex items-center gap-3">
      <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
        <File size={20} />
      </div>

      <div>
        <h2 className="font-semibold text-slate-900">
          Attachments
        </h2>
        <p className="text-xs text-slate-500">
          Files related to this ticket
        </p>
      </div>

      <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
        {attachments.length}
      </span>
    </div>

    <label className={`inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 ${
      uploadingAttachment ? 'pointer-events-none opacity-50' : ''
    }`}>
      {uploadingAttachment ? (
        <LoaderCircle size={16} className="animate-spin" />
      ) : (
        <Upload size={16} />
      )}

      {uploadingAttachment ? 'Uploading...' : 'Upload file'}

      <input
        type="file"
        className="hidden"
        accept=".pdf,.png,.jpg,.jpeg,.doc,.docx,.xls,.xlsx,.txt"
        disabled={uploadingAttachment}
        onChange={uploadAttachment}
      />
    </label>
  </div>

  <div className="space-y-3 px-6 py-5">
    {attachmentsLoading ? (
      <div className="flex justify-center py-6 text-slate-500">
        <LoaderCircle size={22} className="animate-spin" />
      </div>
    ) : attachmentError && attachments.length === 0 ? (
      <Alert>{attachmentError}</Alert>
    ) : attachments.length === 0 ? (
      <div className="py-8 text-center">
        <File size={30} className="mx-auto text-slate-300" />
        <p className="mt-3 text-sm font-medium text-slate-600">
          No attachments yet
        </p>
        <p className="mt-1 text-xs text-slate-400">
          Upload a file related to this ticket.
        </p>
      </div>
    ) : (
      attachments.map((attachment) => (
        <div
          key={attachment.id}
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="flex min-w-0 items-center gap-3">
            <File size={22} className="shrink-0 text-indigo-600" />

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {attachment.originalFileName}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {(attachment.fileSize / 1024 / 1024).toFixed(2)} MB
                {' · '}
                {attachment.createdAt
                  ? new Date(attachment.createdAt).toLocaleDateString()
                  : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => downloadAttachment(attachment)}
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600"
              title="Download file"
            >
              <Download size={17} />
            </button>

            <button
              type="button"
              disabled={deletingAttachmentId === attachment.id}
              onClick={() => deleteAttachment(attachment)}
              className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50 disabled:opacity-50"
              title="Delete file"
            >
              {deletingAttachmentId === attachment.id ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Trash2 size={17} />
              )}
            </button>
          </div>
        </div>
      ))
    )}

    {attachmentError && attachments.length > 0 && (
      <p className="text-sm text-rose-600" role="alert">
        {attachmentError}
      </p>
    )}

    <p className="text-xs text-slate-400">
      Maximum file size: 10 MB. Allowed: PDF, images, Word, Excel and TXT.
    </p>
  </div>
</section>

          {/* Ticket comments */}
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center gap-3 border-b border-slate-100 px-6 py-5">
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <MessageSquare size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Discussion
                </h2>
                <p className="text-xs text-slate-500">
                  Comments and updates about this ticket
                </p>
              </div>

              <span className="ml-auto rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                {comments.length}
              </span>
            </div>

            <div className="space-y-4 px-6 py-5">
              {commentsLoading ? (
                <div className="flex justify-center py-8 text-slate-500">
                  <LoaderCircle className="animate-spin" size={22} />
                </div>
              ) : commentError && comments.length === 0 ? (
                <Alert>{commentError}</Alert>
              ) : comments.length === 0 ? (
                <div className="py-8 text-center">
                  <MessageSquare
                    size={30}
                    className="mx-auto text-slate-300"
                  />
                  <p className="mt-3 text-sm font-medium text-slate-600">
                    No comments yet
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Start the discussion by adding the first comment.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {comments.map((comment) => (
                    <div
                      key={comment.id}
                      className={`rounded-xl border p-4 ${
                        comment.isInternal
                          ? 'border-amber-200 bg-amber-50'
                          : 'border-slate-200 bg-slate-50'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {comment.isInternal ? (
                            <Lock size={14} className="text-amber-700" />
                          ) : (
                            <MessageSquare size={14} className="text-indigo-600" />
                          )}

                          <span className="text-sm font-semibold text-slate-800">
                            {comment.userName || `User #${comment.userId}`}
                          </span>

                          {comment.isInternal && (
                            <span className="rounded-full bg-amber-200 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-800">
                              Internal note
                            </span>
                          )}
                        </div>

                        <span className="text-xs text-slate-500">
                          {comment.createdAt
                            ? new Date(comment.createdAt).toLocaleString()
                            : ''}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-700">
                        {comment.content}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form
              onSubmit={submitComment}
              className="space-y-4 border-t border-slate-100 bg-white px-6 py-5"
            >
              <label
                htmlFor="comment"
                className="block text-sm font-semibold text-slate-700"
              >
                Add a comment
              </label>

              <textarea
                id="comment"
                rows={3}
                maxLength={2000}
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
                placeholder="Write your message here..."
                className="block w-full resize-y rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                {canCreateInternalNote ? (
                  <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
                    <input
                      type="checkbox"
                      checked={isInternal}
                      onChange={(event) => setIsInternal(event.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                    />
                    <Lock size={14} className="text-amber-600" />
                    Internal note
                  </label>
                ) : (
                  <span className="text-xs text-slate-400">
                    Your comment will be visible to the support team.
                  </span>
                )}

                <button
                  type="submit"
                  disabled={submittingComment || !commentText.trim()}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {submittingComment ? (
                    <LoaderCircle size={16} className="animate-spin" />
                  ) : (
                    <Send size={16} />
                  )}
                  {submittingComment ? 'Sending...' : 'Send comment'}
                </button>
              </div>

              {commentError && (
                <p className="text-sm text-rose-600" role="alert">
                  {commentError}
                </p>
              )}

              <p className="text-xs text-slate-400">
                Maximum 2,000 characters.
              </p>
            </form>
          </section>
        </>
      )}

      {dialog === 'edit' && current?.ticket && (
        <TicketFormDialog
          key={`edit-${current.ticket.id}`}
          onClose={() => setDialog('')}
          onSubmit={updateTicket}
          isAdmin={isAdmin}
          isTechnician={isTechnician}
          ticket={current.ticket}
        />
      )}

      {dialog === 'delete' && current?.ticket && (
        <ConfirmDialog
          description={`“${current.ticket.title}” will be permanently deleted.`}
          onClose={() => setDialog('')}
          onConfirm={deleteTicket}
          title="Delete ticket?"
        />
      )}

      {toast && (
        <Toast message={toast} onClose={() => setToast('')} />
      )}
    </div>
  )
}
