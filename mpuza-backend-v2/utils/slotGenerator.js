function generateTimeSlots(start, end, interval = 30) {
    const slots = [];
    let [startHour, startMin] = start.split(':').map(Number);
    let [endHour, endMin] = end.split(':').map(Number);
  
    const pad = (n) => (n < 10 ? '0' + n : n);
  
    while (
      startHour < endHour ||
      (startHour === endHour && startMin < endMin)
    ) {
      const slot = `${pad(startHour)}:${pad(startMin)}`;
      slots.push(slot);
  
      startMin += interval;
      if (startMin >= 60) {
        startHour += 1;
        startMin -= 60;
      }
    }
  
    return slots;
  }
  
  module.exports = { generateTimeSlots };
  