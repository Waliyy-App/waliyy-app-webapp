import React, { useState, useEffect, useRef } from 'react';
import { HiOutlineAdjustmentsHorizontal } from 'react-icons/hi2';
import { FaCrown } from 'react-icons/fa';
import { getChild, getCurrentPlan } from '../../services/index.js';
import { useAuthContext } from '../../context/AuthContext.js';
import { toast } from 'react-toastify';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import LogoutIcon from '@mui/icons-material/Logout';
// import AddIcon from '@mui/icons-material/Add';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import { ThreeDots } from 'react-loader-spinner';
import Logo from '../../assets/logo/Untitled-1-01.jpg';
import NotificationBell from '../notifications/NotificationBell';

const Navigation = () => {
  const [child, setChild] = useState({});
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);
  const [activePlan, setActivePlan] = useState(null);
  const dropdownRef = useRef(null);
  const { token, logOut } = useAuthContext();
  const childId = localStorage.getItem('childId');

  const goFilter = () => {
    navigate('/filter', { state: { from: '/dashboard' } });
  };

  useEffect(() => {
    async function getChildDetails() {
      if (!childId || childId === "null" || childId === "undefined") return;
      setLoading(true);
      try {
        const res = await getChild(childId, token);
        setChild(res?.data);
      } catch (err) {
        throw new Error(err);
      } finally {
        setLoading(false);
      }
    }

    getChildDetails();
  }, [childId, token]);

  useEffect(() => {
    const fetchActivePlan = async () => {
      try {
        const res = await getCurrentPlan(token);
        setActivePlan(res?.data);
      } catch (err) {
        console.error(err);
      }
    };
    if (token) fetchActivePlan();
  }, [token]);


  const handleLogout = async () => {
    await logOut();
    navigate('/');
    toast.success('Logged out successfully');
  };

  const toggleDropdown = () => {
    setOpenDropdown((value) => !value);
  };

  useEffect(() => {
    if (!openDropdown) return undefined;
    const onPointerDown = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setOpenDropdown(false);
    };
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpenDropdown(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [openDropdown]);

  const username = (
    <ThreeDots
      visible={true}
      height="24"
      width="24"
      color="#2D133A"
      radius="9"
      ariaLabel="three-dots-loading"
      wrapperStyle={{}}
      wrapperClass=""
    />
  );

  return (
    <div className="sticky top-0 z-[100] flex w-full min-w-0 items-center justify-between gap-3 bg-white p-4 text-[#2D133A] shadow-xl sm:p-8">
      {loading ? (
        username
      ) : (
        <div className="flex min-w-0 flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-4">
          <p className="max-w-full truncate text-xl font-semibold leading-none sm:text-2xl">{child?.firstName}</p>
          {activePlan ? (
            activePlan.isLifetime || activePlan.plan?.isLifetime ? (
              <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black tracking-wider uppercase shadow-md transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-[#7E3FF2] via-[#9D6BF6] to-[#BA9FFE] text-white shadow-purple-200">
                <FaCrown className="text-yellow-300" size={12} />
                Lifetime · Never expires
              </div>
            ) : activePlan.promoType ? (
              <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black tracking-wider uppercase shadow-md transition-all duration-300 transform hover:scale-105 bg-gradient-to-r from-[#FF6B6B] via-[#FF8E53] to-[#FF416C] text-white shadow-red-200">
                <FaCrown className="text-yellow-300" size={12} />
                September Promo · 3-Month
              </div>
            ) : (
            <div className={`flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-black tracking-wider uppercase shadow-md transition-all duration-300 transform hover:scale-105 ${activePlan.payment.duration === 12
              ? 'bg-gradient-to-r from-[#FFD700] via-[#FDB931] to-[#D4AF37] text-white shadow-yellow-200'
              : 'bg-gradient-to-r from-[#C0C0C0] via-[#D3D3D3] to-[#808080] text-white shadow-gray-200'
              }`}>
              <FaCrown className="text-white" size={12} sm={14} />
              {activePlan.payment.duration === 12 ? 'Gold' : 'Silver'}
            </div>
            )
          ) : (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] sm:text-xs font-black tracking-wider uppercase bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] text-white shadow-md shadow-red-200 animate-pulse">
              No Active Plan
            </div>
          )}
        </div>
      )}
      <div className="relative flex flex-shrink-0 items-center gap-2 sm:gap-4" ref={dropdownRef}>
        <NotificationBell />

        <button
          onClick={goFilter}
          className="h-12 w-12 flex items-center justify-center bg-[#a37eff] rounded-full"
        >
          <HiOutlineAdjustmentsHorizontal className="text-white text-3xl" />
        </button>

        <button
          onClick={toggleDropdown}
          className="h-12 w-12 flex items-center justify-center bg-[#a37eff] rounded-full"
        >
          <PersonIcon className="text-white text-3xl" />
        </button>

        {openDropdown && (
          <div className="fixed right-4 top-16 z-[120] flex w-[min(90vw,240px)] flex-col rounded-2xl bg-white p-4 shadow-xl lg:absolute lg:right-0 lg:w-[220px]">
            <Link
              className="mx-auto flex h-[50px] w-[50px] lg:hidden"
              to="/dashboard"
            >
              <img
                src={Logo}
                alt="logo"
                className="h-full w-full object-fill rounded-2xl"
              />
            </Link>
            {/* {children && (
              <div className="flex flex-col text-[#2D133A] px-3">
                <p className="text-xs my-6 flex items-center gap-1">
                  Switch Accounts
                  <SwapHorizIcon />
                </p>
                <div className="flex flex-col max-h-[120px] overflow-y-auto">
                  {children.map((child, index) => (
                    <button
                      onClick={() => handleChildLogin(child?.id)}
                      className="flex p-2 rounded-md gap-3 items-center hover:text-white hover:bg-[#BA9FFE] font-medium"
                      key={index}
                    >
                      <PersonIcon /> {child.firstName}
                    </button>
                  ))}
                </div>
              </div>
            )} */}



            <div className="border border-[#2D133A] w-full mt-10 mb-4"></div>

            <NavLink
              to="/settings"
              className="flex items-center gap-3 rounded-md px-3 py-3 font-semibold transition duration-300 hover:bg-[#BA9FFE] hover:text-white lg:hidden"
            >
              <SettingsIcon /> Settings
            </NavLink>

            <button
              className="flex items-center py-2 px-3 h-[64px] gap-3 rounded-md font-semibold hover:text-white hover:bg-[#BA9FFE] transition duration-300"
              onClick={() => handleLogout()}
            >
              <LogoutIcon /> Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navigation;
