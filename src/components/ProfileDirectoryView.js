import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import SidebarComponent from "./sidebar/Sidebar";
import { usePersistedState, safeJsonParse, shuffleArray } from "../utils.js";
import MobileNav from "./sidebar/MobileBottomNav.js";
import ProfileCard from "./ProfileCard.js";
import Loader from "./Loader.js";
import Navigation from "./sidebar/Navigation.js";
import { FaFrown, FaArrowUp, FaSearch, FaTimes } from "react-icons/fa";
import useSelectedGender from "../hooks/useSelectedGender.js";
import { canViewGender } from "../utils/gender.js";

const ITEMS_PER_PAGE = 40;
const MAX_VISIBLE_PAGES = 3;

const deduplicateById = (items) => {
  const seen = new Set();
  return (Array.isArray(items) ? items : []).filter((item) => {
    const id = String(item?.id || item?._id || "");
    if (!id || seen.has(id)) return false;
    seen.add(id);
    return true;
  });
};

const matchesQueryLocally = (profile, query) => {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const fullName = `${profile?.firstName || ""} ${profile?.lastName || ""}`.trim();
  const fields = [
    profile?.firstName,
    profile?.lastName,
    fullName,
    profile?.displayId,
    profile?.profession,
    profile?.countryofResidence,
    profile?.state,
    profile?.lga,
  ];
  return fields.some((val) => typeof val === "string" && val.toLowerCase().includes(q));
};

const ProfileDirectoryView = ({
  title,
  subtitle,
  pageStorageKey,
  orderStorageKey,
  nounPlural = "profiles",
  emptySearchMessage = "No profiles found matching your search.",
  emptyListMessage = "No profiles available right now.",
  cardState,
  getCardHref,
  fetchPage,
  renderBanner,
}) => {
  const [isOpen, setIsOpen] = usePersistedState("isOpen", false);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const [allProfiles, setAllProfiles] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [filteredProfiles, setFilteredProfiles] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [searchTotalCount, setSearchTotalCount] = useState(0);

  const [searchTerm, setSearchTerm] = useState("");
  const [searchPage, setSearchPage] = useState(1);
  const [currentPage, setCurrentPage] = useState(
    () => parseInt(sessionStorage.getItem(pageStorageKey), 10) || 1
  );
  const [totalPages, setTotalPages] = useState(1);
  const [hasRenderedOnce, setHasRenderedOnce] = useState(false);
  const { gender: viewerGender, loading: genderLoading } = useSelectedGender();

  const restoredRef = useRef(false);
  const activeSearchIdRef = useRef(0);

  const loadProfiles = useCallback(async () => {
    if (!viewerGender) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const { items } = await fetchPage(1, 1000, "");
      const uniqueItems = deduplicateById(items).filter((item) =>
        canViewGender(viewerGender, item?.gender)
      );
      setTotalCount(uniqueItems.length);

      const savedOrder = sessionStorage.getItem(orderStorageKey);
      let ordered;
      if (savedOrder) {
        const orderIds = safeJsonParse(savedOrder, []);
        const orderMap = new Map(orderIds.map((id, idx) => [id, idx]));
        ordered = [...uniqueItems].sort((a, b) => {
          const idxA = orderMap.has(a.id) ? orderMap.get(a.id) : Infinity;
          const idxB = orderMap.has(b.id) ? orderMap.get(b.id) : Infinity;
          return idxA - idxB;
        });
      } else {
        ordered = shuffleArray(uniqueItems);
        sessionStorage.setItem(
          orderStorageKey,
          JSON.stringify(ordered.map((u) => u.id))
        );
      }

      setAllProfiles(ordered);
      const calcTotalPages = Math.max(1, Math.ceil(ordered.length / ITEMS_PER_PAGE));
      setTotalPages(calcTotalPages);

      const persisted = parseInt(sessionStorage.getItem(pageStorageKey), 10) || 1;
      if (persisted > calcTotalPages) {
        setCurrentPage(1);
        sessionStorage.setItem(pageStorageKey, "1");
      }
    } catch (error) {
      const msg = error?.response?.data?.message || `Error fetching ${nounPlural}`;
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
      setHasRenderedOnce(true);
    }
  }, [fetchPage, orderStorageKey, pageStorageKey, nounPlural, viewerGender]);

  useEffect(() => {
    loadProfiles();
  }, [loadProfiles]);

  // Browse pagination when search is empty
  useEffect(() => {
    if (searchTerm.trim() !== "") return;
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    const slice = allProfiles.slice(startIndex, startIndex + ITEMS_PER_PAGE);
    setProfiles(slice);
    setFilteredProfiles(slice);
    setErrorMsg("");
  }, [searchTerm, allProfiles, currentPage]);

  // Server-backed search (with local fallback for instant responsiveness)
  useEffect(() => {
    const q = searchTerm.trim();
    if (!q) {
      setSearching(false);
      setSearchTotalCount(0);
      return;
    }
    if (!viewerGender) {
      setFilteredProfiles([]);
      setSearchTotalCount(0);
      return;
    }

    const requestId = ++activeSearchIdRef.current;
    const timer = setTimeout(async () => {
      setSearching(true);
      setErrorMsg("");
      try {
        const { items } = await fetchPage(1, 1000, q);
        if (requestId !== activeSearchIdRef.current) return;
        const unique = deduplicateById(items).filter((item) =>
          canViewGender(viewerGender, item?.gender)
        );
        setFilteredProfiles(unique);
        setSearchTotalCount(unique.length);
      } catch (error) {
        if (requestId !== activeSearchIdRef.current) return;
        // Fallback to local multi-field search if network search fails
        const localMatches = allProfiles.filter((p) => matchesQueryLocally(p, q));
        setFilteredProfiles(localMatches);
        setSearchTotalCount(localMatches.length);
      } finally {
        if (requestId === activeSearchIdRef.current) {
          setSearching(false);
        }
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm, fetchPage, allProfiles, viewerGender]);

  useEffect(() => {
    const savedPos = parseInt(sessionStorage?.getItem("scrollPos"), 10);
    if (!isNaN(savedPos) && profiles?.length > 0 && hasRenderedOnce && !restoredRef.current) {
      restoredRef.current = true;
      setTimeout(() => {
        window.scrollTo({ top: savedPos, behavior: "auto" });
      }, 0);
    }
  }, [profiles, hasRenderedOnce]);

  const isSearching = searchTerm.trim().length > 0;
  const activePage = isSearching ? searchPage : currentPage;
  const activeTotalPages = isSearching
    ? Math.max(1, Math.ceil(searchTotalCount / ITEMS_PER_PAGE))
    : totalPages;
  const displayedProfiles = isSearching
    ? filteredProfiles.slice((searchPage - 1) * ITEMS_PER_PAGE, searchPage * ITEMS_PER_PAGE)
    : profiles;

  const handlePageChange = (newPage) => {
    if (newPage < 1 || newPage > activeTotalPages || newPage === activePage) return;
    sessionStorage.setItem("scrollPos", String(window.scrollY));
    if (isSearching) {
      setSearchPage(newPage);
    } else {
      setCurrentPage(newPage);
      sessionStorage.setItem(pageStorageKey, String(newPage));
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearchChange = (value) => {
    setSearchTerm(value);
    setSearchPage(1);
  };

  const handleProfileClick = () => {
    sessionStorage.setItem("scrollPos", String(window.scrollY));
    sessionStorage.setItem("page", String(activePage));
  };

  const getPageNumbers = () => {
    const half = Math.floor(MAX_VISIBLE_PAGES / 2);
    let start = Math.max(1, activePage - half);
    let end = Math.min(activeTotalPages, start + MAX_VISIBLE_PAGES - 1);
    if (end - start + 1 < MAX_VISIBLE_PAGES) {
      start = Math.max(1, end - MAX_VISIBLE_PAGES + 1);
    }
    const pages = [];
    for (let i = start; i <= end; i++) pages.push(i);
    return pages;
  };

  return (
    <div className="flex flex-col lg:flex-row">
      <SidebarComponent isOpen={isOpen} toggleMenu={() => setIsOpen(!isOpen)} />

      <main
        className={`${
          isOpen ? "ml-0 lg:ml-[100px]" : "ml-0 lg:ml-[280px]"
        } w-full min-w-0 transition-all duration-300 bg-[#d4c4fb1d] min-h-screen`}
      >
        <Navigation />
        {renderBanner ? renderBanner({ loading }) : null}

        {genderLoading || (loading && profiles.length === 0) ? (
          <Loader />
        ) : (
          <div className="px-4 sm:px-8 pt-6 sm:pt-10 pb-24 lg:pb-14 flex flex-col gap-y-6 sm:gap-y-8">
            {/* Consistent Page Header */}
            {(title || subtitle) && (
              <div className="text-center max-w-2xl mx-auto">
                {title && (
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#2D133A]">{title}</h1>
                )}
                {subtitle && (
                  <p className="text-sm sm:text-base text-[#665e6b] mt-1">{subtitle}</p>
                )}
              </div>
            )}

            {/* Search Bar */}
            <div className="relative max-w-md mx-auto w-full">
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                  <FaSearch className="w-4 h-4 text-gray-500" />
                </div>
                <input
                  type="text"
                  placeholder="Search by name, ID, profession, or location..."
                  value={searchTerm}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl border border-gray-300 bg-white text-sm sm:text-base focus:ring-2 focus:ring-[#BA9FFE] focus:border-transparent outline-none transition-all"
                />
                {searchTerm && (
                  <button
                    type="button"
                    onClick={() => handleSearchChange("")}
                    aria-label="Clear search"
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                  >
                    <FaTimes className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                  </button>
                )}
              </div>
            </div>

            {/* Results Count */}
            <div className="text-center text-sm sm:text-base text-gray-600">
              {searching ? (
                <p>Searching...</p>
              ) : isSearching ? (
                <p>
                  Found {searchTotalCount} user{searchTotalCount !== 1 ? "s" : ""} matching "
                  {searchTerm.trim()}"
                </p>
              ) : totalCount > 0 ? (
                <p>
                  Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, totalCount)} to{" "}
                  {Math.min(currentPage * ITEMS_PER_PAGE, totalCount)} of {totalCount}{" "}
                  {nounPlural}
                </p>
              ) : null}
            </div>

            {/* Error State */}
            {errorMsg && !loading && filteredProfiles.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-[#ECE7F3] px-4">
                <p className="text-red-600 font-medium">{errorMsg}</p>
                <button
                  type="button"
                  onClick={loadProfiles}
                  className="mt-4 px-5 py-2.5 rounded-lg bg-[#BA9FFE] text-white font-semibold hover:bg-[#a37eff] transition-colors"
                >
                  Retry
                </button>
              </div>
            ) : (
              /* Profile Grid */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {searching ? (
                  <div className="col-span-full py-8">
                    <Loader />
                  </div>
                ) : displayedProfiles.length > 0 ? (
                  displayedProfiles.map((item) => (
                    <ProfileCard
                      state={cardState}
                      key={item.id}
                      id={item.id}
                      age={item.age}
                      lga={item.lga}
                      firstName={item.firstName}
                      residence={item.countryofResidence}
                      about={item.about}
                      profession={item.profession}
                      gender={item.gender}
                      displayID={item?.displayId}
                      href={getCardHref ? getCardHref(item) : undefined}
                      onClick={handleProfileClick}
                    />
                  ))
                ) : (
                  <div className="col-span-full text-center py-12 px-4">
                    <FaFrown className="w-14 h-14 mx-auto text-gray-400" />
                    <p className="mt-4 text-gray-600 text-base sm:text-lg">
                      {isSearching ? emptySearchMessage : emptyListMessage}
                    </p>
                    {isSearching && (
                      <button
                        type="button"
                        onClick={() => handleSearchChange("")}
                        className="mt-4 text-[#BA9FFE] hover:text-[#a37eff] font-medium"
                      >
                        Clear search
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Pagination Controls */}
            {!searching && activeTotalPages > 1 && (
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-4">
                <div className="text-sm text-gray-600">
                  Page {activePage} of {activeTotalPages}
                </div>

                <div className="flex items-center gap-2 flex-wrap justify-center">
                  <button
                    type="button"
                    onClick={() => handlePageChange(activePage - 1)}
                    disabled={activePage === 1}
                    className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous
                  </button>

                  {activePage > Math.floor(MAX_VISIBLE_PAGES / 2) + 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => handlePageChange(1)}
                        className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors hidden sm:block"
                      >
                        1
                      </button>
                      {activePage > Math.floor(MAX_VISIBLE_PAGES / 2) + 2 && (
                        <span className="px-1">...</span>
                      )}
                    </>
                  )}

                  {getPageNumbers().map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => handlePageChange(p)}
                      className={`px-3 py-2 rounded-lg border transition-colors ${
                        p === activePage
                          ? "border-[#BA9FFE] bg-[#BA9FFE] text-white"
                          : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  {activePage < activeTotalPages - Math.floor(MAX_VISIBLE_PAGES / 2) && (
                    <>
                      {activePage < activeTotalPages - Math.floor(MAX_VISIBLE_PAGES / 2) - 1 && (
                        <span className="px-1">...</span>
                      )}
                      <button
                        type="button"
                        onClick={() => handlePageChange(activeTotalPages)}
                        className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 transition-colors hidden sm:block"
                      >
                        {activeTotalPages}
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handlePageChange(activePage + 1)}
                    disabled={activePage === activeTotalPages}
                    className="px-3 py-2 rounded-lg border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}

            {/* Scroll to Top Button (clear of MobileBottomNav on mobile) */}
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="fixed bottom-24 right-4 lg:bottom-6 lg:right-6 bg-[#BA9FFE] hover:bg-[#a37eff] text-white w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center rounded-full shadow-md transition-transform hover:scale-105 z-20"
              aria-label="Scroll to top"
            >
              <FaArrowUp />
            </button>
          </div>
        )}
      </main>

      <MobileNav />
    </div>
  );
};

export default ProfileDirectoryView;
