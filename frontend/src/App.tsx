import { useEffect, useState } from 'react';
import type { DashboardData } from '@orgaone/types';
import type { Page, PageProps } from './types/ui';
import { getDashboard } from './services/api';
import { Dashboard } from './components/Dashboard';
import { Documents } from './pages/Documents';
import { Deadlines } from './pages/Deadlines';
import { UpdateOnce } from './pages/UpdateOnce';
import { Calendar, Notifications, Search, Settings } from './pages/OtherPages';
import { Icon } from './components/icons';

const navigation: { name: string; items: { page: Page; label: string; icon: string }[] }[] = [
  {name:'Pilotage',items:[{page:'dashboard',label:'Tableau de bord',icon:'dashboard'},{page:'documents',label:'Documents',icon:'documents'},{page:'deadlines',label:'Échéances',icon:'deadlines'},{page:'calendar',label:'Calendrier',icon:'calendar'}]},
  {name:'Actions',items:[{page:'updateonce',label:'UpdateOnce',icon:'updateonce'},{page:'notifications',label:'Notifications',icon:'notifications'},{page:'search',label:'Recherche',icon:'search'}]},
  {name:'Compte',items:[{page:'settings',label:'Mon espace',icon:'settings'}]},
];

function currentPage(): Page {
  const hash = window.location.hash.slice(1);
  return navigation.flatMap(group=>group.items).find(item=>item.page===hash)?.page ?? 'dashboard';
}

export default function App() {
  const [page,setPage] = useState<Page>(currentPage);
  const [data,setData] = useState<DashboardData | null>(null);
  const [error,setError] = useState('');
  const [attempt,setAttempt] = useState(0);
  const [menu,setMenu] = useState(false);
  function navigate(next: Page) { window.location.hash=next; setPage(next); setMenu(false); window.scrollTo(0,0); }
  function refresh() { setAttempt(n=>n+1); }

  useEffect(()=>{
    const back=()=>{setPage(currentPage());setMenu(false);};
    window.addEventListener('hashchange',back);
    return ()=>window.removeEventListener('hashchange',back);
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    setError('');
    getDashboard(controller.signal).then(result=>{if(!controller.signal.aborted)setData(result);})
      .catch(error=>{if(!controller.signal.aborted)setError(error instanceof Error?error.message:'Erreur inconnue');});
    return ()=>controller.abort();
  },[attempt]);

  function render(props: PageProps) {
    switch(page) {
      case 'dashboard': return <Dashboard {...props}/>;
      case 'documents': return <Documents {...props}/>;
      case 'deadlines': return <Deadlines {...props}/>;
      case 'calendar': return <Calendar {...props}/>;
      case 'updateonce': return <UpdateOnce {...props}/>;
      case 'notifications': return <Notifications {...props}/>;
      case 'search': return <Search {...props}/>;
      case 'settings': return <Settings {...props}/>;
    }
  }
  const label = navigation.flatMap(group=>group.items).find(item=>item.page===page)?.label;
  return <div className="layout">
    {menu&&<button className="backdrop" aria-label="Fermer le menu" onClick={()=>setMenu(false)}/>}
    <aside className={'sidebar '+(menu?'mobile-open':'')}><button className="brand" onClick={()=>navigate('dashboard')}><img src="/favicon.svg" alt="" width={34} height={34}/><strong>OrgaOne</strong></button>
      <nav aria-label="Navigation principale">{navigation.map(group=><div className="nav-group" key={group.name}><p>{group.name}</p>{group.items.map(item=><button key={item.page} className={'nav-link '+(page===item.page?'active':'')} aria-current={page===item.page?'page':undefined} onClick={()=>navigate(item.page)}><Icon name={item.icon} size={19}/>{item.label}</button>)}</div>)}</nav>
      <button className="account" onClick={()=>navigate('settings')}><span className="avatar">{data?.user.firstName.charAt(0)??'A'}{data?.user.lastName.charAt(0)??'M'}</span><span><strong>{data?data.user.firstName+' '+data.user.lastName:'Utilisateur'}</strong><small>Espace personnel</small></span><Icon name="settings" size={17}/></button>
    </aside>
    <div className="main-area"><header className="topbar"><button className="icon-button mobile-menu" aria-label="Menu" onClick={()=>setMenu(!menu)}><Icon name="menu"/></button><strong>{label}</strong><div className="grow"/><button className="top-search secondary" onClick={()=>navigate('search')}><Icon name="search" size={17}/> Rechercher</button><button className="icon-button" aria-label="Notifications" onClick={()=>navigate('notifications')}><Icon name="notifications"/></button><span className="demo-label">Démo locale</span></header>
      <main className="main-content">{error&&<section className="panel error" role="alert">{error}. Vérifiez le backend. <button onClick={refresh}>Réessayer</button></section>}{!data&&!error&&<p role="status">Chargement…</p>}{data&&render({data,refresh,navigate})}<footer>OrgaOne · Version pédagogique TypeScript · Données de démonstration en mémoire</footer></main>
    </div>
  </div>;
}
