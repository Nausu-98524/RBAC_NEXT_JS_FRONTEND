'use client'
import React from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

export default function NotFound() {
    const { user } = useAuth()
    return (
        <div className='w-full  bg-white'>



            <div className="w-full max-w-7xl mx-auto  min-h-screen p-10 text-center">
                {/* Brand Logo */}
                <div className="mb-8 flex justify-center">
                    <img
                        src="/images/Roinet-logo.svg"
                        alt="Roinet Logo"
                        className="h-12 object-contain"
                    />
                </div>

                {/* Main 404 Visual */}
                <div className="relative mb-6 flex justify-center">
                    <h1 className="text-8xl font-black tracking-widest text-slate-200 select-none animate-pulse">
                        404
                    </h1>
                    <span className="absolute bottom-2 text-xl font-bold text-primary">
                        PAGE NOT FOUND
                    </span>
                </div>

                {/* Explanation */}
                <h3 className="text-lg font-bold text-slate-800">
                    Oops! You've drifted off course
                </h3>
                <p className="mt-3 text-sm text-slate-500 leading-relaxed">
                    The page you are looking for doesn't exist, has been removed, or is temporarily unavailable. Let's get you back on track.
                </p>

                {/* Navigation CTA */}
                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                    {
                        user ?
                            <Link
                                href="/dashboard"
                                className="inline-flex items-center justify-center rounded-lg bg-primary py-2.5 px-6 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-secondary focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                Go to Dashboard
                            </Link>
                            :
                            <Link
                                href="/login"
                                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white py-2.5 px-6 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                Go to Login Page
                            </Link>
                    }
                </div>
            </div>
        </div>

    );
}
