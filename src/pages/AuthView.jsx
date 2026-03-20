import React, { useState } from 'react';

export default function AuthView({ onLogin, onRegister }) {
  const [isLoginMode, setIsLoginMode] = useState(true);
  
  // Stany formularza
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoginMode) {
      onLogin(email, password);
    } else {
      if (!name || !phone || !email || !password) {
        return alert("Wypełnij wszystkie pola!");
      }
      onRegister({ name, phone, email, password });
    }
  };

  return (
    <div style={{ maxWidth: '400px', margin: '50px auto', padding: '20px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>
        {isLoginMode ? 'Logowanie do GearTracker' : 'Rejestracja w Kole'}
      </h2>
      
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
        {!isLoginMode && (
          <>
            <input type="text" placeholder="Imię i Nazwisko" value={name} onChange={e => setName(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
            <input type="text" placeholder="Numer telefonu" value={phone} onChange={e => setPhone(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
          </>
        )}
        <input type="email" placeholder="Adres e-mail" value={email} onChange={e => setEmail(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
        <input type="password" placeholder="Hasło" value={password} onChange={e => setPassword(e.target.value)} style={{ padding: '10px', borderRadius: '4px', border: '1px solid #ccc' }} />
        
        <button type="submit" className="btn-primary" style={{ padding: '12px', fontSize: '16px', marginTop: '10px' }}>
          {isLoginMode ? 'Zaloguj się' : 'Zarejestruj się'}
        </button>
      </form>

      <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#666' }}>
        {isLoginMode ? "Nie masz konta? " : "Masz już konto? "}
        <button 
          onClick={() => setIsLoginMode(!isLoginMode)} 
          style={{ background: 'none', border: 'none', color: '#2563eb', cursor: 'pointer', textDecoration: 'underline', padding: 0 }}
        >
          {isLoginMode ? 'Zarejestruj się' : 'Zaloguj się'}
        </button>
      </p>
    </div>
  );
}