import React from 'react'
import { Link } from 'react-router-dom';

const HeroSection = () => {
  return (
    <div className="flex w-full flex-col items-center justify-center px-4 py-16 hero-section sm:py-24">
      <div className="mx-auto flex w-full max-w-[600px] flex-col items-center justify-center gap-6 text-white sm:gap-9">
        <h1 className="text-capitalize font-bold text-2xl sm:text-3xl text-center">
          Embark on a journey of love, faith and connection...
        </h1>
        <p className="text-center text-lg font-medium">
          Say Salaam to meaningful connections! WaliyyApp is revolutionising the
          Nikaah process by handing back responsibility to guardians to support
          their wards in finding like-minded prospects.
        </p>
        <Link
          to="/sign-up"
          className="flex h-12 w-full max-w-[340px] items-center justify-center rounded-3xl bg-[#BA9FFE] font-medium text-white transition-all duration-300 hover:bg-[#a37eff] box-shadow-profile"
        >
          Get Started 
        </Link>
      </div>
    </div>
  );
}

export default HeroSection