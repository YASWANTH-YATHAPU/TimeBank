import React from 'react';

export default function HowItWorksStep({ icon, title, description }) {
  return (
    <div className="flex flex-col items-center p-4 bg-white rounded-lg shadow hover:shadow-xl transition-shadow duration-300 group cursor-pointer">
      <div className="text-4xl mb-2 group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="font-semibold text-lg mb-1 text-blue-700">{title}</h3>
      <p className="text-gray-500 text-center text-sm">{description}</p>
    </div>
  );
} 