import React, { useState } from 'react';
import StatusBadge from '../components/StatusBadge';

// Główny komponent widoku administratora, integrujący zarządzanie wnioskami, katalogiem sprzętu oraz historią
export default function AdminView({ equipments, reservations, onStatusChange, onAddEquipment, onEquipmentStatusChange, onUpdateEndDate }) {
  // Stan lokalny formularza rejestracji nowego sprzętu
  const [newEqName, setNewEqName] = useState('');
  const [newEqDesc, setNewEqDesc] = useState('');
  
  // Zarządzanie stanem interfejsu użytkownika (modal i panele akcji)
  const [modalEqId, setModalEqId] = useState(null); // Identyfikator sprzętu aktywnego w oknie modalnym
  const [actionResId, setActionResId] = useState(null); // Identyfikator rezerwacji z rozwiniętym panelem akcji

  // Agregacja wniosków oczekujących na decyzję
  const pendingReservations = reservations.filter(res => res.status === 'OCZEKUJACA');
  
  // Wyznaczenie bieżącej daty w formacie ISO (RRRR-MM-DD) do celów walidacyjnych
  const today = new Date().toISOString().split('T')[0];

  // Obsługa zdarzenia zapisu nowego sprzętu do bazy
  const handleAdd = (e) => {
    e.preventDefault();
    onAddEquipment(newEqName, newEqDesc);
    setNewEqName('');
    setNewEqDesc('');
  };

  // Ekstrakcja danych wybranego sprzętu oraz jego historii na potrzeby okna modalnego
  const activeModalEq = equipments.find(eq => eq.id === modalEqId);
  const modalHistory = activeModalEq 
    ? reservations.filter(res => res.equipmentId === modalEqId && res.status !== 'OCZEKUJACA') 
    : [];

  return (
    <div className="view-container" style={{ position: 'relative' }}>
      {/* Moduł 1: Zarządzanie oczekującymi wnioskami rezerwacyjnymi */}
      <h2>Oczekujące prośby</h2>
      {pendingReservations.length === 0 ? (
        <p className="empty-state">Brak nowych próśb o sprzęt.</p>
      ) : (
        <table className="data-table">
          <thead>
            <tr>
              <th>Student</th>
              <th>Kontakt</th>
              <th>Sprzęt</th>
              <th>Termin</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {pendingReservations.map(res => {
              const eqName = equipments.find(e => e.id === res.equipmentId)?.name || 'Nieznany sprzęt';
              return (
                <tr key={res.id}>
                  <td><strong>{res.studentName}</strong></td>
                  <td>{res.studentPhone}</td>
                  <td>{eqName}</td>
                  <td>{res.startDate} &rarr; {res.endDate}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px' }}>
                      <button className="btn-success" onClick={() => onStatusChange(res.id, 'ZATWIERDZONA')}>Zatwierdź</button>
                      <button className="btn-danger" onClick={() => {
                        const reason = window.prompt("Podaj powód odrzucenia wniosku:");
                        if (reason !== null) onStatusChange(res.id, 'ODRZUCONA', reason);
                      }}>Odrzuć</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <hr style={{ margin: '40px 0', border: 'none', borderTop: '1px solid #e2e8f0' }} />

      {/* Moduł 2: Formularz rejestracji nowego sprzętu */}
      <h2>Katalog i historia sprzętu</h2>
      <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', marginBottom: '20px', border: '1px solid #e2e8f0' }}>
        <h3 style={{ marginTop: 0, fontSize: '1.1em' }}>Dodaj nowy sprzęt</h3>
        <form onSubmit={handleAdd} style={{ display: 'flex', gap: '10px' }}>
          <input type="text" placeholder="Nazwa sprzętu" value={newEqName} onChange={e => setNewEqName(e.target.value)} required style={{ flex: 1, padding: '8px' }} />
          <input type="text" placeholder="Krótki opis" value={newEqDesc} onChange={e => setNewEqDesc(e.target.value)} required style={{ flex: 2, padding: '8px' }} />
          <button type="submit" className="btn-primary">Dodaj do bazy</button>
        </form>
      </div>

      {/* Moduł 3: Katalog zasobów sprzętowych */}
      <div className="grid">
        {equipments.map(eq => {
          const historyCount = reservations.filter(res => res.equipmentId === eq.id && res.status !== 'OCZEKUJACA').length;

          return (
            <div key={eq.id} className="card">
              <h3>{eq.name}</h3>
              <p className="text-small text-muted">{eq.description}</p>
              
              <div style={{ margin: '15px 0' }}>
                <label style={{ fontSize: '0.9em', marginRight: '10px' }}>Zmień status:</label>
                <select 
                  value={eq.status} 
                  onChange={(e) => onEquipmentStatusChange(eq.id, e.target.value)}
                  style={{ padding: '4px' }}
                >
                  <option value="SPRAWNY">Sprawny</option>
                  <option value="W_NAPRAWIE">W naprawie</option>
                  <option value="ZGUBIONY">Zgubiony / Skradziony</option>
                </select>
              </div>

              {/* Wyzwalacz okna modalnego z historią wypożyczeń */}
              <button 
                onClick={() => setModalEqId(eq.id)}
                style={{
                  width: '100%', padding: '8px', background: '#e2e8f0', border: 'none',
                  borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold', color: '#334155'
                }}
              >
                Pokaż historię ({historyCount})
              </button>
            </div>
          );
        })}
      </div>

      {/* Komponent okna modalnego (Modal) - Historia i zarządzanie rezerwacjami */}
      {modalEqId && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            background: 'white', width: '90%', maxWidth: '600px', maxHeight: '85vh',
            borderRadius: '12px', padding: '25px', overflowY: 'auto', position: 'relative',
            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)'
          }}>
            {/* Zamknięcie okna modalnego i reset stanu akcji */}
            <button 
              onClick={() => { setModalEqId(null); setActionResId(null); }}
              style={{
                position: 'absolute', top: '15px', right: '15px', background: 'transparent',
                border: 'none', fontSize: '24px', cursor: 'pointer', color: '#64748b'
              }}
            >
              ✕
            </button>

            <h2 style={{ marginTop: 0, marginBottom: '5px' }}>Historia wypożyczeń</h2>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>{activeModalEq?.name}</p>

            {modalHistory.length === 0 ? (
              <p className="empty-state">Brak danych historycznych dla tego sprzętu.</p>
            ) : (
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {modalHistory.map(h => {
                  const isOverdue = h.status === 'ZATWIERDZONA' && h.endDate < today;
                  const isActionOpen = actionResId === h.id;

                  return (
                    <li key={h.id} style={{ 
                      marginBottom: '15px', padding: '15px', 
                      background: isOverdue ? '#fef2f2' : '#f8fafc', 
                      border: `1px solid ${isOverdue ? '#fca5a5' : '#e2e8f0'}`, 
                      borderRadius: '8px' 
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <strong>{h.studentName}</strong> 
                          <span style={{ marginLeft: '10px', color: '#475569', fontSize: '0.9em' }}>📞 {h.studentPhone}</span>
                          <div style={{ fontSize: '0.9em', marginTop: '4px' }}>Termin: {h.startDate} do {h.endDate}</div>
                          <div style={{ marginTop: '6px' }}><StatusBadge status={h.status} /></div>
                        </div>

                        {/* Przełącznik widoczności panelu akcji operacyjnych */}
                        {h.status === 'ZATWIERDZONA' && (
                          <button 
                            onClick={() => setActionResId(isActionOpen ? null : h.id)}
                            style={{
                              padding: '6px 12px', background: isActionOpen ? '#334155' : '#e2e8f0',
                              color: isActionOpen ? 'white' : '#334155', border: 'none', borderRadius: '4px',
                              cursor: 'pointer', fontWeight: 'bold', fontSize: '12px', transition: '0.2s'
                            }}
                          >
                            ⚙️ Akcje {isActionOpen ? '▲' : '▼'}
                          </button>
                        )}
                      </div>

                      {/* Kontener akcji operacyjnych (zwrot / przedłużenie) */}
                      {isActionOpen && (
                        <div style={{ 
                          marginTop: '15px', paddingTop: '15px', borderTop: '1px dashed #cbd5e1',
                          display: 'flex', flexWrap: 'wrap', gap: '15px'
                        }}>
                          
                          {/* Obsługa procedury zwrotu sprzętu */}
                          <div style={{ flex: 1, minWidth: '200px' }}>
                            <p style={{ margin: '0 0 5px 0', fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}>Zakończ wypożyczenie</p>
                            <button 
                              onClick={() => {
                                if (h.startDate > today) return alert("Nie można zwrócić sprzętu przed datą startu!");
                                onStatusChange(h.id, 'ZAKONCZONA');
                                setActionResId(null); // Zmiana statusu i reset stanu panelu akcji
                              }} 
                              disabled={h.startDate > today}
                              style={{ 
                                width: '100%', fontSize: '12px', padding: '8px', 
                                background: h.startDate > today ? '#94a3b8' : '#3b82f6', 
                                color: 'white', border: 'none', borderRadius: '4px', 
                                cursor: h.startDate > today ? 'not-allowed' : 'pointer'
                              }}
                            >
                              {h.startDate > today ? 'Oczekuje na wydanie' : '✔ Oznacz jako zwrócony'}
                            </button>
                          </div>

                          {/* Obsługa procedury przedłużenia czasu wypożyczenia */}
                          <div style={{ flex: 1, minWidth: '200px', paddingLeft: '15px', borderLeft: '1px solid #e2e8f0' }}>
                            <p style={{ margin: '0 0 5px 0', fontSize: '12px', fontWeight: 'bold', color: '#64748b' }}>Przedłuż termin</p>
                            <div style={{ display: 'flex', gap: '5px' }}>
                              <input 
                                type="date" min={h.endDate} id={`extend-date-${h.id}`}
                                style={{ flex: 1, padding: '6px', borderRadius: '4px', border: '1px solid #cbd5e1', fontSize: '12px' }}
                              />
                              <button 
                                onClick={() => {
                                  const input = document.getElementById(`extend-date-${h.id}`);
                                  const newDate = input.value;
                                  if (!newDate) return alert("Wybierz datę!");
                                  onUpdateEndDate(h.id, newDate);
                                  input.value = "";
                                  setActionResId(null); // Aktualizacja danych i reset stanu panelu akcji
                                }}
                                style={{ 
                                  fontSize: '12px', padding: '8px', background: '#f59e0b', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer'
                                }}
                              >
                                Zapisz
                              </button>
                            </div>
                          </div>

                        </div>
                      )}
                      
                      {/* Renderowanie opcjonalnej notatki / powodu zmiany statusu */}
                      {h.reason && (
                        <div className="reason" style={{ marginTop: '10px', fontSize: '0.9em', color: '#64748b', fontStyle: 'italic' }}>
                          Notatka: {h.reason}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}