import { useState } from 'react'
import { Link } from 'react-router-dom'
import AuthLayout from '../auth/AuthLayout'
import Alert from '../components/common/Alert'
import authService from '../services/authService'
import { getApiErrorMessage } from '../utils/apiError'

export default function ForgotPasswordPage(){
 const [email,setEmail]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('');const [success,setSuccess]=useState('')
 async function submit(e){e.preventDefault();setBusy(true);setError('');setSuccess('');try{const r=await authService.forgotPassword(email.trim());setSuccess(r.message||'If an account exists for that email, a reset link has been sent.')}catch(err){setError(getApiErrorMessage(err))}finally{setBusy(false)}}
 return <AuthLayout title="Forgot your password?" subtitle="Enter your account email and we will send you a password reset link." footer={<><Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/login">Back to sign in</Link></>}>{error&&<Alert className="mb-5">{error}</Alert>}{success&&<Alert className="mb-5" variant="success">{success}</Alert>}<form className="space-y-5" onSubmit={submit}><label className="block text-sm font-medium text-slate-700">Email address<input type="email" required value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@company.com" className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"/></label><button disabled={busy} className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy?'Sending…':'Send reset link'}</button></form></AuthLayout>
}
