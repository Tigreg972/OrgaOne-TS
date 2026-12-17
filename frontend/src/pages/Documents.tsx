import { useState } from 'react';
import type { AdministrativeDocument } from '@orgaone/types';
import type { CategoryFilter, PageProps } from '../types/ui';
import { DocumentForm } from '../components/DocumentForm';
import { Icon } from '../components/icons';
import { categories, dateLabel, PageTitle, Empty, ErrorMessage } from '../components/ui';
import { isCategory } from '../services/validation';
import { removeDocument } from '../services/api';

export function Documents({ data, refresh }: PageProps) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [editing, setEditing] = useState<AdministrativeDocument | null>(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const visible = data.documents.filter(doc => (filter === 'all' || doc.category === filter) && doc.title.toLowerCase().includes(query.toLowerCase()));

  async function remove(doc: AdministrativeDocument) {
    if (!window.confirm('Supprimer « ' + doc.title + ' » ?')) return;
    try { await removeDocument(doc.id); refresh(); }
    catch (error) { setError(error instanceof Error ? error.message : 'Erreur inconnue'); }
  }

  return <>
    <PageTitle title="Mes documents" description={data.documents.length + ' documents dans votre coffre administratif.'}>
      <button onClick={() => {setEditing(null); setOpen(true);}}><Icon name="upload" size={18}/> Ajouter un document</button>
    </PageTitle>
    {open && <DocumentForm key={editing?.id ?? 'new'} document={editing} onSaved={() => {setOpen(false); setFilter('all'); setQuery(''); refresh();}} onCancel={() => setOpen(false)}/>}
    <ErrorMessage message={error}/>
    <div className="toolbar"><div className="search-field"><Icon name="search" size={18}/><input aria-label="Rechercher un document" placeholder="Rechercher dans mes documents" value={query} onChange={event => setQuery(event.target.value)}/></div><select aria-label="Catégorie" value={filter} onChange={event => {const value=event.target.value; if (value==='all'||isCategory(value)) setFilter(value);}}><option value="all">Toutes les catégories</option>{Object.entries(categories).map(([key,label]) => <option key={key} value={key}>{label}</option>)}</select></div>
    <div className="document-grid">{visible.map(doc => <section key={doc.id} className="panel document-card"><div className="section-title"><span className="item-icon"><Icon name="documents" size={23}/></span><span className="category">{categories[doc.category]}</span></div><h3>{doc.title}</h3><p className="muted">{dateLabel(doc.createdAt)}</p>{doc.attachment ? <p className="small">{doc.attachment.name} · {Math.ceil(doc.attachment.size/1024)} Ko</p> : <p className="small muted">Fiche sans fichier joint</p>}<div className="actions">{doc.attachment && <a className="button secondary" href={'/api/documents/'+doc.id+'/file'}>Télécharger</a>}<button className="secondary" onClick={() => {setEditing(doc); setOpen(true);}}>Modifier</button><button className="link danger" onClick={() => remove(doc)}>Supprimer</button></div></section>)}</div>
    {!visible.length && <section className="panel"><Empty text="Aucun document ne correspond à la recherche."/></section>}
  </>;
}
