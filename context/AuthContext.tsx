'use client'
import { API } from '@/services/api.services';
import { ApiResponse } from '@/types/apiResponseTypes';
import { UserResponse } from '@/types/userContextType';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

interface AuthContextType {
    user: UserResponse | null;
    token: string | null;
    globalLoading: boolean;
    globalError: string | null;
    login: (email_or_code: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserResponse | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [globalLoading, setGlobalLoading] = useState<boolean>(true);
    const [globalError, setGlobalError] = useState<string | null>(null);


    const login = async (email_or_code: string, password: string) => {
        setGlobalError(null);
        setGlobalLoading(true);
        try {
            const response = await API.post<ApiResponse<{
                access_token: string;
                token_type: string;
                user: UserResponse;
            }>>('/auth/login', {
                email_or_code,
                password
            });

            if (response.success) {
                const { access_token, user: userData } = response.data;

                if (typeof window !== 'undefined') {
                    localStorage.setItem('token', access_token);
                    localStorage.setItem('user', JSON.stringify(userData));
                }

                setUser(userData);
                setToken(access_token);

                if (typeof window !== 'undefined') {
                    window.location.href = '/dashboard';
                }
            } else {
                setGlobalError(response.message || 'Login failed');
            }
        } catch (error: unknown) {
            setGlobalError('An unexpected error occurred during login');
        } finally {
            setGlobalLoading(false);
        }
    };

    const logout = useCallback(() => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
        }
        setUser(null);
        setToken(null);
        if (typeof window !== 'undefined') {
            window.location.href = '/login';
        }
    }, []);


    // Initialize Auth state from localStorage on mount
    useEffect(() => {
        const initializeAuth = async () => {
            const storedToken = localStorage.getItem('token');
            const storedUser = localStorage.getItem('user');

            if (storedToken && storedUser) {
                try {
                    const parsedUser = JSON.parse(storedUser) as UserResponse;
                    setToken(storedToken);
                    setUser(parsedUser);
                } catch (error: unknown) {
                    console.error('Failed to parse cached auth state:', error);
                    logout();
                }
            }
        };
        initializeAuth();
    }, []);

    return (
        <AuthContext.Provider value={{ user, token, globalLoading, globalError, login, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export default AuthContext;