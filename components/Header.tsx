import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from './ui/Button';
import { UserRole } from '../types';
import { useSettings } from '../contexts/SettingsContext';

const Header: React.FC = () => {
  const { user, logout } = useAuth();
  const { settings } = useSettings();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const linkStyle = "text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-sm font-medium transition-colors";
  const activeLinkStyle = "bg-gray-900 text-white";
  const mobileLinkStyle = "block text-gray-300 hover:bg-gray-700 hover:text-white px-3 py-2 rounded-md text-base font-medium transition-colors";

  const dashboardPath = user?.role === UserRole.ADMIN ? "/admin/dashboard" : "/dashboard";
  const homePath = user ? dashboardPath : "/";

  const closeMobileMenu = () => setIsMobileMenuOpen(false);
  
  const siteName = settings.slogan?.split(' - ')[0] || 'SMP';

  return (
    <header className="bg-gray-800 shadow-md sticky top-0 z-40">
      <nav className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to={homePath} className="flex items-center space-x-2 text-xl font-bold text-white">
              {settings.logoUrl ? (
                <img src={settings.logoUrl} alt={`${siteName} Logo`} className="w-8 h-8"/>
              ) : (
                <svg className="w-8 h-8 text-indigo-400" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55c-2.21 0-4 1.79-4 4s1.79 4 4 4s4-1.79 4-4V7h4V3h-6z" />
                </svg>
              )}
              <span>{siteName}</span>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-4">
                {user && (
                  <>
                    <NavLink to={dashboardPath} className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Dashboard</NavLink>
                    <NavLink to="/profile" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Profile</NavLink>
                    
                    {user.role !== UserRole.ADMIN && (
                      <>
                        <NavLink to="/sync-catalog" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>My Catalog</NavLink>
                        <NavLink to="/songs/new" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Register Song</NavLink>
                        <NavLink to="/earnings" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Earnings</NavLink>
                        <NavLink to="/payouts" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Payouts</NavLink>
                      </>
                    )}
                  </>
                )}
                {user && user.role === UserRole.ADMIN && (
                  <>
                    <span className="text-gray-600 font-light">|</span>
                    <NavLink to="/admin/users" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Users</NavLink>
                    <NavLink to="/admin/artists" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Artists</NavLink>
                    <NavLink to="/admin/writers" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Writers</NavLink>
                    <NavLink to="/admin/songs/approvals" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Approvals</NavLink>
                    <NavLink to="/admin/payouts" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Payouts</NavLink>
                    <NavLink to="/admin/contract" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Contract</NavLink>
                    <NavLink to="/admin/branding" className={({ isActive }) => `${linkStyle} ${isActive ? activeLinkStyle : ''}`}>Branding</NavLink>
                  </>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center">
            {/* Desktop Auth Buttons */}
            <div className="hidden md:block">
              {user ? (
                <div className="flex items-center space-x-4">
                    <span className="text-gray-300">Welcome, {user.name}</span>
                    <Button onClick={logout} variant="secondary" size="sm">Logout</Button>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                    <Link to="/login">
                        <Button variant="secondary">Login</Button>
                    </Link>
                    <Link to="/register">
                        <Button variant="primary">Join Now</Button>
                    </Link>
                </div>
              )}
            </div>
            
            {/* Mobile Hamburger Button */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="inline-flex items-center justify-center p-2 rounded-md text-gray-400 hover:text-white hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white"
                aria-controls="mobile-menu"
                aria-expanded={isMobileMenuOpen}
              >
                <span className="sr-only">Open main menu</span>
                {isMobileMenuOpen ? (
                  <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg className="block h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                )}
              </button>
            </div>
          </div>
        </div>
        
        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden" id="mobile-menu">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {user ? (
                <>
                  <NavLink to={dashboardPath} onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Dashboard</NavLink>
                  <NavLink to="/profile" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Profile</NavLink>
                  
                  {user.role !== UserRole.ADMIN ? (
                    <>
                      <NavLink to="/sync-catalog" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>My Catalog</NavLink>
                      <NavLink to="/songs/new" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Register Song</NavLink>
                      <NavLink to="/earnings" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Earnings</NavLink>
                      <NavLink to="/payouts" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Payouts</NavLink>
                    </>
                  ) : (
                    <>
                      <div className="border-t border-gray-700 my-2"></div>
                      <NavLink to="/admin/users" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Users</NavLink>
                      <NavLink to="/admin/artists" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Artists</NavLink>
                      <NavLink to="/admin/writers" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Writers</NavLink>
                      <NavLink to="/admin/songs/approvals" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Approvals</NavLink>
                      <NavLink to="/admin/payouts" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Payouts</NavLink>
                      <NavLink to="/admin/contract" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Contract</NavLink>
                      <NavLink to="/admin/branding" onClick={closeMobileMenu} className={({ isActive }) => `${mobileLinkStyle} ${isActive ? activeLinkStyle : ''}`}>Branding</NavLink>
                    </>
                  )}
                  <div className="border-t border-gray-700 my-2"></div>
                  <button onClick={() => { logout(); closeMobileMenu(); }} className={`${mobileLinkStyle} w-full text-left`}>Logout</button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={closeMobileMenu} className={mobileLinkStyle}>Login</Link>
                  <Link to="/register" onClick={closeMobileMenu} className={mobileLinkStyle}>Join Now</Link>
                </>
              )}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;