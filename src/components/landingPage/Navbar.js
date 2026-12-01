import React, { useState } from "react";
import Logo from "../../assets/logo/logo-nobg-cropped.png";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import MenuIcon from "@mui/icons-material/Menu";
import { useAuthContext } from "../../context/AuthContext";
import { toast } from "react-toastify";

const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [toggleMobileMenu, setToggleMobileMenu] = useState(false);
  const { isLoggedIn, logOut } = useAuthContext();

  const handleToggle = () => {
    setToggleMobileMenu(!toggleMobileMenu);
  };

  const handleLogout = async () => {
    try {
      await logOut();
      navigate("/");
      toast.success("Logged out successfully");
    } catch (error) {
      navigate("/");
    }
  };
  return (
    <div className="mx-auto flex w-full max-w-[1800px] items-center justify-between gap-4 bg-white px-4 pb-4 dark:bg-white sm:px-8 xl:px-12">

      <NavLink to="/">
        <img src={Logo} alt="logo" className="w-16 sm:w-20" />
      </NavLink>

      <div className="relative flex lg:hidden">
        <button onClick={handleToggle}>
          <MenuIcon />
        </button>
        {toggleMobileMenu && (
          <div className="absolute right-0 top-10 z-[60] flex max-h-[calc(100vh-6rem)] w-[min(90vw,300px)] flex-col items-center gap-4 overflow-y-auto rounded-2xl bg-white p-5 shadow-xl">
            <NavLink
              to="/"
              className={`${location.pathname === '/'
                  ? 'text-[#a37eff]'
                  : 'text-[#2D133A] hover:text-[#a37eff]'

                }  text-lg font-semibold transition-all duration-500`}
            >
              Home
            </NavLink>
            <NavLink
              to="/about"
              className={` ${location.pathname === '/about'
                  ? 'text-[#a37eff]'
                  : 'text-[#2D133A] hover:text-[#a37eff]'

                }  text-lg font-semibold transition-all duration-500`}
            >
              About
            </NavLink>

            <NavLink
              to="/resources"
              className={` ${location.pathname === '/resources'
                  ? 'text-[#a37eff]'
                  : 'text-[#2D133A] hover:text-[#a37eff]'
                }  text-lg font-semibold transition-all duration-500`}
            >
              Resources
            </NavLink>

            {isLoggedIn ? (
              <>
                <Link
                  to="/dashboard"
                  className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] border border-[#BA9FFE] hover:bg-[#BA9FFE] text-[#a37eff] hover:text-white font-medium box-shadow-style transition-all duration-300"
                >
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] bg-[#BA9FFE] text-white hover:bg-[#a37eff] font-medium box-shadow-style transition-all duration-300"
                >
                  Log Out
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] border border-[#BA9FFE] hover:bg-[#BA9FFE] text-[#a37eff] hover:text-white font-medium box-shadow-style transition-all duration-300"
                >
                  Sign In
                </Link>
                <Link
                  to="/sign-up"
                  className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] bg-[#BA9FFE] text-white hover:bg-[#a37eff] font-medium box-shadow-style transition-all duration-300"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        )}
      </div>

      <div className="hidden items-center gap-6 lg:flex">
        <NavLink
          to="/"
          className={`${location.pathname === '/'
              ? 'text-[#a37eff]'
              : 'text-[#2D133A] hover:text-[#a37eff]'
            }  text-lg font-semibold transition-all duration-500`}
        >
          Home
        </NavLink>
        <NavLink
          to="/about"
          className={` ${location.pathname === '/about'
              ? 'text-[#a37eff]'
              : 'text-[#2D133A] hover:text-[#a37eff]'
            }  text-lg font-semibold transition-all duration-500`}
        >
          About
        </NavLink>
        <NavLink
          to="/resources"
          className={` ${location.pathname === '/resources'
              ? 'text-[#a37eff]'
              : 'text-[#2D133A] hover:text-[#a37eff]'
            }  text-lg font-semibold transition-all duration-500`}
        >
          Resources
        </NavLink>
      </div>

      <div className="hidden items-center gap-6 lg:flex">
        {isLoggedIn ? (
          <>
            <Link
              to="/dashboard"
              className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] border border-[#BA9FFE] hover:bg-[#BA9FFE] text-[#a37eff] hover:text-white font-medium box-shadow-style transition-all duration-300"
            >
              Dashboard
            </Link>
            <button
              onClick={handleLogout}
              className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] bg-[#BA9FFE] text-white hover:bg-[#a37eff] font-medium box-shadow-style transition-all duration-300"
            >
              Log Out
            </button>
          </>
        ) : (
          <>
            <Link
              to="/login"
              className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] border border-[#BA9FFE] hover:bg-[#BA9FFE] text-[#a37eff] hover:text-white font-medium box-shadow-style transition-all duration-300"
            >
              Sign In
            </Link>
            <Link
              to="/sign-up"
              className="flex h-12 w-full max-w-[160px] items-center justify-center rounded-3xl sm:w-[120px] bg-[#BA9FFE] text-white hover:bg-[#a37eff] font-medium box-shadow-style transition-all duration-300"
            >
              Sign Up
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default Navbar;
