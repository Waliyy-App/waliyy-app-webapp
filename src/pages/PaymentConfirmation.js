import React, { useEffect, useState } from 'react';
import ClapLogo from '../assets/illustrations/tick.svg';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuthContext } from '../context/AuthContext';
import Loader from '../components/Loader';
import { getCurrentPlan } from '../services';

const PaymentConfirmation = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { token, setActivePlan } = useAuthContext();

  useEffect(() => {
    if (!token) return;
    let mounted = true;
    const refreshPlan = async () => {
      setLoading(true);
      try {
        const active = await getCurrentPlan(token);
        if (mounted) setActivePlan(active?.data ?? null);
      } catch {
        // The Paystack webhook may still be settling; the user's dashboard
        // refreshes the active plan on next load.
      } finally {
        if (mounted) setLoading(false);
      }
    };
    refreshPlan();
    return () => {
      mounted = false;
    };
  }, [token, setActivePlan]);

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/dashboard');
    }, 6000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="w-100 h-screen bg-white flex flex-col items-center justify-center">
      {loading ? (
        <Loader />
      ) : (
        <div className="w-[360px] mx-auto ">
          <img src={ClapLogo} alt="." className="w-[150px] h-[150px] mx-auto" />
          <div className="flex flex-col items-center jutify-center mt-8">
            <p className="text-2xl text-[#2D133A] font-medium mb-3">
              Thank You for Your Payment!
            </p>
            <p className="text-[#665e6b] text-center font-normal">
              You will be redirected shortly. Click
              <NavLink to="/dashboard" className="text-blue-500 underline">
                {' '}
                here
              </NavLink>{' '}
              if not redirected.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentConfirmation;
