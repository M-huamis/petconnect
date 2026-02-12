import React from 'react';
import { Link } from 'react-router-dom';
import { navLinks, vetNavLinks, adminNavLinks, getDashboardLinkInfo, getDashboardPath } from '../../utils/navbar/navbarConstants';

const NavLinks = ({ userRole, isActive }) => {
  const dashboardLinkInfo = getDashboardLinkInfo(userRole);

  if (userRole === 'vet') {
    return (
      <>
        {vetNavLinks.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={`px-4 py-2 rounded-full border transition duration-200 ease-in-out hover:scale-[1.05] active:scale-95 font-semibold ${
              isActive(l.to)
                ? 'border-yellow-600 bg-white text-yellow-950'
                : 'border-yellow-400 text-yellow-950 hover:border-yellow-500 bg-white hover:bg-gray-50'
            }`}
            style={{ fontFamily: "'Baloo 2', cursive" }}
          >
            {l.label}
          </Link>
        ))}
      </>
    );
  }

  if (userRole === 'admin') {
    return (
      <>
        {adminNavLinks.map((l) => (
          <Link
            key={l.to}
            to={l.to}
            className={`px-4 py-2 rounded-full border transition duration-200 ease-in-out hover:scale-[1.05] active:scale-95 font-semibold ${
              isActive(l.to)
                ? 'border-yellow-600 bg-white text-yellow-950'
                : 'border-yellow-400 text-yellow-950 hover:border-yellow-500 bg-white hover:bg-gray-50'
            }`}
            style={{ fontFamily: "'Baloo 2', cursive" }}
          >
            {l.label}
          </Link>
        ))}
      </>
    );
  }

  return (
    <>
      {navLinks.map((l) => {
        if (l.isDashboard) {
          return (
            <Link
              key="dashboard-inquiries"
              to={dashboardLinkInfo.path}
              className={`px-4 py-2 rounded-full border transition duration-200 ease-in-out hover:scale-[1.05] active:scale-95 font-semibold ${
                isActive(dashboardLinkInfo.path)
                  ? 'border-yellow-600 bg-white text-yellow-950'
                  : 'border-yellow-400 text-yellow-950 hover:border-yellow-500 bg-white hover:bg-gray-50'
              }`}
              style={{ fontFamily: "'Baloo 2', cursive" }}
            >
              {dashboardLinkInfo.label}
            </Link>
          );
        }
        return (
          <Link
            key={l.to}
            to={l.to}
            className={`px-4 py-2 rounded-full border transition duration-200 ease-in-out hover:scale-[1.05] active:scale-95 font-semibold ${
              isActive(l.to)
                ? 'border-yellow-600 bg-white text-yellow-950'
                : 'border-yellow-400 text-yellow-950 hover:border-yellow-500 bg-white hover:bg-gray-50'
            }`}
            style={{ fontFamily: "'Baloo 2', cursive" }}
          >
            {l.label}
          </Link>
        );
      })}
    </>
  );
};

export default NavLinks;


