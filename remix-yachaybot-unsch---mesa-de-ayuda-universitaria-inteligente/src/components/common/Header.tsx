import React from 'react';
import {useAuth} from '../../context/AuthContext';
import {useNavigate} from 'react-router-dom';
import {Menu,LogOut} from 'lucide-react';
export function Header({onToggleMobileSidebar}:{onToggleMobileSidebar?:()=>void}){
 const {user,role,logout}=useAuth();const navigate=useNavigate();
 return <header className="app-header"><button className="lg:hidden" aria-label="Abrir navegación" onClick={onToggleMobileSidebar}><Menu size={20}/></button><span>UNSCH · {({ADMIN:'Administración',STAFF:'Consultas',STUDENT:'Consultas'} as any)[role]}</span><div><span>{user?.name}</span><button onClick={async()=>{await logout();navigate('/login');}}><LogOut size={16}/>Cerrar sesión</button></div></header>;
}

