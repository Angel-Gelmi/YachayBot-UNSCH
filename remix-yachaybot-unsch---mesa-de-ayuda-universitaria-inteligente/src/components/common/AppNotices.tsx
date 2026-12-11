import {Toaster} from 'sonner';
import './notices.css';
export function AppNotices(){return <Toaster position="top-right" richColors closeButton expand visibleToasts={3} duration={7000} offset={24} mobileOffset={16} containerAriaLabel="Avisos del sistema" toastOptions={{closeButtonAriaLabel:'Cerrar aviso',classNames:{toast:'yachay-notice',title:'yachay-notice-title',description:'yachay-notice-description',closeButton:'yachay-notice-close'},closeButton:true}}/>;}
