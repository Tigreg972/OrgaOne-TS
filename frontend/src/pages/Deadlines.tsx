import { useState } from 'react';
import type { FormEvent } from 'react';
import type { Deadline, CreateDeadline } from '@orgaone/types';
import type { PageProps } from '../types/ui';
import { createDeadline, updateDeadline } from '../services/api';
import { Badge, dateLabel, PageTitle, ErrorMessage, Empty } from '../components/ui';
import { Icon } from '../components/icons';

export function Deadlines({ data, refresh, navigate }: PageProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Deadline | null>(null);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState<'all' | 'active' | 'completed'>('all');
  function edit(item: Deadline | null) {
    setEditing(item); setTitle(item?.title ?? ''); setDueDate(item?.dueDate ?? ''); setOpen(true);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const input: CreateDeadline = { title, dueDate };
      if (editing) await updateDeadline(editing.id, input);
      else await createDeadline(input);
      setOpen(false); refresh();
    } catch (error) { setError(error instanceof Error ? error.message : 'Erreur inconnue'); }
    finally { setBusy(false); }
  }
  async function toggle(item: Deadline) {
    try { await updateDeadline(item.id, { status: item.status === 'completed' ? 'pending' : 'completed' }); refresh(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Erreur inconnue'); }
  }
  const visible = [...data.deadlines].filter(item => filter === 'all' || (filter === 'active' ? item.status !== 'completed' : item.status === 'completed')).sort((a,b)=>a.dueDate.localeCompare(b.dueDate));
  return <>
    <PageTitle title="Mes échéances" description="Anticipez vos renouvellements et vos dates limites."><button className="secondary" onClick={() => navigate('calendar')}><Icon name="calendar" size={18}/> Calendrier</button><button onClick={() => edit(null)}><Icon name="plus" size={18}/> Nouvelle échéance</button></PageTitle>
    <ErrorMessage message={error}/>
    {open && <section className="panel editor"><h2>{editing ? 'Modifier une échéance' : 'Créer une échéance'}</h2><form className="form-grid" onSubmit={submit}><label>Titre<input required minLength={2} maxLength={120} value={title} onChange={event=>setTitle(event.target.value)}/></label><label>Date limite<input required type="date" value={dueDate} onChange={event=>setDueDate(event.target.value)}/></label><div className="actions full"><button disabled={busy}>Enregistrer</button><button className="secondary" type="button" onClick={()=>setOpen(false)}>Annuler</button></div></form></section>}
    <div className="tabs">{(['all','active','completed'] as const).map(value=><button key={value} className={filter===value?'selected':'secondary'} onClick={()=>setFilter(value)}>{value==='all'?'Toutes':value==='active'?'À suivre':'Terminées'}</button>)}</div>
    <section className="panel">{visible.map(item=><article className="list-row" key={item.id}><span className="item-icon teal"><Icon name="calendar"/></span><div className="grow"><strong>{item.title}</strong><p>{dateLabel(item.dueDate)}</p></div><Badge status={item.status}/><div className="actions"><button className="secondary" onClick={()=>edit(item)}>Modifier</button><button className="secondary" onClick={()=>toggle(item)}>{item.status==='completed'?'Réouvrir':'Terminer'}</button></div></article>)}{!visible.length&&<Empty text="Aucune échéance."/>}</section>
  </>;
}
