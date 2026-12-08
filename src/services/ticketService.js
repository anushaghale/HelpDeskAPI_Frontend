
import apiClient from './apiClient'

export const TICKET_STATUSES = ['Pending', 'InProgress', 'Resolved']

function validatePageResponse(response) {
  if (
    !response ||
    !Array.isArray(response.data) ||
    !Number.isInteger(response.currentPage) ||
    !Number.isInteger(response.pageSize) ||
    !Number.isInteger(response.totalRecords) ||
    !Number.isInteger(response.totalPages)
  ) {
    throw new Error('The ticket API returned an invalid paginated response.')
  }

  return response
}

async function listTickets({ page, pageSize, status, signal }) {
  const params = { page, pageSize }
  if (status && status !== 'all') params.status = status

  const { data } = await apiClient.get('/api/Tickets', { params, signal })
  return validatePageResponse(data)
}

const ticketService = {
  list: listTickets,

  async getById(id, signal) {
    const { data } = await apiClient.get(
      `/api/Tickets/${encodeURIComponent(id)}`,
      { signal },
    )
    return data
  },

  async counts(signal) {
    const counts = await Promise.all(
      TICKET_STATUSES.map(async (status) => {
        const response = await listTickets({
          page: 1,
          pageSize: 1,
          status,
          signal,
        })
        return [status, response.totalRecords]
      }),
    )

    const byStatus = Object.fromEntries(counts)

    return {
      pending: byStatus.Pending,
      inProgress: byStatus.InProgress,
      resolved: byStatus.Resolved,
      total: counts.reduce((sum, [, count]) => sum + count, 0),
    }
  },

  async create(ticket) {
    const { data } = await apiClient.post('/api/Tickets', ticket)
    return data
  },

  async createWithDetails(ticket) {
    const form = new FormData()
    form.append('Title', ticket.title)
    form.append('Description', ticket.description)
    form.append('Priority', ticket.priority)
    form.append('Category', ticket.category)
    if (ticket.technicianId) form.append('TechnicianId', String(ticket.technicianId))
    const { data } = await apiClient.post('/api/Tickets/with-details', form)
    return data
  },

  async update(id, ticket) {
    const { data } = await apiClient.put(
      `/api/Tickets/${encodeURIComponent(id)}`,
      ticket,
    )
    return data
  },

  async assign(id, technicianId) {
    const { data } = await apiClient.post(
      `/api/Tickets/${encodeURIComponent(id)}/assign`,
      { technicianId },
    )
    return data.ticket
  },

  async remove(id) {
    const { data } = await apiClient.delete(
      `/api/Tickets/${encodeURIComponent(id)}`,
    )
    return data
  },

  async getComments(id, signal) {
    const { data } = await apiClient.get(
      `/api/Tickets/${encodeURIComponent(id)}/comments`,
      { signal },
    )
    return data
  },

  async addComment(id, comment) {
    const { data } = await apiClient.post(
      `/api/Tickets/${encodeURIComponent(id)}/comments`,
      comment,
    )
    return data
  },

  async getAttachments(id, signal) {
  const { data } = await apiClient.get(
    `/api/Tickets/${encodeURIComponent(id)}/attachments`,
    { signal },
  )
  return data
},

async uploadAttachment(id, file) {
  const formData = new FormData()
  formData.append('File', file)

  const { data } = await apiClient.post(
    `/api/Tickets/${encodeURIComponent(id)}/attachments`,
    formData,
  )
  return data
},

async downloadAttachment(id) {
  const { data } = await apiClient.get(
    `/api/Tickets/attachments/${encodeURIComponent(id)}/download`,
    { responseType: 'blob' },
  )
  return data
},

async deleteAttachment(id) {
  await apiClient.delete(
    `/api/Tickets/attachments/${encodeURIComponent(id)}`,
  )
},
}

export default ticketService
