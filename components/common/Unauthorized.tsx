import React from 'react';
import { FiLock } from 'react-icons/fi';
import Link from 'next/link';

const Unauthorized = () => {
    return (
        <div className="flex flex-1 flex-col items-center justify-center">
            <div className="w-full  rounded-xl border border-slate-200/80 bg-white p-8 text-center transition-all duration-300 hover:shadow-xl">
                {/* Visual Icon Header with Red/Amber warning colors */}
                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50 text-red-500 border border-red-100 shadow-inner animate-bounce">
                    <FiLock size={36} />
                </div>

                {/* Heading */}
                <h2 className="text-2xl font-bold tracking-tight text-slate-800">
                    Access Denied
                </h2>

                {/* Subtext explanation */}
                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                    You do not possess the view privileges for this module. Please contact your system administrator to request access.
                </p>

                {/* Back button */}
                <div className="mt-8 border-t border-slate-100 pt-6 w-fit mx-auto">
                    <Link
                        href="/dashboard"
                        className="inline-flex w-full justify-center items-center rounded-lg bg-primary py-2.5 px-4 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Unauthorized;
