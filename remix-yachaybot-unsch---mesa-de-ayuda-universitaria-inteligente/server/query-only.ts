import {Router} from 'express';
import {requireAuth} from './auth/middleware.js';

/** CR-003: the public product answers document questions; legacy cases are read-only. */
export const queryOnlyRouter=Router();
queryOnlyRouter.use((req,res,next)=>{
 const write=!['GET','HEAD','OPTIONS'].includes(req.method);
 const retired=write&&(/^\/tickets(?:\/|$)/.test(req.path)||/^\/chat\/conversations\/[^/]+\/assistance\/?$/.test(req.path)||/^\/admin\/(areas|procedures)(?:\/|$)/.test(req.path));
 if(retired)return requireAuth(req,res,()=>res.status(410).json({success:false,error:{code:'CONSULTATION_ONLY',message:'YachayBot responde consultas sobre documentos. La gestión de atenciones y trámites está retirada.'}}));
 if(write&&/^\/admin\/users(?:\/|$)/.test(req.path)&&req.body?.role==='STAFF')return requireAuth(req,res,()=>res.status(422).json({success:false,error:{code:'ROLE_RETIRED',message:'Los perfiles nuevos son consultante o administrador.'}}));
 next();
});
