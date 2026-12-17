import { useState } from 'react';
import type { FormEvent } from 'react';
import type { CreateDocument, DocumentCategory, FileInput, UpdateDocument } from '@orgaone/types';
import type { DocumentFormProps } from '../types/ui';
import { saveDocument } from '../services/api';
import { isCategory, isMime } from '../services/validation';
import { ErrorMessage, categories } from './ui';

async function readFile(file: File): Promise<FileInput> {
  if (!isMime(file.type) || file.size > 4 * 1024 * 1024) throw new Error('Choisissez un PDF, PNG ou JPEG de 4 Mo maximum.');
  const mime = file.type;
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Lecture impossible'));
    reader.onload = () => {
      if (typeof reader.result !== 'string') return reject(new Error('Lecture impossible'));
      resolve({ name: file.name, mime, base64: reader.result.split(',')[1] ?? '' });
    };
    reader.readAsDataURL(file);
  });
}

export function DocumentForm({ document, onSaved, onCancel }: DocumentFormProps) {
  const [title, setTitle] = useState(document?.title ?? '');
  const [category, setCategory] = useState<DocumentCategory>(document?.category ?? 'identity');
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(''); setSaving(true);
    try {
      if (document) {
        const input: UpdateDocument = { title, category };
        await saveDocument(input, document.id);
      } else {
        const input: CreateDocument = { title, category };
        if (file) input.file = await readFile(file);
        await saveDocument(input, null);
      }
      onSaved();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Erreur inconnue');
    } finally { setSaving(false); }
  }

  return <section className="panel editor">
    <h2>{document ? 'Modifier le document' : 'Ajouter un document'}</h2>
    <form onSubmit={submit} className="form-grid">
      <label>Titre<input required minLength={2} maxLength={120} value={title} onChange={event => setTitle(event.target.value)} /></label>
      <label>Catégorie<select aria-label="Catégorie du document" value={category} onChange={event => {
        if (isCategory(event.target.value)) setCategory(event.target.value);
      }}>{Object.entries(categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select></label>
      {!document && <label className="full">Fichier facultatif (PDF, PNG, JPEG · 4 Mo max)<input type="file" accept=".pdf,.png,.jpeg,.jpg" onChange={event => {
        const selected = event.target.files?.[0] ?? null;
        setFile(selected);
        if (selected && title === '') setTitle(selected.name.replace(/\.[^.]+$/, ''));
      }}/></label>}
      <ErrorMessage message={error}/>
      <div className="actions full"><button disabled={saving} type="submit">{saving ? 'Enregistrement…' : 'Enregistrer'}</button><button className="secondary" type="button" disabled={saving} onClick={onCancel}>Annuler</button></div>
    </form>
  </section>;
}
