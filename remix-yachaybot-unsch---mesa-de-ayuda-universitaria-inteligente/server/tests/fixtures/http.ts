import express from 'express';
import cookieParser from 'cookie-parser';
import {apiRouter} from '../../routes.js';
import {authMiddleware,verifyOrigin,createSession} from '../../auth/middleware.js';
import {initDatabase,prisma} from '../../db/prisma.js';
import {provisionAccounts} from './acceptance.js';
export const app=express();app.use(express.json());app.use(cookieParser());app.use(authMiddleware);app.use(verifyOrigin);app.use('/api',apiRouter);
export async function actors(){await initDatabase();await provisionAccounts('isolated-tests-only');const result:any={};for(const name of ['administrador','administrador2','estudiante','estudiante2','personal','personal2']){const user=await prisma.user.findUniqueOrThrow({where:{email:name+'@yachay.local'}});result[name]={...user,token:await createSession(user.id)};}return result;}
