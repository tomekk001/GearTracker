import React from 'react';
import EquipmentCard from '../components/EquipmentCard';
import StatusBadge from '../components/StatusBadge';

export default function StudentView({ equipments, onReserve, reservations, currentUser, onDeleteReservation }) {
  // Filtrujemy rezerwacje, aby student widział tylko swoje własne
  const myReservations = reservations.filter(res => res.studentName === currentUser.name);
  return (
    <div className="view-container">
      <h2>Katalog Sprzętu</h2>
      <div className="grid">
        {equipments.map(eq => (
          <EquipmentCard 
            key={eq.id} 
            equipment={eq} 
            onReserve={onReserve} 
            reservations={reservations}
          />
        ))}
      </div>

      <h2 style={{ marginTop: '40px' }}>Moje prośby i rezerwacje</h2>
      {myReservations.length === 0 ? (
        <p className="empty-state">Nie składałeś jeszcze żadnych próśb o sprzęt.</p>
      ) : (
        <table className="data-table" style={{ marginTop: '15px' }}>
          <thead>
            <tr>
              <th>Sprzęt</th>
              <th>Termin rezerwacji</th>
              <th>Status decyzji</th>
              <th>Akcje</th>
            </tr>
          </thead>
          <tbody>
            {myReservations.map(res => {
              // Szukamy nazwy sprzętu na podstawie ID
              const eqName = equipments.find(e => e.id === res.equipmentId)?.name || 'Nieznany sprzęt';
              
              return (
                <tr key={res.id}>
                  <td><strong>{eqName}</strong></td>
                  <td>{res.startDate} &rarr; {res.endDate}</td>
                  <td>
                    <StatusBadge status={res.status} />
                    {/* Jeśli Admin odrzucił i podał powód, wyświetlamy go */}
                    {res.reason && <div className="reason text-small" style={{ marginTop: '5px' }}>Powód: {res.reason}</div>}
                  </td>
                  <td>
                    <button 
                      className="btn-danger" 
                      onClick={() => onDeleteReservation(res.id)}
                    >
                      Anuluj / Usuń
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}