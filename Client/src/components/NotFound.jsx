import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Compass, Home } from "lucide-react";
import { motion } from "motion/react";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <section className="flex items-center justify-center px-4 pt-28 pb-12 min-h-[75vh] font-poppins bg-gray-50 dark:bg-[#101010] text-gray-900 dark:text-gray-100 transition-colors duration-500">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-md w-full text-center bg-white dark:bg-[#080808] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xl p-6 sm:p-8"
      >
        <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-lime-100 dark:bg-lime-900/50 flex items-center justify-center shadow-sm">
          <Compass className="w-6 h-6 text-lime-700 dark:text-yellow-400" />
        </div>

        <p className="text-5xl font-extrabold tracking-tight bg-gradient-to-r from-lime-600 to-emerald-500 dark:from-yellow-400 dark:to-lime-400 bg-clip-text text-transparent">
          404
        </p>

        <h1 className="text-xl sm:text-2xl font-bold text-[#2E4600] dark:text-white mt-2">
          Page Not Found
        </h1>

        <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          The page you are looking for does not exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 mt-6">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full border border-gray-300 dark:border-gray-700 text-sm text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-100 dark:hover:bg-[#1a1a1a] transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Go Back</span>
          </button>

          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2 rounded-full bg-lime-600 dark:bg-lime-400 text-sm text-white dark:text-gray-900 font-semibold hover:bg-lime-500 dark:hover:bg-lime-300 shadow transition"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
};

export default NotFound;
