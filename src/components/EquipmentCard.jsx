import React, { useState } from 'react';
import StatusBadge from './StatusBadge';

export default function EquipmentCard({ equipment, onReserve, reservations = [] }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const today = new Date().toISOString().split('T')[0];

  // Separacja aktywnych rezerwacji na podstawie ich statusu
  const approvedBookings = reservations.filter(res => 
    res.equipmentId === equipment.id && res.status === 'ZATWIERDZONA' && res.endDate >= today
  );
  
  const pendingBookings = reservations.filter(res => 
    res.equipmentId === equipment.id && res.status === 'OCZEKUJACA' && res.endDate >= today
  );

  // Weryfikuje wystąpienie twardego konfliktu (pokrycie z zatwierdzoną rezerwacją)
  const isHardConflict = () => {
    if (!startDate || !endDate) return false;
    return approvedBookings.some(res => startDate <= res.endDate && endDate >= res.startDate);
  };

  // Weryfikuje wystąpienie miękkiego konfliktu (pokrycie z oczekującym wnioskiem)
  const isSoftConflict = () => {
    if (!startDate || !endDate) return false;
    return pendingBookings.some(res => startDate <= res.endDate && endDate >= res.startDate);
  };

  // Inicjuje proces rezerwacji i resetuje stan formularza po poprawnej weryfikacji logiki
  const handleReserveClick = () => {
    if (isHardConflict()) return; 
    onReserve(equipment.id, startDate, endDate);
    setStartDate('');
    setEndDate('');
  };

  // Obsługuje zmianę daty początkowej, korygując datę końcową w przypadku zaburzenia chronologii
  const handleStartDateChange = (e) => {
    const newStart = e.target.value;
    setStartDate(newStart);
    if (endDate && newStart > endDate) setEndDate('');
  };

  // Ewaluacja stanu konfliktów dla aktualnie wprowadzonych dat w formularzu
  const hasHardConflict = isHardConflict();
  const hasSoftConflict = isSoftConflict();

  return (
    <div className="card">
      <div className="card-header">
        <h3>{equipment.name}</h3>
        <StatusBadge status={equipment.status} />
      </div>
      
      <p className="desc">{equipment.description}</p>
      
      {equipment.status === 'SPRAWNY' ? (
        <div className="booking-form">
          
          {/* Wykaz zablokowanych terminów */}
          {approvedBookings.length > 0 && (
            <div style={{ marginBottom: '10px', padding: '10px', background: '#fef2f2', borderRadius: '6px', border: '1px solid #fee2e2' }}>
              <strong style={{ fontSize: '12px', color: '#991b1b', display: 'block' }}>🛑 Sprzęt niedostępny:</strong>
              <ul style={{ margin: '5px 0 0 0', paddingLeft: '15px', fontSize: '12px', color: '#7f1d1d' }}>
                {approvedBookings.map(b => <li key={b.id}>{b.startDate} do {b.endDate}</li>)}
              </ul>
            </div>
          )}

          {/* Wykaz oczekujących wniosków */}
          {pendingBookings.length > 0 && (
            <div style={{ marginBottom: '15px', padding: '10px', background: '#fffbeb', borderRadius: '6px', border: '1px solid #fef3c7' }}>
              <strong style={{ fontSize: '12px', color: '#b45309', display: 'block' }}>⏳ Złożone wnioski (oczekujące):</strong>
              <ul style={{ margin: '5px 0 0 0', paddingLeft: '15px', fontSize: '12px', color: '#92400e' }}>
                {pendingBookings.map(b => <li key={b.id}>{b.startDate} do {b.endDate}</li>)}
              </ul>
            </div>
          )}

          <div className="date-inputs">
            <div className="input-field">
              <label>Data od:</label>
              <input type="date" value={startDate} min={today} onChange={handleStartDateChange} style={{ borderColor: hasHardConflict ? '#ef4444' : (hasSoftConflict ? '#f59e0b' : '#cbd5e1') }} />
            </div>
            
            <div className="input-field">
              <label>Data do:</label>
              <input type="date" value={endDate} min={startDate || today} onChange={(e) => setEndDate(e.target.value)} style={{ borderColor: hasHardConflict ? '#ef4444' : (hasSoftConflict ? '#f59e0b' : '#cbd5e1') }} />
            </div>
          </div>
          
          {/* Komunikaty walidacyjne w czasie rzeczywistym */}
          {hasHardConflict && (
            <p style={{ color: '#ef4444', fontSize: '12px', marginTop: '10px', fontWeight: 'bold' }}>⚠ Termin nakłada się na zatwierdzoną rezerwację.</p>
          )}
          {hasSoftConflict && !hasHardConflict && (
            <p style={{ color: '#d97706', fontSize: '12px', marginTop: '10px', fontWeight: 'bold' }}>ℹ️ Termin koliduje z oczekującym wnioskiem. Rezerwacja możliwa.</p>
          )}

          <button 
            className="btn-primary" 
            onClick={handleReserveClick}
            disabled={!startDate || !endDate || hasHardConflict}
            style={{ 
              marginTop: '15px', width: '100%', 
              opacity: (!startDate || !endDate || hasHardConflict) ? 0.5 : 1,
              cursor: (!startDate || !endDate || hasHardConflict) ? 'not-allowed' : 'pointer'
            }}
          >
            Wyślij wniosek o rezerwację
          </button>
        </div>
      ) : (
        <div className="unavailable-notice" style={{ marginTop: '15px' }}>
          <p style={{ color: '#ef4444', fontWeight: 'bold', fontSize: '0.9em' }}>⚠ Sprzęt aktualnie wyłączony z wypożyczeń.</p>
        </div>
      )}
    </div>
  );
}