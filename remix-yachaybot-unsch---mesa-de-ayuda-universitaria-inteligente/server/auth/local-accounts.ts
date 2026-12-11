import bcrypt from 'bcryptjs';
import {prisma} from '../db/prisma.js';

/** Operational setup only. Additional actors belong to isolated test fixtures. */
export async function provisionLocalAccounts(password:string){
 const passwordHash=await bcrypt.hash(password,12);
 for(const [name,role] of [['administrador','ADMIN'],['estudiante','STUDENT']] as const){
  await prisma.user.upsert({where:{email:name+'@yachay.local'},update:{},create:{
   name:name==='administrador'?'Administrador':'Estudiante',email:name+'@yachay.local',
   universityCode:'LOCAL-'+name,passwordHash,role,
  }});
 }
}
