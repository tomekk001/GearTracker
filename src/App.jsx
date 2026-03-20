import React, { useState, useEffect } from 'react';
import { checkDateConflict } from './utils/validation';
import StudentView from './pages/StudentView';
import AdminView from './pages/AdminView';
import AuthView from './pages/AuthView';
import './index.css';

const API_URL = 'http://localhost:3001/api';

export default function App() {
  const [users, setUsers] = useState([]);
  const [equipments, setEquipments] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Pobieranie danych z bazy SQLite przy starcie aplikacji
  useEffect(() => {
    fetch(`${API_URL}/data`)
      .then(res => res.json())
      .then(data => {
        setUsers(data.users);
        setEquipments(data.equipments);
        setReservations(data.reservations);
        setIsLoading(false);
      })
      .catch(err => {
        console.error("Błąd połączenia z bazą:", err);
        alert("Nie można połączyć się z serwerem bazy danych!");
      });
  }, []);

  const handleLogin = (email, password) => {
    const user = users.find(u => u.email === email && u.password === password);
    if (user) setCurrentUser(user);
    else alert("Błędny e-mail lub hasło!");
  };

  const handleRegister = async (newUser) => {
    if (users.find(u => u.email === newUser.email)) return alert("Email zajęty!");
    
    const userToSave = { ...newUser, id: Date.now(), role: 'STUDENT' };
    
    // Zapis do SQLite
    await fetch(`${API_URL}/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userToSave)
    });

    setUsers([...users, userToSave]);
    setCurrentUser(userToSave);
  };

  const handleAddEquipment = async (name, description) => {
    const newEq = { id: Date.now(), name, description, status: 'SPRAWNY' };
    await fetch(`${API_URL}/equipment`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newEq)
    });
    setEquipments([...equipments, newEq]);
  };

  const handleEquipmentStatusChange = async (equipmentId, newStatus) => {
    await fetch(`${API_URL}/equipment/${equipmentId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus })
    });
    setEquipments(equipments.map(eq => eq.id === equipmentId ? { ...eq, status: newStatus } : eq));
  };

  const handleReserve = async (equipmentId, startDate, endDate) => {

    
    // 1. Rygorystyczna walidacja dat
    if (!startDate || !endDate || startDate.trim() === '' || endDate.trim() === '') {
      return alert("BŁĄD: Musisz wybrać zarówno datę początkową, jak i końcową!");
    }
    if (startDate > endDate) return alert("Data końcowa musi być po dacie początkowej!");
    const newRes = {
      id: Date.now(), equipmentId, studentName: currentUser.name, 
      studentPhone: currentUser.phone, startDate, endDate, status: 'OCZEKUJACA', reason: ''
    };

    await fetch(`${API_URL}/reservations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRes)
    });
    setReservations([...reservations, newRes]);
    alert("Wniosek przesłany do akceptacji.");
  };

 const handleStatusChange = async (resId, newStatus, reason = '') => {
    // DODATKOWE ZABEZPIECZENIE: Jeśli Admin próbuje ZATWIERDZIĆ wniosek...
    if (newStatus === 'ZATWIERDZONA') {
      const resToApprove = reservations.find(r => r.id === resId);
      const otherReservations = reservations.filter(r => r.id !== resId);
      
      // ...sprawdzamy, czy w międzyczasie nie zatwierdził już komuś innemu tego terminu!
      if (checkDateConflict(resToApprove.startDate, resToApprove.endDate, resToApprove.equipmentId, otherReservations)) {
        return alert("BŁĄD: Nie możesz zatwierdzić tego wniosku! Ten sprzęt został już przyznany komuś innemu w tym samym terminie. Odrzuć ten wniosek.");
      }
    }

    await fetch(`${API_URL}/reservations/${resId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus, reason })
    });
    setReservations(reservations.map(res => res.id === resId ? { ...res, status: newStatus, reason } : res));
  };

  const handleUpdateEndDate = async (resId, newEndDate) => {
    const resToUpdate = reservations.find(r => r.id === resId);
    
    // Ważne: Do walidacji musimy wyrzucić naszą OBECNĄ rezerwację, 
    // żeby algorytm nie uznał, że kolidujemy sami ze sobą!
    const otherReservations = reservations.filter(r => r.id !== resId);
    
    if (checkDateConflict(resToUpdate.startDate, newEndDate, resToUpdate.equipmentId, otherReservations)) {
      return alert("BŁĄD OVERBOOKINGU: Ktoś inny zarezerwował ten sprzęt w tym przedłużonym terminie!");
    }

    // Aktualizacja w bazie SQLite
    await fetch(`${API_URL}/reservations/${resId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        status: resToUpdate.status, 
        reason: resToUpdate.reason, 
        endDate: newEndDate 
      })
    });

    // Aktualizacja widoku w React
    setReservations(reservations.map(res => 
      res.id === resId ? { ...res, endDate: newEndDate } : res
    ));
    alert("Sukces! Przedłużono termin wypożyczenia.");
  };

  const handleDeleteReservation = async (resId) => {
    if (window.confirm("Czy na pewno chcesz anulować tę rezerwację?")) {
      // ZAMIAST DELETE -> Używamy PUT (Soft Delete), aby zmienić status na ANULOWANA
      await fetch(`${API_URL}/reservations/${resId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ANULOWANA', reason: 'Student zrezygnował z wypożyczenia.' })
      });
      
      // Aktualizujemy stan w React
      setReservations(reservations.map(res => 
        res.id === resId ? { ...res, status: 'ANULOWANA', reason: 'Student zrezygnował z wypożyczenia.' } : res
      ));
    }
  };

  if (isLoading) return <div style={{textAlign: 'center', padding: '50px'}}>Ładowanie bazy danych...</div>;

  if (!currentUser) return <AuthView onLogin={handleLogin} onRegister={handleRegister} />;

  return (
    <div className="app-wrapper">
      <header className="app-header">
        <div className="logo"><h1>GearTracker</h1><span className="badge">MVP</span></div>
        <div style={{ display: 'flex', gap: '15px' }}>
          <span>Witaj, <strong>{currentUser.name}</strong> {currentUser.role}</span>
          <button onClick={() => setCurrentUser(null)}>Wyloguj się</button>
        </div>
      </header>
      <main className="app-content">
        {currentUser.role === 'STUDENT' 
          ? <StudentView equipments={equipments} 
          reservations={reservations} 
          currentUser={currentUser} 
          onReserve={handleReserve} 
          onDeleteReservation={handleDeleteReservation} />

          : <AdminView equipments={equipments} 
          reservations={reservations} 
          onStatusChange={handleStatusChange} 
          onAddEquipment={handleAddEquipment} 
          onEquipmentStatusChange={handleEquipmentStatusChange} 
          onUpdateEndDate={handleUpdateEndDate}/>
        }
      </main>
    </div>
  );
}