import type { PageProps, Page } from '../types/ui';
import { Badge, dateLabel, progress, categories, PageTitle, Empty } from './ui';
import { Icon } from './icons';

export function Dashboard({ data, navigate }: PageProps) {
  const upcoming = data.deadlines.filter(item => item.status !== 'completed').sort((a,b) => a.dueDate.localeCompare(b.dueDate));
  const activeChanges = data.changes.filter(change => progress(change) < 100);
  const stats: { label: string; value: number; icon: string; page: Page }[] = [
    { label: 'Documents', value: data.documents.length, icon: 'documents', page: 'documents' },
    { label: 'Échéances à suivre', value: upcoming.length, icon: 'deadlines', page: 'deadlines' },
    { label: 'Changements actifs', value: activeChanges.length, icon: 'updateonce', page: 'updateonce' },
    { label: 'Organismes', value: data.organizations.length, icon: 'building', page: 'settings' },
  ];
  return <>
    <PageTitle title={'Bonjour ' + data.user.firstName + ' 👋'} description="Retrouvez votre vie administrative au même endroit.">
      <button onClick={() => navigate('documents')}><Icon name="plus" size={18}/> Gérer mes documents</button>
    </PageTitle>
    <div className="stats">{stats.map(stat => <button className="stat" key={stat.label} onClick={() => navigate(stat.page)}><span className="stat-icon"><Icon name={stat.icon}/></span><strong>{stat.value}</strong><span>{stat.label}</span></button>)}</div>
    <section className="update-banner">
      <div><span className="brand-sub">UpdateOnce</span><h2>Un changement, une seule saisie.</h2><p>Préparez vos démarches auprès des organismes concernés et suivez leur avancement.</p><button className="white" onClick={() => navigate('updateonce')}>Ouvrir UpdateOnce <Icon name="arrow-right" size={17}/></button></div>
      <span className="banner-icon"><Icon name="updateonce" size={88} strokeWidth={1}/></span>
    </section>
    <div className="columns">
      <section className="panel"><div className="section-title"><h2>Prochaines échéances</h2><button className="link" onClick={() => navigate('deadlines')}>Tout voir</button></div>
        {upcoming.slice(0,4).map(item => <article className="list-row" key={item.id}><span className="item-icon teal"><Icon name="calendar"/></span><div className="grow"><strong>{item.title}</strong><p>{dateLabel(item.dueDate)}</p></div><Badge status={item.status}/></article>)}
        {!upcoming.length && <Empty text="Aucune échéance en attente."/>}
      </section>
      <section className="panel"><div className="section-title"><h2>Documents récents</h2><button className="link" onClick={() => navigate('documents')}>Tout voir</button></div>
        {[...data.documents].sort((a,b) => b.id-a.id).slice(0,4).map(doc => <article className="list-row" key={doc.id}><span className="item-icon"><Icon name="documents"/></span><div className="grow"><strong>{doc.title}</strong><p>{categories[doc.category]} · {dateLabel(doc.createdAt)}</p></div></article>)}
        {!data.documents.length && <Empty text="Aucun document."/>}
      </section>
    </div>
    <section className="panel"><div className="section-title"><h2>Suivi UpdateOnce</h2><button className="link" onClick={() => navigate('updateonce')}>Voir mes démarches</button></div>
      {activeChanges.map(change => <div className="change-summary" key={change.id}><div className="section-title"><strong>{change.title}</strong><span>{progress(change)} %</span></div><progress max={100} value={progress(change)}/></div>)}
      {!activeChanges.length && <Empty text="Aucun changement actif."/>}
    </section>
  </>;
}
