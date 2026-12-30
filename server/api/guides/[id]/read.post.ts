import { z } from 'zod'
import { authFor, environment } from '../../../utils/auth'
import { isBot, recordSql } from '../../../utils/reads'

export default defineEventHandler(async event => {
 const db=environment(event).DB,id=getRouterParam(event,'id')!
 const body=z.object({event:z.enum(['view','read'])}).safeParse(await readBody(event))
 if(!body.success) throw createError({statusCode:400,statusMessage:'Unknown reading event'})
 if(isBot(getHeader(event,'user-agent'))) return {counted:false}
 // Only signed-in visitors carry a session cookie, so most readers skip this lookup.
 if(getHeader(event,'cookie')?.includes('session_token')){
  const session=await authFor(event).api.getSession({headers:event.headers})
  if(session?.user.role?.split(',').some(role=>['admin','moderator'].includes(role))) return {counted:false}
  if(session&&await db.prepare('SELECT 1 FROM guide_version WHERE guide_id=? AND author_id=? LIMIT 1').bind(id,session.user.id).first()) return {counted:false}
 }
 const result=await db.prepare(recordSql(body.data.event)).bind(id).run()
 return {counted:Boolean(result.meta.changes)}
})
