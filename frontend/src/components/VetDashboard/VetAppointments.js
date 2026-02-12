import React from 'react';
import RealtimeAppointments from '../RealtimeAppointments';

const VetAppointments = ({ vet }) => {
  if (!vet) return null;

  return (
    <div className="bg-white rounded-xl border border-yellow-200 p-5">
      <h2 className="text-xl font-bold text-yellow-900 mb-4">Appointment Requests</h2>
      <RealtimeAppointments userId={vet.user._id} isVet={true} />
    </div>
  );
};

export default VetAppointments;
