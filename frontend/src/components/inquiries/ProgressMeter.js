import React from 'react';
import { getProgressStages, getStatusMessage } from '../../utils/inquiries/inquiryHelpers';

const ProgressMeter = ({ status, isCancelled = false }) => {
  if (isCancelled) return null;

  const { stages, currentStageIndex, currentStatus } = getProgressStages(status);
  const progressPercentage = (currentStageIndex / (stages.length - 1)) * 100;
  const isCompleted = currentStatus === 'completed';

  return (
    <div className="mb-2">
      <div className="flex items-center justify-between mb-2">
        <div className="flex-1">
          <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide" style={{ fontFamily: "'Baloo 2', cursive" }}>
            {getStatusMessage(status)}
          </p>
          <p className="text-xs text-gray-500 mt-0.5" style={{ fontFamily: "'Baloo 2', cursive" }}>
            {isCompleted ? 'All done!' : `Stage ${currentStageIndex + 1} of ${stages.length} - ${stages[currentStageIndex]?.label}`}
          </p>
        </div>
        <div className="text-xs font-bold text-gray-700" style={{ fontFamily: "'Baloo 2', cursive" }}>
          {Math.round(progressPercentage)}%
        </div>
      </div>
      {/* Progress Bar */}
      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : stages[currentStageIndex]?.color || 'bg-yellow-500'}`}
          style={{ width: `${progressPercentage}%` }}
        >
          {!isCompleted && (
            <div className="h-full w-4 bg-white/50 animate-pulse rounded-full float-right"></div>
          )}
        </div>
      </div>
      {/* Stage Indicators */}
      <div className="flex items-center justify-between mt-2">
        {stages.map((stage, index) => {
          const isActive = index <= currentStageIndex;
          const isCurrent = index === currentStageIndex;
          return (
            <div key={stage.key} className="flex flex-col items-center flex-1">
              <div className={`w-3 h-3 rounded-full transition-all duration-300 ${
                isActive 
                  ? isCurrent && !isCompleted
                    ? `${stage.color} animate-pulse ring-2 ring-offset-2 ring-yellow-300`
                    : `${stage.color}`
                  : 'bg-gray-300'
              }`}></div>
              <span className={`text-xs mt-1 text-center ${
                isActive ? 'font-semibold text-gray-700' : 'text-gray-400'
              }`} style={{ fontFamily: "'Baloo 2', cursive" }}>
                {stage.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ProgressMeter;

