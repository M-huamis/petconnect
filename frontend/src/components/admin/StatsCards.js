import React from 'react';
import { MdStore, MdPeople, MdOutlineMedicalServices } from 'react-icons/md';

const StatsCards = ({ stats }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Vets</p>
          <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalVets}</p>
        </div>
        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
          <MdOutlineMedicalServices className="text-2xl text-blue-600" />
        </div>
      </div>
    </div>

    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Sellers</p>
          <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalSellers}</p>
        </div>
        <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
          <MdStore className="text-2xl text-green-600" />
        </div>
      </div>
    </div>

    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Buyers</p>
          <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalBuyers}</p>
        </div>
        <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
          <MdPeople className="text-2xl text-purple-600" />
        </div>
      </div>
    </div>

    <div className="bg-white rounded-xl p-6 shadow-md border border-gray-200">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-600 mb-1" style={{ fontFamily: "'Baloo 2', cursive" }}>Total Users</p>
          <p className="text-3xl font-bold text-gray-900" style={{ fontFamily: "'Baloo 2', cursive" }}>{stats.totalUsers}</p>
        </div>
        <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
          <MdPeople className="text-2xl text-yellow-600" />
        </div>
      </div>
    </div>
  </div>
);

export default StatsCards;


