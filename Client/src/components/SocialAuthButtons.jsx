import React from "react";
import { FcGoogle } from "react-icons/fc";
import { toast } from "sonner";

const MicrosoftIcon = () => (
  <svg
    className="w-5 h-5 shrink-0"
    viewBox="0 0 21 21"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="1" y="1" width="9" height="9" fill="#f25022" />
    <rect x="11" y="1" width="9" height="9" fill="#7fba00" />
    <rect x="1" y="11" width="9" height="9" fill="#00a4ef" />
    <rect x="11" y="11" width="9" height="9" fill="#ffb900" />
  </svg>
);

const SocialAuthButtons = () => {
  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      <button
        type="button"
        onClick={() => toast.info("Google authentication will be enabled once configured.")}
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#161616] text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-100 dark:hover:bg-[#202020] transition cursor-pointer whitespace-nowrap"
      >
        <FcGoogle className="text-xl shrink-0" />
        <span>Google</span>
      </button>

      <button
        type="button"
        onClick={() => toast.info("Microsoft authentication will be enabled once configured.")}
        className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-full border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#161616] text-gray-700 dark:text-gray-200 text-sm font-medium hover:bg-gray-100 dark:hover:bg-[#202020] transition cursor-pointer whitespace-nowrap"
      >
        <MicrosoftIcon />
        <span>Microsoft</span>
      </button>
    </div>
  );
};

export default SocialAuthButtons;
