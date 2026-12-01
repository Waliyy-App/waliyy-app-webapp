import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import ThumbUpIcon from '@mui/icons-material/ThumbUpAlt';
import FavoriteIcon from '@mui/icons-material/Favorite';
// import PersonSearchIcon from '@mui/icons-material/PersonSearch';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import AccountBoxIcon from '@mui/icons-material/AccountBox';
import NotificationsIcon from '@mui/icons-material/Notifications';
import ExploreIcon from '@mui/icons-material/Explore';
import Badge from '@mui/material/Badge';
import { useNotifications } from '../../context/NotificationContext';

const MobileNav = () => {
  const location = useLocation();
  const childId = localStorage.getItem('childId');
  const { unreadCount } = useNotifications();

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed bottom-3 left-1/2 -translate-x-1/2 z-40 flex w-[min(96vw,440px)] items-center justify-between rounded-full bg-[#F2EEFB]/95 backdrop-blur-md px-2 py-1.5 shadow-lg border border-[#BA9FFE]/25 lg:hidden"
    >
      <NavLink
        to="/dashboard"
        aria-label="Recommended"
        className={`flex justify-center items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300 ${
          location.pathname === '/dashboard'
            ? 'text-white bg-[#BA9FFE] box-shadow-style'
            : 'text-[#2D133A]'
        }`}
      >
        <AutoAwesomeIcon fontSize="small" />
      </NavLink>

      <NavLink
        to="/likes"
        aria-label="Likes"
        className={`flex justify-center items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300 ${
          location.pathname === '/likes'
            ? 'text-white bg-[#BA9FFE] box-shadow-style'
            : 'text-[#2D133A]'
        }`}
      >
        <ThumbUpIcon fontSize="small" />
      </NavLink>

      <NavLink
        to="/match"
        aria-label="Matches"
        className={`flex justify-center items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300 ${
          location.pathname === '/match'
            ? 'text-white bg-[#BA9FFE] box-shadow-style'
            : 'text-[#2D133A]'
        }`}
      >
        <FavoriteIcon fontSize="small" />
      </NavLink>

      <NavLink
        to="/explore"
        aria-label="Explore"
        className={`flex justify-center items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300 ${
          location.pathname === '/explore'
            ? 'text-white bg-[#BA9FFE] box-shadow-style'
            : 'text-[#2D133A]'
        }`}
      >
        <ExploreIcon fontSize="small" />
      </NavLink>

      <NavLink
        to="/notifications"
        aria-label="Notifications"
        className={`flex justify-center items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300 ${
          location.pathname === '/notifications'
            ? 'text-white bg-[#BA9FFE] box-shadow-style'
            : 'text-[#2D133A]'
        }`}
      >
        <Badge badgeContent={unreadCount} max={99} color="error">
          <NotificationsIcon fontSize="small" />
        </Badge>
      </NavLink>

      <NavLink
        to={`/profile/${childId}`}
        aria-label="Profile"
        className={`flex justify-center items-center h-10 w-10 sm:h-11 sm:w-11 rounded-full font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300 ${
          location.pathname === `/profile/${childId}`
            ? 'text-white bg-[#BA9FFE] box-shadow-style'
            : 'text-[#2D133A]'
        }`}
      >
        <AccountBoxIcon fontSize="small" />
      </NavLink>
    </nav>
  );
};

export default MobileNav;
