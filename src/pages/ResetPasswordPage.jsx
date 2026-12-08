import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import AuthLayout from '../auth/AuthLayout'
import Alert from '../components/common/Alert'
import authService from '../services/authService'
import { getApiErrorMessage } from '../utils/apiError'

export default function ResetPasswordPage(){
 const [params]=useSearchParams();const navigate=useNavigate();const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [busy,setBusy]=useState(false);const [error,setError]=useState('')
 async function submit(e){e.preventDefault();setError('');if(password!==confirm){setError('The passwords do not match.');return}setBusy(true);try{const r=await authService.resetPassword({email:params.get('email')||'',token:params.get('token')||'',newPassword:password});navigate('/login',{replace:true,state:{success:r.message||'Password reset. You can now sign in.'}})}catch(err){setError(getApiErrorMessage(err))}finally{setBusy(false)}}
 return <AuthLayout title="Set a new password" subtitle="Choose a new password for your Help Desk account." footer={<Link className="font-semibold text-indigo-600 hover:text-indigo-700" to="/login">Back to sign in</Link>}>{error&&<Alert className="mb-5">{error}</Alert>}<form className="space-y-5" onSubmit={submit}><label className="block text-sm font-medium text-slate-700">New password<input type="password" minLength={8} required value={password} onChange={e=>setPassword(e.target.value)} autoComplete="new-password" className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"/></label><label className="block text-sm font-medium text-slate-700">Confirm new password<input type="password" minLength={8} required value={confirm} onChange={e=>setConfirm(e.target.value)} autoComplete="new-password" className="mt-2 w-full rounded-lg border border-slate-300 px-3.5 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100"/></label><button disabled={busy||!params.get('email')||!params.get('token')} className="w-full rounded-lg bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{busy?'Updating…':'Reset password'}</button></form></AuthLayout>
}
