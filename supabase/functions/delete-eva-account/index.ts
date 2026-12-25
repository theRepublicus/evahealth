// Requires an authenticated session AND a newly verified code for that same user.
import { createClient } from 'npm:@supabase/supabase-js@2'
const url = Deno.env.get('SUPABASE_URL')!
const options = { auth: { persistSession: false, autoRefreshToken: false } }
Deno.serve(async req => {
  const origin = Deno.env.get('EVA_ORIGIN') || 'https://evahealth.com.au'
  if (req.headers.get('origin') !== origin) return new Response(null, {status:403})
  const headers = {'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization, apikey, content-type','Access-Control-Allow-Methods':'POST, OPTIONS','Cache-Control':'no-store'}
  const reply = (status:number) => new Response(null,{status,headers})
  if (req.method === 'OPTIONS') return reply(204)
  if (req.method !== 'POST') return reply(405)
  try {
    const jwt = req.headers.get('Authorization')?.match(/^Bearer (.+)$/)?.[1]
    if (!jwt) return reply(401)
    const auth = createClient(url,Deno.env.get('SUPABASE_ANON_KEY')!,options).auth
    const {data:{user}} = await auth.getUser(jwt)
    if (!user?.email || !user.email_confirmed_at) return reply(401)
    const {code} = await req.json()
    if (typeof code!=='string'||!/^\d{6}$/.test(code)) return reply(400)
    const {data,error} = await auth.verifyOtp({email:user.email,token:code,type:'email'})
    if (error || data.user?.id!==user.id) return reply(403)
    const admin = createClient(url,Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,options).auth.admin
    const result = await admin.deleteUser(user.id)
    return reply(result.error ? 503 : 204)
  } catch {return reply(503)}
})
