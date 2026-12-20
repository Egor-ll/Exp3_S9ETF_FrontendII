import { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setGenre, setSearch } from '../store';

const formatDate = value => new Date(`${value}T12:00:00`).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });

export default function LibraryPage() {
  const dispatch = useDispatch();
  const { books, status, error, genre, search } = useSelector(state => state.library);
  const [paused, setPaused] = useState(false);
  const trackRef = useRef(null);
  const genres = ['Todos', ...new Set(books.map(book => book.genre))];
  const shown = books.filter(book => (genre === 'Todos' || book.genre === genre) && `${book.title} ${book.author} ${book.isbn}`.toLocaleLowerCase().includes(search.toLocaleLowerCase())).slice(0, 10);
  const newest = useMemo(() => books.filter(book => book.newArrival).slice(0, 8), [books]);
  const available = books.reduce((total, book) => total + book.copies - book.loans.length, 0);
  const moveCarousel = direction => trackRef.current?.scrollBy({ left: direction * 330, behavior: 'smooth' });
  useEffect(() => {
    if (paused || newest.length < 2) return undefined;
    const timer = window.setInterval(() => {
      const track = trackRef.current;
      if (!track) return;
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 12;
      track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + 330, behavior: 'smooth' });
    }, 4500);
    return () => window.clearInterval(timer);
  }, [paused, newest.length]);

  return <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6">
    <section className="hero rounded-3xl shadow-sm"><div><span className="eyebrow">LECTURAS PARA TODOS</span><h1>Un buen libro<br/>siempre te encuentra.</h1><p>Explora nuestra colección y descubre la disponibilidad de cada ejemplar.</p></div><div className="hero-art" aria-hidden="true">📚</div></section>
    <section className="stats rounded-2xl shadow-sm"><div><small>LIBROS EN CATÁLOGO</small><strong>{books.length}</strong></div><div><small>COPIAS DISPONIBLES</small><strong>{available}</strong></div><div><small>GÉNEROS</small><strong>{Math.max(0, genres.length - 1)}</strong></div></section>
    <section className="new-arrivals rounded-2xl border border-stone-200 bg-white p-5 shadow-sm" aria-label="Nuevos libros llegados">
      <div className="section-head"><div><span className="eyebrow">RECIÉN LLEGADOS</span><h2><span className="hidden sm:inline">Novedades en la biblioteca</span><span className="sm:hidden">Novedades</span></h2></div><div className="carousel-tools"><button className="carousel-toggle" aria-label={paused ? 'Reanudar carrusel' : 'Pausar carrusel'} onClick={() => setPaused(!paused)}>{paused ? '▶' : 'Ⅱ'}</button><div className="carousel-controls"><button aria-label="Ver novedades anteriores" onClick={() => moveCarousel(-1)}>‹</button><button aria-label="Ver novedades siguientes" onClick={() => moveCarousel(1)}>›</button></div></div></div>
      <div className="arrival-track" ref={trackRef} onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocusCapture={() => setPaused(true)} onTouchStart={() => setPaused(true)}>{newest.map((book, index) => <article className="arrival-card" key={book.id}><div className={`arrival-cover c${index % 5}`}><span>NUEVO</span><b>{book.title}</b><small>{book.author}</small><img src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`} alt={`Portada de ${book.title}`} loading="lazy" onError={event => { event.currentTarget.style.display = 'none'; }}/></div><div className="arrival-copy"><span className="tag">{book.genre}</span><h3>{book.title}</h3><p>{book.author}</p><span className="arrival-availability">{book.copies - book.loans.length} copias disponibles</span></div></article>)}</div><div className="carousel-hint"><span>Desliza para explorar</span><span className="carousel-progress"><i/></span><span>{newest.length} novedades</span></div>
    </section>
    <section id="catalogo" className="mt-8 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-7"><div className="section-head"><div><span className="eyebrow">ENCUENTRA TU PRÓXIMA LECTURA</span><h2>Explorar catálogo</h2></div><label className="search">⌕ <input aria-label="Buscar libros" placeholder="Título, autor o ISBN" value={search} onChange={event => dispatch(setSearch(event.target.value))}/></label></div>
      <div className="filters">{genres.map(item => <button key={item} className={genre === item ? 'chosen' : ''} onClick={() => dispatch(setGenre(item))}>{item}</button>)}</div>
      {status === 'loading' && <p role="status">Cargando catálogo…</p>}{error && <p role="alert">{error}</p>}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">{shown.map((book, index) => <article className="book rounded-2xl border border-stone-200 bg-white transition-shadow hover:shadow-md" key={book.id}><div className={`cover c${index % 5}`}><span>LECTURAS<br/>PARA TODOS</span><b>{book.title}</b><small>{book.author}</small><img src={`https://covers.openlibrary.org/b/isbn/${book.isbn}-M.jpg?default=false`} alt={`Portada de ${book.title}`} loading="lazy" onError={event => { event.currentTarget.style.display = 'none'; }}/></div><div className="book-info"><span className="tag">{book.genre}</span><h3>{book.title}</h3><p>{book.author}</p><small>ISBN {book.isbn}</small><div className="availability"><span>{book.copies - book.loans.length} disponibles</span><span>{book.loans.length} prestados</span></div><details><summary className="details">Ver lectores con préstamo</summary><div className="borrowers">{book.loans.length ? book.loans.map((loan, loanIndex) => <p key={`${loan.user}-${loanIndex}`}>{loan.user} · préstamo {formatDate(loan.borrowedAt)} · devolución {formatDate(loan.dueAt)}</p>) : <p>Todas las copias disponibles</p>}</div></details></div></article>)}</div>
      {status === 'succeeded' && !shown.length && <p className="empty-state">No se encontraron libros con esos filtros.</p>}
    </section>
  </main>;
}
