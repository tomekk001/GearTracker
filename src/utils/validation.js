// Algorytm walidacyjny ewaluujący dostępność zasobów w zadanym przedziale czasowym (zapobieganie overbookingowi)
export const checkDateConflict = (newStart, newEnd, equipmentId, allReservations) => {
  return allReservations.some(res => {
    //izolacja procesu tylko dla sprawdzanego sprzętu
    if (res.equipmentId !== equipmentId) return false;
    
    // Wnioski oczekujące na autoryzację, odrzucone lub anulowane nie stanowią konfliktu twardego.
    if (res.status !== 'ZATWIERDZONA') {
      return false;
    }

    // Ewaluacja nakładania się przedziałów czasowych (weryfikacja części wspólnej zbiorów dat)
    const isOverlapping = newStart <= res.endDate && newEnd >= res.startDate;
    return isOverlapping;
  });
};