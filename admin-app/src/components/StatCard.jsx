import React from 'react';

const StatCard = ({ icon, label, value, colorClass = 'blue', ring = false }) => {
  const getColors = () => {
    switch(colorClass) {
      case 'emerald': return 'bg-emerald-50 text-emerald-500';
      case 'violet': return 'bg-violet-50 text-violet-500';
      case 'amber': return 'bg-amber-50 text-amber-500';
      case 'red': return 'bg-red-50 text-red-500';
      case 'indigo': return 'bg-indigo-50 text-indigo-500';
      case 'blue': default: return 'bg-blue-50 text-blue-500';
    }
  };

  return (
    <div className={`bg-white rounded-xl border border-gray-100 p-4 relative overflow-hidden ${ring ? 'ring-1 ring-amber-200' : ''}`}>
      <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{label}</p>
      
      <div className={`w-9 h-9 rounded-lg absolute top-4 right-4 flex items-center justify-center text-sm ${getColors()}`}>
        {icon}
      </div>
      
      <p className="text-2xl font-bold text-gray-900 font-outfit mt-2">
        {value}
      </p>
    </div>
  );
};

export default StatCard;
