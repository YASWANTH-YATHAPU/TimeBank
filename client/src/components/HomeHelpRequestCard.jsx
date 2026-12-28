import React from 'react';

export default function HomeHelpRequestCard({ request }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 flex flex-col items-center hover:shadow-xl transition-shadow duration-300">
      <h4 className="font-semibold text-base mb-2 text-blue-700">{request.title}</h4>
      <span className="text-xs text-gray-500">Min. Time: {request.min_time} min</span>
    </div>
  );
} 