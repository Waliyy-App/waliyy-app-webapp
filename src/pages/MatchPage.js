import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import SidebarComponent from '../components/sidebar/Sidebar';
import { usePersistedState } from '../utils.js';
import MobileNav from '../components/sidebar/MobileBottomNav.js';
import ProfileCard from '../components/ProfileCard.js';
import { cancelMatch, getMatch } from '../services';
import { useAuthContext } from '../context/AuthContext.js';
import Loader from '../components/Loader.js';
import Navigation from '../components/sidebar/Navigation.js';
import useSelectedGender from '../hooks/useSelectedGender.js';
import { canViewGender } from '../utils/gender.js';

const MatchPage = () => {
  const [isOpen, setIsOpen] = usePersistedState('isOpen', false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [matches, setMatches] = useState([]);
  const { token } = useAuthContext();
  const { gender: viewerGender, loading: genderLoading } = useSelectedGender();
  const canViewMatch = canViewGender(viewerGender, matches?.match?.gender);
  const childId = localStorage.getItem('childId');
  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    const getMatches = async () => {
      try {
        setIsLoading(true);
        const res = await getMatch(childId, token);
        setMatches(res?.data);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    getMatches();
  }, [token, childId]);

  const handleCancelMatch = async () => {
    if (!matches?.match_id || isCancelling) return;
    if (!window.confirm('Are you sure you want to cancel this match?')) return;

    try {
      setIsCancelling(true);
      const response = await cancelMatch(
        childId,
        { action: 'confirm', match: matches.match_id },
        token
      );
      toast.success(response?.message || 'Match cancelled successfully');
      setMatches(null);
    } catch (error) {
      toast.error(error?.response?.data?.message || 'Failed to cancel match');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <SidebarComponent isOpen={isOpen} toggleMenu={toggleMenu} />
      <main
        className={`${
          isOpen ? 'ml-0 lg:ml-[100px]' : 'ml-0 lg:ml-[280px]'
        }  w-full min-w-0 min-h-screen transition-all duration-300 bg-[#d4c4fb1d]`}
      >
        <Navigation />
        {isLoading || genderLoading ? (
          <Loader />
        ) : (
          <div className="pt-8 pb-24 lg:py-[64px] px-4 sm:px-8">
            <div className="flex flex-col items-center justify-center gap-2 text-center px-2 sm:px-8 pt-4 sm:pt-8 pb-8 sm:pb-[64px]">
              <p className="text-[#BA9FFE]">Match</p>
              <p className="text-[#2D133A] font-bold text-2xl sm:text-4xl">
                This is who you have matched with.
              </p>
            </div>
            {canViewMatch ? (
              <div className="mx-auto w-full max-w-4xl">
                {matches?.cancelRequest && (
                  <p className="mb-4 text-center text-sm font-semibold text-amber-700">
                    {matches.requestedByYou
                      ? 'You have requested to cancel this match.'
                      : 'Your match has requested to cancel.'}
                  </p>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <ProfileCard
                    state="match"
                    key={matches?.match?.id}
                    id={matches?.match?.id}
                    age={matches?.match?.age}
                    lga={matches?.match?.lga}
                    firstName={matches?.match?.firstName}
                    residence={matches?.match?.countryofResidence}
                    about={matches?.match?.about}
                    displayID={matches?.match.displayId}
                    profession={matches?.match?.profession}
                    gender={matches?.match?.gender}
                  />
                </div>
                <div className="mt-5 flex justify-center">
                  <button
                    type="button"
                    onClick={handleCancelMatch}
                    disabled={isCancelling}
                    className="rounded-lg border border-red-200 px-4 py-2 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                  >
                    {isCancelling ? 'Cancelling…' : 'Cancel match'}
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center min-h-[40vh] px-4">
                <p className="text-white rounded-xl bg-[#2D133A] p-6 sm:p-10 text-base sm:text-xl text-center">
                  No matched profile found.
                </p>
              </div>
            )}
          </div>
        )}
      </main>

      <MobileNav />
    </div>
  );
};

export default MatchPage;
