import React from 'react';
import { MdDescription, MdVaccines, MdWarning, MdScale } from 'react-icons/md';

const formatDate = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleDateString('en-PK', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
};

const formatDateTime = (date) => {
  if (!date) return 'N/A';
  return new Date(date).toLocaleString('en-PK');
};

const HealthRecordDisplay = ({ record, lastSubmitted, petId }) => {
  if (!record) return null;

  return (
    <div className="space-y-2 pr-1">
      {/* Success Message */}
      {lastSubmitted?.petId === petId && lastSubmitted?.timestamp > Date.now() - 3000 && (
        <div className="bg-green-50 border-2 border-green-200 rounded-[1rem] p-2 flex items-center gap-1.5 animate-pulse">
          <span className="text-green-600 text-xs">✓</span>
          <span className="text-[10px] font-medium text-green-800">Updated!</span>
        </div>
      )}

      {/* Medical Notes */}
      {record.medicalNotes?.length > 0 && (
        <div className="border-2 border-gray-200 rounded-[1rem] p-2 bg-gray-50">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <MdDescription className="text-blue-600 text-xs" />
              <h4 className="text-[10px] font-bold text-gray-900">Notes ({record.medicalNotes.length})</h4>
            </div>
          </div>
          <div className="space-y-1.5">
            {record.medicalNotes.slice().reverse().map((note, idx) => (
              <div key={idx} className="p-2 bg-white rounded-[0.75rem] border border-gray-200 flex items-start justify-between gap-2">
                <div className="flex-1">
                  <p className="text-[10px] text-gray-700 line-clamp-2">{note.note}</p>
                  <p className="text-[9px] text-gray-500 mt-0.5">{formatDateTime(note.addedAt)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Vaccinations */}
      {record.vaccinations?.length > 0 && (
        <div className="border-2 border-gray-200 rounded-[1rem] p-2 bg-green-50">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <MdVaccines className="text-green-600 text-xs" />
              <h4 className="text-[10px] font-bold text-gray-900">Vaccines ({record.vaccinations.length})</h4>
            </div>
          </div>
          <div className="space-y-1.5">
            {record.vaccinations.slice().reverse().map((vacc, idx) => (
              <div key={idx} className="p-2 bg-white rounded-[0.75rem] border border-green-200 flex items-start justify-between gap-2">
                <div className="flex-1">
                  <h5 className="font-semibold text-gray-900 text-[10px]">{vacc.name}</h5>
                  <p className="text-[9px] text-gray-600">Date: {formatDate(vacc.date)}</p>
                  {vacc.nextDueDate && (
                    <p className="text-[9px] text-green-700">Next: {formatDate(vacc.nextDueDate)}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Allergies */}
      {record.allergies?.length > 0 && (
        <div className="border-2 border-gray-200 rounded-[1rem] p-2 bg-red-50">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <MdWarning className="text-red-600 text-xs" />
              <h4 className="text-[10px] font-bold text-gray-900">Allergies ({record.allergies.length})</h4>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {record.allergies.map((allergy, idx) => (
              <span key={idx} className="px-2 py-1 rounded-[0.75rem] text-[9px] font-medium bg-red-100 text-red-800 flex items-center gap-1">
                {allergy.allergen} ({allergy.severity})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Weight Records */}
      {record.weightRecords?.length > 0 && (
        <div className="border-2 border-gray-200 rounded-[1rem] p-2 bg-blue-50">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <MdScale className="text-blue-600 text-xs" />
              <h4 className="text-[10px] font-bold text-gray-900">Weight ({record.weightRecords.length})</h4>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {record.weightRecords.map((weightRecord, idx) => (
              <span key={idx} className="px-2 py-1 bg-blue-100 text-blue-800 rounded-[0.75rem] text-[9px] font-medium flex items-center gap-1">
                {weightRecord.weight} kg ({formatDate(weightRecord.date)})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Chronic Conditions */}
      {record.chronicConditions?.length > 0 && (
        <div className="border-2 border-gray-200 rounded-[1rem] p-2 bg-orange-50">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1">
              <h4 className="text-[10px] font-bold text-gray-900">Chronic Conditions ({record.chronicConditions.length})</h4>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {record.chronicConditions.map((condition, idx) => (
              <span key={idx} className="px-2 py-1 bg-orange-100 text-orange-800 rounded-[0.75rem] text-[9px] font-medium flex items-center gap-1">
                {condition}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export { formatDate, formatDateTime };
export default HealthRecordDisplay;

