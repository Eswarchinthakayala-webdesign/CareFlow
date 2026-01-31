import React, { createContext, useContext, useState, useEffect } from 'react';
import initialData from '../data/test.json';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  // Initialize state with data from test.json
  // We'll treat 'cases' as the primary source of truth since appointments are nested in cases
  const [data, setData] = useState(initialData);

  // Derived patients state (in a real app, this might be a separate API resource)
  const [patients, setPatients] = useState(() => {
      const patientMap = new Map();
      initialData.cases.forEach(c => {
          if (!patientMap.has(c.patient_name)) {
              patientMap.set(c.patient_name, {
                  id: c.patient_name.toLowerCase().replace(/\s+/g, '-'),
                  name: c.patient_name,
                  email: `${c.patient_name.split(' ')[0].toLowerCase()}@example.com`,
                  phone: '+91 98765 43210',
                  last_visit: null,
                  created_at: c.created_at
              });
          }
           // Update last visit based on appointments
           const patient = patientMap.get(c.patient_name);
           const latestApt = c.appointments
            .filter(a => a.status === 'Completed')
            .sort((a,b) => new Date(b.appointment_date) - new Date(a.appointment_date))[0];
            
           if (latestApt) {
                if (!patient.last_visit || new Date(latestApt.appointment_date) > new Date(patient.last_visit)) {
                    patient.last_visit = latestApt.appointment_date;
                }
           }
      });
      return Array.from(patientMap.values());
  });

  const addPatient = (patientData) => {
      // 1. Add to Patients List
      const newPatientId = patientData.name.toLowerCase().replace(/\s+/g, '-');
      const newPatient = {
          id: newPatientId,
          name: patientData.name,
          email: patientData.email,
          phone: patientData.phone,
          created_at: new Date().toISOString(),
          last_visit: patientData.appointment_date // Set initial visit
      };
      setPatients(prev => [...prev, newPatient]);

      // 2. Create Initial Case and Appointment
      if (patientData.case_type) {
          const newCase = {
              id: `case-${Date.now()}`,
              case_code: `${patientData.case_type}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
              patient_name: patientData.name,
              case_type: patientData.case_type,
              current_stage: patientData.current_stage || 'Diagnosis',
              doctor_id: 'c1a9d8b2-7b1f-4a3a-9c45-9f8c1e123456', // Mock doctor ID
              created_at: new Date().toISOString(),
              status: 'In Progress',
              financials: {
                  total_estimate: 0, // Placeholder
                  currency: 'INR',
                  payment_plan: 'Stage-wise',
                  invoices: []
              },
              appointments: [
                  {
                      id: `apt-${Date.now()}`,
                      stage: patientData.current_stage || 'Diagnosis',
                      appointment_date: patientData.appointment_date,
                      start_time: patientData.start_time,
                      end_time: patientData.end_time || '10:00 AM', // Default or calc
                      status: patientData.status || 'Scheduled',
                      notes: 'Initial appointment'
                  }
              ]
          };

          setData(prev => ({
              ...prev,
              cases: [...prev.cases, newCase]
          }));
      }
  };

  // Helper to update a specific appointment status across the nested structure
  const updateAppointmentStatus = (appointmentId, newStatus) => {
    setData(prevData => {
      const updatedCases = prevData.cases.map(c => {
        // Check if this case contains the appointment
        const aptIndex = c.appointments.findIndex(a => a.id === appointmentId);
        if (aptIndex !== -1) {
             // Create deep copies to avoid mutation issues
             const updatedAppointments = [...c.appointments];
             updatedAppointments[aptIndex] = {
                 ...updatedAppointments[aptIndex],
                 status: newStatus
             };
             return { ...c, appointments: updatedAppointments };
        }
        return c;
      });
      
      return { ...prevData, cases: updatedCases };
    });
  };

  const updateAppointmentDetails = (appointmentId, updatedFields) => {
    setData(prevData => {
      const updatedCases = prevData.cases.map(c => {
        const aptIndex = c.appointments.findIndex(a => a.id === appointmentId);
        if (aptIndex !== -1) {
             const updatedAppointments = [...c.appointments];
             updatedAppointments[aptIndex] = {
                 ...updatedAppointments[aptIndex],
                 ...updatedFields
             };
             return { ...c, appointments: updatedAppointments };
        }
        return c;
      });
      return { ...prevData, cases: updatedCases };
    });
  };

  const addAppointment = (caseId, newAppointment) => {
      setData(prevData => {
          const updatedCases = prevData.cases.map(c => {
              if (c.id === caseId || c.case_code === caseId) { // Allow matching by ID or Code
                  return {
                      ...c,
                      appointments: [...c.appointments, { ...newAppointment, id: `apt-${Date.now()}` }]
                  };
              }
              return c;
          });
          return { ...prevData, cases: updatedCases };
      });
  };

  return (
    <DataContext.Provider value={{ data, patients, addPatient, updateAppointmentStatus, updateAppointmentDetails, addAppointment }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};
