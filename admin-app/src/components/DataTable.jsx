import React from 'react';

const DataTable = ({ headers, rows, onRowClick, emptyMessage = 'No data available' }) => {
  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead className="bg-gray-50">
            <tr>
              {headers.map((header, idx) => (
                <th key={idx} className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider px-5 py-3.5 text-left">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row, rowIdx) => (
                <tr 
                  key={rowIdx} 
                  className={`hover:bg-gray-50/50 transition-colors ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onRowClick && onRowClick(rowIdx)}
                >
                  {row.map((cell, cellIdx) => (
                    <td key={cellIdx} className={`px-5 py-3.5 text-sm text-gray-600 border-gray-50 ${rowIdx !== rows.length - 1 ? 'border-b' : 'border-b-0'}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={headers.length} className="py-12 text-center text-sm text-gray-400">
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;
