import React from 'react';
import AppointmentHeader from '../components/vetAppointments/AppointmentHeader';
import AppointmentFilterButtons from '../components/vetAppointments/AppointmentFilterButtons';
import AppointmentCard from '../components/vetAppointments/AppointmentCard';
import LoadingState from '../components/vetAppointments/LoadingState';
import EmptyState from '../components/vetAppointments/EmptyState';
import { useVetAppointments } from '../hooks/vet/useVetAppointments';

export default function VetAppointmentsManagement() {
  const {
    loading,
    activeFilter,
    setActiveFilter,
    updating,
    lastUpdated,
    deleting,
    filteredAppointments,
    activeCounts,
    handleStatusChange,
    handleDeleteAppointment,
    handleDeleteAll,
    fetchAppointments
  } = useVetAppointments();

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: 'linear-gradient(to bottom right, #FAF9F6, #FAF9F6)' }}>
      <div className="max-w-5xl mx-auto">
        <AppointmentHeader
          lastUpdated={lastUpdated}
          onRefresh={fetchAppointments}
          onDeleteAll={handleDeleteAll}
          hasAppointments={filteredAppointments.length > 0}
          deleting={deleting}
        />

        <AppointmentFilterButtons
          activeFilter={activeFilter}
          setActiveFilter={setActiveFilter}
          activeCounts={activeCounts}
        />

        {loading ? (
          <LoadingState />
        ) : filteredAppointments.length === 0 ? (
          <EmptyState activeFilter={activeFilter} />
        ) : (
          <div className="space-y-4">
            {filteredAppointments.map((appointment) => (
              <AppointmentCard
                  key={appointment._id}
                appointment={appointment}
                onStatusChange={handleStatusChange}
                onDelete={handleDeleteAppointment}
                updating={updating}
                deleting={deleting}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
