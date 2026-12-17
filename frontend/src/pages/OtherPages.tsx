import { useState } from 'react';
import type { PageProps, Page } from '../types/ui';
import { PageTitle, Badge, Empty, dateLabel, progress, categories } from '../components/ui';
import { Icon } from '../components/icons';

export function Calendar({ data, navigate }: PageProps) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(),new Date().getMonth(),1));
  const days = new Date(month.getFullYear(), month.getMonth()+1,0).getDate();
  const offset = (month.getDay()+6)%7;
  const monthKey = month.getFullYear()+'-'+String(month.getMonth()+1).padStart(2,'0');
  function move(amount: number) { setMonth(new Date(month.getFullYear(),month.getMonth()+amount,1)); }
  return <>
    <PageTitle title="Calendrier" description="Retrouvez les dates importantes de votre administration."><button onClick={()=>navigate('deadlines')}><Icon name="plus" size={18}/> Gérer les échéances</button></PageTitle>
    <section className="panel calendar-panel"><div className="section-title"><h2>{month.toLocaleDateString('fr-FR',{month:'long',year:'numeric'})}</h2><div className="actions"><button className="secondary" aria-label="Mois précédent" onClick={()=>move(-1)}>‹</button><button className="secondary" onClick={()=>setMonth(new Date(new Date().getFullYear(),new Date().getMonth(),1))}>Aujourd’hui</button><button className="secondary" aria-label="Mois suivant" onClick={()=>move(1)}>›</button></div></div><div className="calendar-scroll"><div className="calendar-grid">{['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].map(day=><div className="weekday" key={day}>{day}</div>)}{Array.from({length:offset},(_,i)=><div className="day blank" key={'empty'+i}/>)}{Array.from({length:days},(_,i)=>{const date=monthKey+'-'+String(i+1).padStart(2,'0');return <div className="day" key={date}><strong>{i+1}</strong>{data.deadlines.filter(item=>item.dueDate===date).map(item=><button className={'calendar-event '+item.status} key={item.id} title={item.title} onClick={()=>navigate('deadlines')}>{item.title}</button>)}</div>;})}</div></div></section>
  </>;
}

export function Notifications({ data, navigate }: PageProps) {
  const current = new Date(); const limit = new Date(); limit.setDate(current.getDate()+7);
  const soon = data.deadlines.filter(item=>item.status!=='completed'&&new Date(item.dueDate+'T23:59:59')<=limit);
  const active = data.changes.filter(change=>progress(change)<100);
  return <><PageTitle title="Notifications" description="Alertes calculées à partir des échéances et des démarches."/><section className="panel">{soon.map(item=><article className="list-row" key={item.id}><span className="item-icon teal"><Icon name="deadlines"/></span><div className="grow"><strong>{item.title}</strong><p>{dateLabel(item.dueDate)}</p></div><button className="secondary" onClick={()=>navigate('deadlines')}>Consulter</button></article>)}{active.map(change=><article className="list-row" key={'change'+change.id}><span className="item-icon"><Icon name="updateonce"/></span><div className="grow"><strong>{change.title}</strong><p>{progress(change)} % de démarches traitées</p></div><button className="secondary" onClick={()=>navigate('updateonce')}>Consulter</button></article>)}{!soon.length&&!active.length&&<Empty text="Aucune alerte à afficher."/>}</section></>;
}

export function Search({ data, navigate }: PageProps) {
  const [query,setQuery]=useState('');
  const results: { id: string; title: string; detail: string; page: Page }[] = [
    ...data.documents.map(doc=>({id:'doc'+doc.id,title:doc.title,detail:'Document · '+categories[doc.category],page:'documents' as const})),
    ...data.deadlines.map(item=>({id:'deadline'+item.id,title:item.title,detail:'Échéance · '+dateLabel(item.dueDate),page:'deadlines' as const})),
    ...data.changes.map(change=>({id:'change'+change.id,title:change.title,detail:'UpdateOnce · '+change.value,page:'updateonce' as const})),
    ...data.organizations.map(org=>({id:'org'+org.id,title:org.name,detail:'Organisme',page:'settings' as const})),
  ];
  const visible = query.trim() ? results.filter(item=>(item.title+' '+item.detail).toLowerCase().includes(query.toLowerCase().trim())) : [];
  return <><PageTitle title="Recherche" description="Retrouvez vos documents, échéances et démarches."/><div className="search-field wide"><Icon name="search"/><input autoFocus aria-label="Recherche globale" placeholder="Que recherchez-vous ?" value={query} onChange={event=>setQuery(event.target.value)}/></div><section className="panel">{visible.map(item=><article className="list-row" key={item.id}><div className="grow"><strong>{item.title}</strong><p>{item.detail}</p></div><button className="secondary" onClick={()=>navigate(item.page)}>Ouvrir</button></article>)}{!visible.length&&<Empty text={query.trim()?'Aucun résultat.':'Saisissez un mot-clé.'}/>}</section></>;
}

export function Settings({ data, navigate }: PageProps) {
  return <><PageTitle title="Mon espace" description="Informations de profil et organismes de démonstration."/><section className="panel"><div className="section-title"><h2>Informations personnelles</h2><button onClick={()=>navigate('updateonce')}>Déclarer un changement</button></div><dl className="details"><dt>Nom</dt><dd>{data.user.firstName} {data.user.lastName}</dd><dt>Adresse</dt><dd>{data.contact.address}</dd><dt>Email</dt><dd>{data.contact.email}</dd><dt>Téléphone</dt><dd>{data.contact.phone}</dd><dt>Espace</dt><dd>Personnel</dd></dl></section><section className="panel"><h2>Organismes suivis</h2>{data.organizations.map(org=><article className="list-row" key={org.id}><span className="item-icon teal"><Icon name="building"/></span><div className="grow"><strong>{org.name}</strong><p>Contact fictif · {org.email}</p></div></article>)}</section></>;
}
