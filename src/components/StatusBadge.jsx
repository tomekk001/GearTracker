import React from 'react';

// Komponent odpowiadający za wizualną reprezentację statusów rezerwacji oraz stanów technicznych sprzętu
export default function StatusBadge({ status }) {
  // Formatowanie ciągu znaków do postaci czytelnej dla użytkownika (np. konwersja "W_NAPRAWIE" na "W NAPRAWIE")
  const displayText = status.replace('_', ' ');

  // Mapowanie wartości statusu na dedykowane schematy kolorystyczne (tło i tekst)
  const getBadgeColors = (currentStatus) => {
    switch (currentStatus) {
      // Statusy cyklu życia rezerwacji
      case 'ZATWIERDZONA': return { bg: '#dcfce7', text: '#166534' };
      case 'ODRZUCONA': return { bg: '#fee2e2', text: '#991b1b' };
      case 'OCZEKUJACA': return { bg: '#fef3c7', text: '#92400e' };
      case 'ZAKONCZONA': return { bg: '#f1f5f9', text: '#475569' };
      case 'ANULOWANA': return { bg: '#e2e8f0', text: '#475569' }; 
      
      // Stan techniczny i dostępność zasobów sprzętowych
      case 'SPRAWNY': return { bg: '#dcfce7', text: '#166534' };
      case 'W_NAPRAWIE': return { bg: '#fef3c7', text: '#92400e' };
      case 'ZGUBIONY': return { bg: '#fee2e2', text: '#991b1b' };
      
      // Wartość domyślna (fallback) dla nieobsługiwanych lub uszkodzonych danych
      default: return { bg: '#f3f4f6', text: '#374151' };
    }
  };

  // Ewaluacja i przypisanie schematu kolorystycznego dla przekazanego atrybutu status
  const colors = getBadgeColors(status);

  // Renderowanie komponentu etykiety (badge) z zastosowaniem stylów inline
  return (
    <span 
      style={{ 
        backgroundColor: colors.bg, 
        color: colors.text, 
        padding: '4px 8px', 
        borderRadius: '6px', 
        fontSize: '0.85em', 
        fontWeight: 'bold',
        display: 'inline-block',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
      }}
    >
      {displayText}
    </span>
  );
}