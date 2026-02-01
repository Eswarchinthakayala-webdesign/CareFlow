import React, { createContext, useContext, useState, useEffect } from 'react';
import initialData from '../data/test.json';

const DataContext = createContext();

export const DataProvider = ({ children }) => {
  // Initialize state with data from test.json
  // We'll treat 'cases' as the primary source of truth since appointments are nested in cases
  const [data, setData] = useState(initialData);

  // Initialize patients from separate list + existing cases (for backward compatibility)
  const [patients, setPatients] = useState(() => {
    const existingPatients = initialData.patients || [];
    const patientMap = new Map(existingPatients.map(p => [p.name, p]));
    
    // Ensure all cases have a corresponding patient record
    initialData.cases.forEach(c => {
        if (!patientMap.has(c.patient_name)) {
            patientMap.set(c.patient_name, {
                id: c.patient_name.toLowerCase().replace(/\s+/g, '-'),
                name: c.patient_name,
                email: `${c.patient_name.split(' ')[0].toLowerCase()}@example.com`,
                phone: '+91 98765 43210',
                gender: 'Male', // Default
                age: 30, // Default
                created_at: c.created_at
            });
        }
    });
    return Array.from(patientMap.values());
  });

  const addPatient = (patientData) => {
      setPatients(prev => [...prev, {
          ...patientData,
          id: patientData.name.toLowerCase().replace(/\s+/g, '-'),
          created_at: new Date().toISOString()
      }]);
  };

  const createCaseWithAppointment = (patient, appointmentData) => {
      const newCaseId = `case-${Date.now()}`;
      const stages = data.case_types[appointmentData.case_type] || [appointmentData.stage];
      const standardCost = data.prices?.[appointmentData.case_type] || 0;
      
      // Create single initial appointment
      const initialAppointment = {
          id: `apt-${Date.now()}`,
          stage: appointmentData.stage || stages[0],
          appointment_date: appointmentData.appointment_date,
          start_time: appointmentData.start_time,
          end_time: appointmentData.end_time || '10:30',
          status: 'Scheduled',
          cost: parseInt(appointmentData.amount || 0),
          payment_status: 'Unpaid',
          notes: appointmentData.remarks || ''
      };

      const newCase = {
          id: newCaseId,
          case_code: `${appointmentData.case_type}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
          patient_name: patient.name,
          case_type: appointmentData.case_type,
          current_stage: initialAppointment.stage,
          doctor_id: 'c1a9d8b2-7b1f-4a3a-9c45-9f8c1e123456',
          created_at: new Date().toISOString(),
          status: 'In Progress',
          financials: { 
              total_estimate: standardCost > 0 ? standardCost : parseInt(appointmentData.amount || 0), 
              currency: 'INR', 
              payment_plan: 'Stage-wise', 
              invoices: [] 
          },
          appointments: [initialAppointment]
      };

      setData(prev => ({
          ...prev,
          cases: [...prev.cases, newCase]
      }));
      
      return newCase;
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
             const oldAppointment = c.appointments[aptIndex];
             const updatedAppointments = [...c.appointments];
             
             updatedAppointments[aptIndex] = {
                 ...oldAppointment,
                 ...updatedFields
             };
             
             let updatedFinancials = { ...c.financials };

             // 1. Update Total Estimate if cost changed
             if (updatedFields.cost !== undefined) {
                 const oldCost = parseFloat(oldAppointment.cost || 0);
                 const newCost = parseFloat(updatedFields.cost || 0);
                 const diff = newCost - oldCost;
                 updatedFinancials.total_estimate = (updatedFinancials.total_estimate || 0) + diff;
             }
             
             // 2. Sync with Financials if payment is marked as Paid
             if (updatedFields.payment_status === 'Paid') {
                 // Ensure cost is defined (use new or old)
                 const costToPay = updatedFields.cost !== undefined ? parseFloat(updatedFields.cost) : parseFloat(oldAppointment.cost || 0);
                 
                 if (costToPay > 0) {
                     const alreadyPaid = c.financials.invoices.some(inv => inv.id === `inv-${appointmentId}`);
                     if (!alreadyPaid) {
                         updatedFinancials.invoices = [
                             ...c.financials.invoices,
                             {
                                 id: `inv-${appointmentId}`,
                                 amount: costToPay,
                                 status: 'paid',
                                 date: new Date().toISOString()
                             }
                         ];
                     } else {
                         // Update existing invoice if cost changed
                         updatedFinancials.invoices = updatedFinancials.invoices.map(inv => 
                            inv.id === `inv-${appointmentId}` ? { ...inv, amount: costToPay } : inv
                         );
                     }
                 }
             }

             return { ...c, appointments: updatedAppointments, financials: updatedFinancials };
        }
        return c;
      });
      return { ...prevData, cases: updatedCases };
    });
  };

  const addAppointment = (caseId, newAppointment) => {
      setData(prevData => {
          const updatedCases = prevData.cases.map(c => {
              if (c.id === caseId || c.case_code === caseId) { 
                  const cost = parseInt(newAppointment.amount || 0);
                  const addedAppointment = {
                      id: `apt-${Date.now()}`,
                      stage: newAppointment.stage,
                      appointment_date: newAppointment.appointment_date,
                      start_time: newAppointment.start_time,
                      end_time: newAppointment.end_time || '10:00',
                      status: newAppointment.status || 'Scheduled',
                      cost: cost,
                      payment_status: 'Unpaid',
                      notes: newAppointment.remarks || ''
                  };

                  return {
                      ...c,
                      current_stage: newAppointment.stage, // Update Case Stage
                      financials: {
                          ...c.financials,
                          total_estimate: (c.financials?.total_estimate || 0) + cost
                      },
                      appointments: [...c.appointments, addedAppointment]
                  };
              }
              return c;
          });
          return { ...prevData, cases: updatedCases };
      });
  };

  return (
    <DataContext.Provider value={{ data, patients, addPatient, createCaseWithAppointment, updateAppointmentStatus, updateAppointmentDetails, addAppointment }}>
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
