// All names, times and prices here are invented for this demo.
export const SPECIALTIES = [
  { id: "general", name: "General medicine", fee: 25 },
  { id: "cardiology", name: "Cardiology", fee: 60 },
  { id: "pediatrics", name: "Pediatrics", fee: 40 },
  { id: "laboratory", name: "Lab sample collection visit", fee: 18 },
];

export const DOCTORS = [
  { id: "d1", name: "Dr. Ana Demo", specialty: "general", days: [1, 2, 3, 4, 5], hours: ["08:00", "09:00", "14:00"] },
  { id: "d2", name: "Dr. Luis Sample", specialty: "cardiology", days: [1, 3], hours: ["10:00", "11:00"] },
  { id: "d3", name: "Dr. Carla Example", specialty: "pediatrics", days: [2, 4], hours: ["09:00", "15:00"] },
  { id: "d4", name: "Lab desk", specialty: "laboratory", days: [1, 2, 3, 4, 5, 6], hours: ["07:00", "07:30", "08:00"] },
];
