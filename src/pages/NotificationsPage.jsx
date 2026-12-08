import { useCallback, useEffect, useState } from 'react'
import { Bell, CheckCheck, ExternalLink, LoaderCircle } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import notificationService from '../services/notificationService'
import { getApiErrorMessage } from '../utils/apiError'

const dateLabel = (value) => new Date(value).toLocaleString()

export default function NotificationsPage() {
  const [result, setResult] = useState({ data: [], unreadCount: 0, currentPage: 1, totalPages: 1, totalRecords: 0 })
  const [unreadOnly, setUnreadOnly] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const load = useCallback(async () => {
    setLoading(true); setError('')
    try { setResult(await notificationService.getAll({ page: 1, pageSize: 30, unreadOnly })) }
    catch (e) { setError(getApiErrorMessage(e)) }
    finally { setLoading(false) }
  }, [unreadOnly])
  useEffect(() => { load() }, [load])

  async function markRead(item) {
    if (!item.isRead) {
      try { await notificationService.markRead(item.id); await load() }
      catch (e) { setError(getApiErrorMessage(e)); return }
    }
    if (item.link) navigate(item.link)
    else if (item.ticketId) navigate(`/employee/tickets/${item.ticketId}`)
  }
  async function markAll() {
    try { await notificationService.markAllRead(); await load() }
    catch (e) { setError(getApiErrorMessage(e)) }
  }

  return <div className="mx-auto max-w-5xl space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Updates</p><h1 className="mt-1 text-2xl font-bold text-slate-900">Notifications</h1><p className="mt-1 text-sm text-slate-500">Ticket updates and account activity sent to your account.</p></div>
      <button onClick={markAll} disabled={!result.unreadCount} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40"><CheckCheck size={16}/> Mark all read</button>
    </div>
    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"><span className="text-sm text-slate-600"><b className="text-slate-900">{result.unreadCount}</b> unread notifications</span><label className="flex items-center gap-2 text-sm text-slate-600"><input type="checkbox" checked={unreadOnly} onChange={e=>setUnreadOnly(e.target.checked)} className="rounded border-slate-300 text-indigo-600"/> Unread only</label></div>
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      {loading ? <div className="flex justify-center p-12"><LoaderCircle className="animate-spin text-indigo-600"/></div> : result.data.length ? <div className="divide-y divide-slate-100">{result.data.map(item=><button key={item.id} onClick={()=>markRead(item)} className={`flex w-full gap-4 p-5 text-left transition hover:bg-slate-50 ${!item.isRead?'bg-indigo-50/40':''}`}><span className={`mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.isRead?'bg-slate-100 text-slate-500':'bg-indigo-100 text-indigo-700'}`}><Bell size={18}/></span><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><b className="text-sm text-slate-900">{item.title}</b>{!item.isRead&&<span className="h-2 w-2 rounded-full bg-indigo-600"/>}</span><span className="mt-1 block text-sm leading-6 text-slate-600">{item.message}</span><span className="mt-2 flex items-center gap-1 text-xs text-slate-400">{dateLabel(item.createdAt)} {item.ticketId?` · Ticket #${item.ticketId}`:''}</span></span>{item.link&&<ExternalLink size={16} className="mt-1 shrink-0 text-slate-400"/>}</button>)}</div> : <div className="p-12 text-center"><Bell className="mx-auto text-slate-300" size={30}/><p className="mt-3 font-semibold text-slate-800">You're all caught up</p><p className="mt-1 text-sm text-slate-500">New ticket and account updates will appear here.</p></div>}
    </div>
  </div>
}
