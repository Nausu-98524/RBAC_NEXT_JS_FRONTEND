'use client'
import { setFocus } from '@/components/common/commonValidation';
import { useAuth } from '@/context/AuthContext';
import { LoginType } from '@/types/login';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react'
import toast from 'react-hot-toast';
import { FaRegEye, FaRegEyeSlash } from 'react-icons/fa';

const Login = () => {
    const { login, user } = useAuth();
    const router = useRouter()
    const [formData, setFormData] = useState<LoginType>({
        email_or_code: "",
        password: ""
    });
    const [showPassword, setShowPassword] = useState<boolean>(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.email_or_code.trim()) {
            toast.error('Please enter username, email or user code');
            setFocus('email_or_code');
            return;
        }
        if (!formData.password) {
            toast.error('Please enter password');
            setFocus('password');
            return;
        }
        await login(formData.email_or_code, formData.password);
    }

    useEffect(() => {
        if (user) {
            router.replace('/dashboard');
        }
    }, [user, router]);

    if (user) {
        return null;
    }

    return (
        <div className="flex min-h-dvh w-full overflow-y-auto">
            {/* Left Section: Information Panel */}
            <div className="hidden flex-1 items-center justify-center bg-soft p-8 lg:flex">
                <div className="max-w-md">
                    <div className="mb-8">
                        <img
                            alt="roinet_logo"
                            loading="lazy"
                            width={146}
                            height={66}
                            src="/images/Roinet-logo.svg"
                        />
                    </div>
                    <h2 className="mb-4 text-3xl font-bold text-gray-900">
                        Welcome to ROINET Admin Portal
                    </h2>
                    <p className="mb-6 text-lg text-gray-600">
                        Manage leads, track applications, and oversee your loan management system with ease.
                    </p>
                    <div className="space-y-4">
                        {/* Feature 1 */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                                <svg
                                    className="h-5 w-5 text-blue-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h3 className="mb-1 font-semibold text-gray-900">Lead Management</h3>
                                <p className="text-sm text-gray-600">
                                    View and manage all loan applications and leads in one place
                                </p>
                            </div>
                        </div>

                        {/* Feature 2 */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                                <svg
                                    className="h-5 w-5 text-blue-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h3 className="mb-1 font-semibold text-gray-900">User Assignment</h3>
                                <p className="text-sm text-gray-600">
                                    Assign leads to partners and track their progress efficiently
                                </p>
                            </div>
                        </div>

                        {/* Feature 3 */}
                        <div className="flex items-start gap-3">
                            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100">
                                <svg
                                    className="h-5 w-5 text-blue-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                                    />
                                </svg>
                            </div>
                            <div>
                                <h3 className="mb-1 font-semibold text-gray-900">Analytics & Reports</h3>
                                <p className="text-sm text-gray-600">
                                    Get insights into your business performance with detailed analytics
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Section: Login Form */}
            <div className="flex flex-1 items-center justify-center bg-white p-4">
                <div className="w-full rounded-2xl bg-white px-6 sm:max-w-129.25 sm:px-10">
                    <div>
                        {/* Logo for mobile screens */}
                        <div className="mt-2 mb-4 lg:hidden">
                            <img
                                alt="roinet_logo"
                                loading="lazy"
                                width={146}
                                height={66}
                                src="/images/Roinet-logo.svg"
                            />
                        </div>
                        <div className="mb-6 sm:mb-8">
                            <h4 className="text-3xl font-semibold text-gray-900">Sign In to your Account</h4>
                            <p className="mt-2 text-sm text-gray-500">Welcome back! Please enter your details</p>
                        </div>

                        <form className="space-y-4 sm:space-y-6">
                            {/* Email Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Email Address</label>
                                <input
                                    id='email_or_code'
                                    placeholder="Enter your code or email"
                                    value={formData.email_or_code}
                                    onChange={(e) => setFormData({ ...formData, email_or_code: e.target.value })}
                                    className="w-full rounded-lg border border-[#D1D5DB] bg-[#F5F6FA] py-3 px-4 focus:border-blue-500 focus:outline-none focus:ring focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                                />
                            </div>

                            {/* Password Input */}
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">Password</label>
                                <div className="relative">
                                    <input
                                        id='password'
                                        placeholder="••••••••"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                        className="w-full rounded-lg border border-[#D1D5DB] bg-[#F5F6FA] py-3 px-4 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                                    >
                                        {showPassword ? <FaRegEyeSlash /> : <FaRegEye />}
                                    </button>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <button
                                onClick={handleLogin}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3 text-base font-medium text-white transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                            >
                                Sign In
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Login