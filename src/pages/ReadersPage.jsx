import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';

const formatDate = value => new Date(`${value}T12:00:00`).toLocaleDateString('es-CL', { day: '2-digit', month: 'short', year: 'numeric' });
const toISODate = date => `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
const monthTitle = date => date.toLocaleDateString('es-CL',{month:'long',year:'numeric'});

function LoanCalendar({loans, selectedDate, onSelectDate}) {
  const defaultMonth = loans[0]?.borrowedAt ? new Date(`${loans[0].borrowedAt}T12:00:00`) : new Date();
  const [month, setMonth] = useState(()=>new Date(defaultMonth.getFullYear(),defaultMonth.getMonth(),1));
  const events = useMemo(()=>loans.reduce((map,loan)=>{
    map[loan.borrowedAt] ||= {borrowed:[],due:[]}; map[loan.dueAt] ||= {borrowed:[],due:[]};
    map[loan.borrowedAt].borrowed.push(loan); map[loan.dueAt].due.push(loan); return map;
  },{}),[loans]);
  const offset=(new Date(month.getFullYear(),month.getMonth(),1).getDay()+6)%7;
  const daysInMonth=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  const cells=Array.from({length:Math.ceil((offset+daysInMonth)/7)*7},(_,i)=>{const n=i-offset+1;return n>0&&n<=daysInMonth?n:null});
  const changeMonth=amount=>setMonth(current=>new Date(current.getFullYear(),current.getMonth()+amount,1));
  return <section className="loan-calendar" aria-label="Calendario de préstamos">
    <div className="calendar-header"><div><span className="eyebrow">FECHAS DE PRÉSTAMO Y DEVOLUCIÓN</span><h2>Calendario de préstamos</h2></div><div className="calendar-controls"><button aria-label="Mes anterior" onClick={()=>changeMonth(-1)}>‹</button><strong>{monthTitle(month)}</strong><button aria-label="Mes siguiente" onClick={()=>changeMonth(1)}>›</button></div></div>
    <div className="calendar-layout"><div className="calendar-panel">
      <div className="calendar-weekdays">{['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(day=><span key={day}>{day}</span>)}</div>
      <div className="calendar-days">{cells.map((day,index)=>{if(!day)return <span className="calendar-empty" key={`empty-${index}`}/>;const date=toISODate(new Date(month.getFullYear(),month.getMonth(),day));const event=events[date];return <button key={date} className={`calendar-day ${selectedDate===date?'selected':''}`} onClick={()=>onSelectDate(selectedDate===date?'':date)} aria-label={`${day} ${monthTitle(month)}${event?.borrowed.length?' · préstamo':''}${event?.due.length?' · devolución':''}`} aria-pressed={selectedDate===date}><span>{day}</span><i className={event?.borrowed.length?'borrow-dot':''}/><i className={event?.due.length?'due-dot':''}/></button>})}</div>
      <div className="calendar-legend"><span><i className="borrow-dot"/> Día del préstamo</span><span><i className="due-dot"/> Día de devolución</span></div>
    </div><aside className="calendar-info"><span className="calendar-info-icon">▦</span><h3>{selectedDate?formatDate(selectedDate):'Consulta una fecha'}</h3><p>{selectedDate?'Préstamos asociados al día seleccionado.':'Selecciona un día del calendario para filtrar los préstamos.'}</p><div><span className="legend-chip green">Préstamo</span><span className="legend-chip red">Devolución</span></div>{selectedDate&&<button className="clear-date" onClick={()=>onSelectDate('')}>Quitar filtro ×</button>}</aside></div>
  </section>;
}

export default function ReadersPage() {
  const { users, status, error } = useSelector(state => state.library);
  const [selectedDate,setSelectedDate]=useState('');
  const [readerSearch,setReaderSearch]=useState('');
  const totalLoans = users.reduce((total, user) => total + user.loans.length, 0);
  const allLoans = users.flatMap(user=>user.loans.map(loan=>({...loan,user:user.name})));
  const visibleLoans=allLoans.filter(loan=>(!selectedDate||loan.borrowedAt===selectedDate||loan.dueAt===selectedDate)&&`${loan.user} ${loan.book} ${loan.author} ${loan.isbn}`.toLocaleLowerCase().includes(readerSearch.toLocaleLowerCase()));

  return <main className="readers-page">
    <section className="readers-intro"><div><span className="eyebrow">COMUNIDAD LECTORA</span><h1>Lectores y préstamos</h1><p>Un vistazo claro a quién disfruta cada libro y cuándo debe devolverlo.</p></div><div className="reader-summary"><span className="summary-icon">♧</span><div><strong>{users.length}</strong><small>lectores activos</small></div><i/><div><strong>{totalLoans}</strong><small>libros prestados</small></div></div></section>
    {status === 'loading' && !users.length && <p role="status" className="reader-message">Cargando lectores y préstamos…</p>}
    {!!users.length && <section className="member-directory"><div className="filtered-loans-head"><div><span className="eyebrow">DIRECTORIO</span><h2>Socios registrados</h2></div><span className="filtered-count">{users.length} socios</span></div><div className="member-grid">{users.map(user=><article className="member-card" key={user.name}><div className="member-card-top"><span className="reader-avatar">{user.name.split(' ').map(part=>part[0]).slice(0,2).join('')}</span><div><h3>{user.name}</h3><span className={`member-status ${user.status==='Activo'?'is-active':'is-suspended'}`}>{user.status||'Activo'}</span></div></div><dl><div><dt>RUT</dt><dd>{user.rut||'Sin registrar'}</dd></div><div><dt>CORREO</dt><dd>{user.email||'Sin registrar'}</dd></div><div><dt>TELÉFONO</dt><dd>{user.phone||'Sin registrar'}</dd></div><div><dt>PRÉSTAMOS ACTIVOS</dt><dd>{user.loans.length}</dd></div></dl></article>)}</div></section>}
    {error && <p role="alert" className="reader-message error">{error}</p>}
    {status === 'succeeded' && !users.length && <p className="reader-message">Todavía no hay préstamos activos.</p>}
    {!!users.length && <>
      <LoanCalendar loans={allLoans} selectedDate={selectedDate} onSelectDate={setSelectedDate}/>
      <section className="filtered-loans" aria-live="polite"><div className="filtered-loans-head"><div><span className="eyebrow">{selectedDate?'RESULTADOS DE LA FECHA':'RESUMEN DE PRÉSTAMOS'}</span><h2>{selectedDate?`Préstamos · ${formatDate(selectedDate)}`:readerSearch?`Resultados para “${readerSearch}”`:'Todos los préstamos activos'}</h2></div><label className="loan-search">⌕<input aria-label="Buscar préstamos por persona o libro" placeholder="Nombre de persona o libro" value={readerSearch} onChange={event=>setReaderSearch(event.target.value)}/></label><span className="filtered-count">{visibleLoans.length} {visibleLoans.length===1?'préstamo':'préstamos'}</span></div>
        {!visibleLoans.length?<p className="reader-message">No hay préstamos asociados a esta fecha. Prueba con otro día.</p>:<div className="filtered-loan-list">{visibleLoans.map(loan=><article className="filtered-loan" key={`${loan.isbn}-${loan.borrowedAt}-${loan.user}`}><span className="reader-avatar" aria-hidden="true">{loan.user.split(' ').map(part=>part[0]).slice(0,2).join('')}</span><div className="filtered-book"><h3>{loan.book}</h3><p>{loan.author} · ISBN {loan.isbn}</p><strong>{loan.user}</strong></div><div className="filtered-dates"><span className="date-pill green"><i/>Préstamo <b>{formatDate(loan.borrowedAt)}</b></span><span className="date-pill red"><i/>Devolución <b>{formatDate(loan.dueAt)}</b></span></div></article>)}</div>}
      </section>
    </>}
  </main>;
}


