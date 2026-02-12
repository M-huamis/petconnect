import React from 'react';
import { Link } from 'react-router-dom';
import RealtimeNotifications from './RealtimeNotifications';
import CartPanel from './CartPanel';
import { useNavbar } from '../hooks/navbar/useNavbar';
import { getDashboardPath } from '../utils/navbar/navbarConstants';
import NavLinks from './navbar/NavLinks';
import ProfileDropdown from './navbar/ProfileDropdown';
import WarningIcon from './navbar/WarningIcon';
import RequestModal from './navbar/RequestModal';
import ProfileFormModal from './navbar/ProfileFormModal';
import StatusModal from './navbar/StatusModal';
import Sparkle from './navbar/Sparkle';
import { toast } from 'react-toastify';

const Navbar = () => {
  const {
    user,
    userRole,
    profileDropdownOpen,
    setProfileDropdownOpen,
    isShadowBanned,
    shadowBanInfo,
    userQueries,
    hasPendingOrUnderReviewQuery,
    hasPendingQuery,
    hasAnyPendingQuery,
    showRequestModal,
    setShowRequestModal,
    showProfileFormModal,
    setShowProfileFormModal,
    showStatusModal,
    setShowStatusModal,
    requestForm,
    setRequestForm,
    profileForm,
    setProfileForm,
    submitting,
    submittingProfile,
    mounted,
    dropdownRef,
    isActive,
    handleSubmitRequest,
    handleSubmitProfileForm
  } = useNavbar();

  const handleWarningClick = () => {
    if (hasPendingOrUnderReviewQuery || hasPendingQuery || hasAnyPendingQuery) {
      setShowStatusModal(true);
      return;
    }
    if (isShadowBanned) {
      setShowRequestModal(true);
      return;
    }
  };

  const handleProfileRequestClick = () => {
    if (hasPendingQuery) {
      toast.info('You already have a pending request. Please wait for admin response.');
      return;
    }
    if (hasPendingOrUnderReviewQuery) {
      toast.info('Your request is under review. Please wait for admin response.');
      return;
    }
    setShowProfileFormModal(true);
  };

  const handleLogout = () => {
    localStorage.clear();
    window.location.href = '/landing';
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 md:ml-56 border-b border-transparent backdrop-blur"
      style={{ background: '#FDE68A', paddingTop: '8px', paddingBottom: '8px' }}>
      <div className="max-w-7xl mx-auto px-4">
        <div className="h-14 flex items-center justify-between">
          <Link to={getDashboardPath(userRole)} className="flex items-center gap-2" aria-label="Home">
            {/* Brand removed for minimalism */}
          </Link>

          <div className="hidden md:flex items-center gap-2 text-yellow-900 font-medium ml-8">
            <NavLinks userRole={userRole} isActive={isActive} />
          </div>

          <div className="flex items-center gap-2">
            {user ? (
              <>
                <WarningIcon
                  isShadowBanned={isShadowBanned}
                  hasPendingQuery={hasPendingQuery}
                  hasPendingOrUnderReviewQuery={hasPendingOrUnderReviewQuery}
                  hasAnyPendingQuery={hasAnyPendingQuery}
                  onClick={handleWarningClick}
                />
                <div style={{ color: '#78350f' }}>
                  <RealtimeNotifications />
                </div>
                <CartPanel />
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="h-8 w-8 rounded-full transition duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-amber-400 focus:ring-offset-2 flex items-center justify-center"
                    style={{ 
                      background: '#FEFEFE', 
                      color: '#D97706',
                      fontWeight: 600,
                      fontSize: '14px'
                    }}
                  >
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'U'}
                  </button>
                  
                  <ProfileDropdown
                    user={user}
                    userRole={userRole}
                    profileDropdownOpen={profileDropdownOpen}
                    isShadowBanned={isShadowBanned}
                    hasPendingQuery={hasPendingQuery}
                    hasPendingOrUnderReviewQuery={hasPendingOrUnderReviewQuery}
                    onClose={() => setProfileDropdownOpen(false)}
                    onSettingsClick={() => {}}
                    onRequestClick={handleProfileRequestClick}
                    onLogout={handleLogout}
                  />
                </div>
              </>
            ) : (
              <Link to="/login" className="relative px-2 py-1 rounded bg-yellow-100 text-yellow-900 hover:bg-yellow-200 text-xs font-semibold transition duration-200 hover:scale-105 active:scale-95 overflow-hidden">
                Login
                <span className="absolute top-0 left-0 w-full h-full pointer-events-none">
                  <Sparkle />
                </span>
              </Link>
            )}
          </div>
        </div>
      </div>

      <RequestModal
        mounted={mounted}
        showRequestModal={showRequestModal}
        isShadowBanned={isShadowBanned}
        shadowBanInfo={shadowBanInfo}
        hasPendingQuery={hasPendingQuery}
        hasPendingOrUnderReviewQuery={hasPendingOrUnderReviewQuery}
        requestForm={requestForm}
        setRequestForm={setRequestForm}
        submitting={submitting}
        onClose={() => setShowRequestModal(false)}
        onSubmit={handleSubmitRequest}
      />

      <ProfileFormModal
        mounted={mounted}
        showProfileFormModal={showProfileFormModal}
        shadowBanInfo={shadowBanInfo}
        hasPendingQuery={hasPendingQuery}
        hasPendingOrUnderReviewQuery={hasPendingOrUnderReviewQuery}
        profileForm={profileForm}
        setProfileForm={setProfileForm}
        submittingProfile={submittingProfile}
        onClose={() => setShowProfileFormModal(false)}
        onSubmit={handleSubmitProfileForm}
      />

      <StatusModal
        mounted={mounted}
        showStatusModal={showStatusModal}
        shadowBanInfo={shadowBanInfo}
        userQueries={userQueries}
        onClose={() => setShowStatusModal(false)}
      />
    </nav>
  );
};

export default Navbar;
