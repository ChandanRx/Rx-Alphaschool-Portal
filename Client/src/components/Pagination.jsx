import React from "react";

const Pagination = ({ currentPage, totalItems, itemsPerPage = 5, onPageChange }) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  if (totalItems <= itemsPerPage) return null;

  const safePage = Math.min(currentPage, totalPages);
  const start = (safePage - 1) * itemsPerPage;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-4 mt-2">
      <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-200">
        Showing {start + 1}–{Math.min(start + itemsPerPage, totalItems)} of {totalItems}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={safePage === 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          className="px-3 py-1 rounded-full text-xs font-semibold border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-gray-700 dark:text-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          ← Prev
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const pageNum = idx + 1;
          return (
            <button
              key={pageNum}
              type="button"
              onClick={() => onPageChange(pageNum)}
              className={`w-7 h-7 rounded-full text-xs font-bold transition cursor-pointer ${
                safePage === pageNum
                  ? "bg-lime-600 dark:bg-yellow-400 text-white dark:text-gray-900 shadow"
                  : "bg-white dark:bg-black text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-800 hover:border-lime-500"
              }`}
            >
              {pageNum}
            </button>
          );
        })}

        <button
          type="button"
          disabled={safePage === totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          className="px-3 py-1 rounded-full text-xs font-semibold border border-gray-300 dark:border-gray-700 bg-white dark:bg-black text-gray-700 dark:text-gray-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          Next →
        </button>
      </div>
    </div>
  );
};

export default Pagination;
