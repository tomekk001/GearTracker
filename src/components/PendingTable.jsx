import React from 'react';

// Komponent odpowiedzialny za renderowanie tabeli oczekujących wniosków rezerwacyjnych
export default function PendingTable({ pendingReservations, equipments, onStatusChange }) {
  
  // Weryfikacja braku danych wejściowych - renderowanie komunikatu zastępczego (empty state)
  if (pendingReservations.length === 0) {
    return <p className="empty-state">Brak nowych wniosków do rozpatrzenia.</p>;
  }

  return (
    <table className="data-table">
      <thead>
        <tr>
          <th>Sprzęt</th>
          <th>Student</th>
          <th>Termin</th>
          <th>Akcje</th>
        </tr>
      </thead>
      <tbody>
        {pendingReservations.map(res => {
          // Mapowanie identyfikatora sprzętu na jego nazwę tekstową na podstawie dostępnego katalogu
          const eqName = equipments.find(e => e.id === res.equipmentId)?.name || 'Nieznany sprzęt';
          
          return (
            <tr key={res.id}>
              <td><strong>{eqName}</strong></td>
              <td>{res.studentName}</td>
              <td>{res.startDate} &rarr; {res.endDate}</td>
              <td>
                
                {/* Inicjacja procesu zatwierdzenia wybranego wniosku */}
                <button 
                  className="btn-success" 
                  onClick={() => onStatusChange(res.id, 'ZATWIERDZONA')}
                >
                  Zatwierdź
                </button>
                
                {/* Przerwanie procesu rezerwacji z wymogiem obligatoryjnego podania przyczyny odrzucenia */}
                <button 
                  className="btn-danger" 
                  onClick={() => {
                    const reason = prompt("Podaj powód odrzucenia (wymagane):");
                    if(reason) onStatusChange(res.id, 'ODRZUCONA', reason);
                  }}
                >
                  Odrzuć
                </button>
                
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}