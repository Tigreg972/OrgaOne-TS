import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ChangeType, ID, TargetStatus } from '@orgaone/types';
import type { PageProps } from '../types/ui';
import { createChange, updateTarget } from '../services/api';
import { isChangeType, isTargetStatus } from '../services/validation';
import { PageTitle, changeLabels, statusLabels, progress, dateLabel, ErrorMessage, Empty } from '../components/ui';
import { Icon } from '../components/icons';

export function UpdateOnce({ data, refresh }: PageProps) {
  const [type, setType] = useState<ChangeType>('address');
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('');
    try { await createChange({ type, value }); setValue(''); setOpen(false); refresh(); }
    catch(error) { setError(error instanceof Error ? error.message : 'Erreur inconnue'); }
    finally { setBusy(false); }
  }
  async function changeStatus(id: ID, targetId: ID, status: TargetStatus) {
    try { await updateTarget(id, targetId, { status }); refresh(); }
    catch(error) { setError(error instanceof Error ? error.message : 'Erreur inconnue'); }
  }
  return <>
    <PageTitle title="UpdateOnce" description="Déclarez une information une seule fois et suivez vos démarches."><button onClick={()=>setOpen(true)}><Icon name="plus" size={18}/> Nouveau changement</button></PageTitle>
    <div className="info-box"><Icon name="updateonce" size={24}/><div><strong>Vous gardez le contrôle.</strong><p>Les organismes sont proposés à partir du carnet de démonstration. Aucune information n’est envoyée : vous réalisez chaque démarche et indiquez son statut.</p></div></div>
    <ErrorMessage message={error}/>
    {open && <section className="panel editor"><h2>Quel changement souhaitez-vous déclarer ?</h2><form className="form-grid" onSubmit={submit}><label>Information<select aria-label="Type de changement" value={type} onChange={event=>{if(isChangeType(event.target.value)){setType(event.target.value);setValue('');}}}>{Object.entries(changeLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></label><label>Nouvelle information<input required type={type==='email'?'email':type==='phone'?'tel':'text'} placeholder={type==='address'?'Nouvelle adresse complète':type==='email'?'exemple@email.fr':'06 00 00 00 00'} value={value} onChange={event=>setValue(event.target.value)}/></label><div className="full"><p className="muted small">Organismes proposés : {data.organizations.filter(org=>org.changeTypes.includes(type)).map(org=>org.name).join(', ')}.</p></div><div className="actions full"><button disabled={busy}>Créer ma démarche</button><button className="secondary" type="button" onClick={()=>setOpen(false)}>Annuler</button></div></form></section>}
    {[...data.changes].sort((a,b)=>b.id-a.id).map(change=><section className="panel change" key={change.id}><div className="section-title"><div><h2>{change.title}</h2><p className="muted small">{dateLabel(change.createdAt)} · {change.value}</p></div><span className="category">{progress(change)===100?'Terminé':'En cours'}</span></div><div className="section-title small"><span>Progression</span><strong>{progress(change)} %</strong></div><progress max={100} value={progress(change)}/><div>{change.targets.map(target=><article className="list-row" key={target.id}><span className="item-icon teal"><Icon name="building"/></span><div className="grow"><strong>{target.organizationName}</strong><p>{changeLabels[change.type]}</p></div><select aria-label={'Statut '+target.organizationName} value={target.status} onChange={event=>{if(isTargetStatus(event.target.value))void changeStatus(change.id,target.id,event.target.value);}}>{Object.entries(statusLabels).map(([key,label])=><option key={key} value={key}>{label}</option>)}</select></article>)}</div></section>)}
    {!data.changes.length&&<section className="panel"><Empty text="Aucun changement déclaré."/></section>}
  </>;
}
