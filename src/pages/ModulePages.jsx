import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

const today = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
const formatDate = value => value ? new Date(`${value}T12:00:00`).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';
const allLoans = books => books.flatMap(book => book.loans.map(loan => ({ ...loan, title: book.title, author: book.author, isbn: book.isbn, bookId: book.id })));

function ModuleFrame({ eyebrow, title, description, children }) {
  return <main className="module-page mx-auto w-full max-w-6xl px-4 sm:px-6"><div className="module-intro"><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>{children}</main>;
}
function Metric({ label, value, tone = '' }) { return <article className={`metric-card rounded-2xl border border-stone-200 bg-white shadow-sm ${tone}`}><span>{label}</span><strong>{value}</strong></article>; }
function LoanRows({ loans }) {
  return loans.length ? <div className="module-table overflow-x-auto rounded-xl border border-stone-200 bg-white"><div className="module-row module-th"><span>LECTOR</span><span>LIBRO · AUTOR · ISBN</span><span>PRÉSTAMO</span><span>DEVOLUCIÓN</span></div>{loans.map(loan => <div className="module-row" key={`${loan.bookId}-${loan.user}-${loan.borrowedAt}`}><b>{loan.user}</b><span>{loan.title}<small className="block">{loan.author} · ISBN {loan.isbn}</small></span><span>{formatDate(loan.borrowedAt)}</span><span>{formatDate(loan.dueAt)}</span></div>)}</div> : <p className="empty-state">No hay préstamos para mostrar.</p>;
}
function IntegrationStatus({ kind, label, status, detail }) {
  const message = status === 'succeeded' ? 'Conectado' : status === 'failed' ? 'Error' : 'Cargando';
  return <p className="flex items-center gap-2"><i className={status === 'succeeded' ? 'ok' : ''}/>{label} · {message}{detail && <small className="text-stone-500">({detail})</small>}<span className="sr-only">{kind}</span></p>;
}

export function DashboardPage() {
  const { books, users, graphBooksCount, graphUsersCount, restStatus, graphqlStatus, status, error } = useSelector(state => state.library);
  const loans = allLoans(books);
  const late = loans.filter(loan => loan.dueAt < today()).length;
  const mostBorrowed = useMemo(() => [...books].sort((a, b) => b.loans.length - a.loans.length).slice(0, 5), [books]);
  return <ModuleFrame eyebrow="RESUMEN GENERAL" title="Biblioteca Lecturas para Todos" description="Consulta rápida del catálogo y su circulación actual.">
    {status === 'loading' && <p role="status">Cargando información…</p>}{status === 'failed' && <p role="alert">No se pudo cargar la información: {error}</p>}
    <div className="metric-grid"><Metric label="TÍTULOS EN CATÁLOGO" value={books.length}/><Metric label="COPIAS DISPONIBLES" value={books.reduce((total, book) => total + book.copies - book.loans.length, 0)} tone="green"/><Metric label="PRÉSTAMOS ACTIVOS" value={loans.length}/><Metric label="VENCIDOS" value={late} tone="amber"/></div>
    <div className="dashboard-panels"><section className="module-panel integration-status rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><h2>Comunicación con servicios mock</h2><IntegrationStatus kind="rest" label="REST" status={restStatus} detail={`${books.length} libros · ${users.length} socios`}/><IntegrationStatus kind="graphql" label="GraphQL" status={graphqlStatus} detail={`${graphBooksCount} libros · ${graphUsersCount} socios`}/><p className="module-note">Datos consultados al abrir la aplicación; los servicios no modifican registros.</p></section><section className="module-panel rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"><h2>Libros con más préstamos activos</h2><ol className="top-books">{mostBorrowed.map((book, index) => <li key={book.id}><span className="rank">{String(index + 1).padStart(2, '0')}</span><div><b>{book.title}</b><small>{book.author}</small></div><strong>{book.loans.length}</strong></li>)}</ol></section></div>
  </ModuleFrame>;
}

export function LoansPage() {
  const books = useSelector(state => state.library.books);
  const loans = allLoans(books);
  const [query, setQuery] = useState('');
  const filtered = loans.filter(loan => `${loan.user} ${loan.title} ${loan.author} ${loan.isbn}`.toLocaleLowerCase().includes(query.toLocaleLowerCase()));
  return <ModuleFrame eyebrow="CIRCULACIÓN" title="Préstamos" description="Consulta los libros actualmente prestados y sus fechas de devolución."><label className="module-search">⌕<input aria-label="Buscar préstamos" placeholder="Buscar persona, título o ISBN" value={query} onChange={event => setQuery(event.target.value)}/></label><LoanRows loans={filtered}/></ModuleFrame>;
}
