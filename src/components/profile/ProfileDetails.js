import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import SidebarComponent from '../sidebar/Sidebar';
import ProfileHeader from './ProfileHeader';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import MeProfile from './MeProfile';
import EduProfile from './EduProfile';
import DeenProfile from './DeenProfile';
import { usePersistedState, a11yProps } from '../../utils.js';
import MobileNav from '../sidebar/MobileBottomNav.js';
import { getChild } from '../../services';
import { useAuthContext } from '../../context/AuthContext';
import Loader from '../Loader.js';
import Navigation from '../sidebar/Navigation.js';
import useSelectedGender from '../../hooks/useSelectedGender.js';
import { canViewGender } from '../../utils/gender.js';

const ProfileDetails = () => {
  const [value, setValue] = useState(0);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = usePersistedState('isOpen', false);
  const [child, setChild] = useState({});
  const { id } = useParams();

  const { token, childId } = useAuthContext();
  const { gender: viewerGender, loading: genderLoading } = useSelectedGender();
  const isOwnProfile = String(childId) === String(id);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleChange = (event, newValue) => {
    setValue(newValue);
  };

  useEffect(() => {
    async function getChildDetails() {
      setLoading(true);
      try {
        const res = await getChild(id, token);
        setChild(res?.data);
      } catch (err) {
        throw new Error(err);
      } finally {
        setLoading(false);
      }
    }

    getChildDetails();
  }, [id, token]);

  return (
    <div className="flex flex-col lg:flex-row">
      <SidebarComponent isOpen={isOpen} toggleMenu={toggleMenu} />
      <main
        className={`${isOpen ? 'ml-0 lg:ml-[100px]' : 'ml-0 lg:ml-[280px]'
          } w-full min-w-0 transition-all duration-300`}
      >
        <Navigation />
        {loading || genderLoading ? (
          <Loader />
        ) : !isOwnProfile && !canViewGender(viewerGender, child?.gender) ? (
          <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center">
            <p className="text-lg font-semibold text-[#2D133A]">This profile is unavailable.</p>
            <button onClick={() => window.history.back()} className="text-[#665e6b] underline">
              Go back
            </button>
          </div>
        ) : (
          <div className=" py-[64px] px-8">
            <ProfileHeader
              firstName={child.firstName}
              age={child.age}
              lga={child.lga}
              profession={child.profession}
              residence={child.countryofResidence}
              gender={child.gender}
              displayID={child.displayId || child.displayID}
              isOwnProfile={isOwnProfile}
            />
            <div>
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs
                  value={value}
                  onChange={handleChange}
                  aria-label="basic tabs example"
                  textColor="inherit"
                  indicatorColor="secondary"
                  variant="scrollable"
                  scrollButtons="auto"
                >
                  <Tab label="Me" {...a11yProps(0)} />
                  <Tab label="My Education and Profession" {...a11yProps(1)} />
                  <Tab label="My Deen" {...a11yProps(2)} />
                </Tabs>
              </Box>
              <MeProfile
                about={child.about}
                dressing={child.aboutDressing}
                genotype={child.genotype}
                height={child.height}
                weight={child.weight}
                hasChildren={child.hasChildren}
                isPolygamous={child.isPolygamous}
                smoke={child.isSmoker}
                drink={child.isDrinker}
                state={child.state}
                maritalStatus={child.maritalStatus}
                nationality={child.citizenship}
                mixedEthnicityDescription={child.mixedEthnicityDescription}
                isMixedEthnicity={child.isMixedEthnicity}
                addictions={child.hasAddictions}
                value={value}
              />
              <EduProfile
                eduProf={child.aboutEducationAndJob}
                plans={child.professionalPlans}
                value={value}
                educationLevel={child.educationLevel}
                employmentStatus={child.employmentStatus}
                profession={child.profession}
                isWillingToRelocate={child.isWillingToRelocate}
                relocationPlans={child.relocationPlans}
              />
              <DeenProfile
                practiceDesc={child.descriptionOfIslamicPractice}
                speakers={child.speakersListenedTo}
                revert={child.isARevert}
                salatPattern={child.salatPattern}
                sect={child.sect}
                startedPracticingIn={child.startedPracticingIn}
                value={value}
              />
            </div>
          </div>
        )}
      </main>
      <MobileNav />
    </div>
  );
};

export default ProfileDetails;
