import React from 'react';
import WebappImage from '../../assets/images/WEBAPP.png';
import { Link } from 'react-router-dom';

const Header = () => {
  return (
    <div className="mx-auto mt-8 w-full rounded-t-[48px] pt-16 hero-section md:w-4/5 md:pt-24">
      <div className="mx-auto flex w-full max-w-[600px] flex-col items-center justify-center px-4">
        <div className="flex gap-9 flex-col items-center justify-center text-[#2D133A]">
          <h1 className="text-capitalize font-bold text-2xl sm:text-3xl text-center">
            Embark on a journey of love, faith and connection...
          </h1>
          <p className="text-center text-lg font-medium">
            Say Salaam to meaningful connections! WaliyyApp is revolutionising
            the Nikah process by providing a platform where eligible Muslim
            bachelors connect with Muslim ladies through their Mahaarim in order to find
            like-minded prospects. (Mahram/Mahaarim: father and brothers of a
            Muslim lady or her paternal grandfather or uncles).
          </p>
          <Link
            to="/sign-up"
            className="flex h-12 w-full max-w-[340px] items-center justify-center rounded-3xl bg-[#BA9FFE] font-medium text-white transition-all duration-300 hover:bg-[#a37eff] box-shadow-profile"
          >
            Get Started
          </Link>
        </div>

        <div className="mt-20">
          <img src={WebappImage} alt="web app" className="h-auto max-w-full" />
        </div>
      </div>
    </div>
  );
};

export default Header;
