'use client'
import { API } from '@/services/api.services';
import { ApiResponse } from '@/types/apiResponseTypes';
import { UserResponse } from '@/types/userContextType';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'

export interface NavPage {
    id: number;
    name: string;
    route_path: string;
    sequence: number;
}

export interface NavItem {
    folder: string;
    icon: string;
    sequence: number;
    pages: NavPage[];
}

export interface PermissionItem {
    page_id: number;
    page_name: string;
    folder_name: string;
    can_view: boolean;
    can_add: boolean;
    can_edit: boolean;
    can_delete: boolean;
}

interface AuthContextType {
    user: UserResponse | null;
    token: string | null;
    globalLoading: boolean;
    globalError: string | null;
    login: (email_or_code: string, password: string) => Promise<void>;
    logout: () => void;
    navItems: NavItem[];
    navLoading: boolean;
    refreshNavigation: () => Promise<void>;
    permissions: PermissionItem[];
    getPagePermissions: (routePath: string) => {
        can_view: boolean;
        can_add: boolean;
        can_edit: boolean;
        can_delete: boolean;
    };
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserResponse | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [globalLoading, setGlobalLoading] = useState<boolean>(true);
    const [globalError, setGlobalError] = useState<string | null>(null);
    const [navItems, setNavItems] = useState<NavItem[]>([]);
    const [navLoading, setNavLoading] = useState<boolean>(true);
    const [permissions, setPermissions] = useState<PermissionItem[]>([]);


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
        const initializeAuth = () => {
            try {
                const storedToken = localStorage.getItem('token');
                const storedUser = localStorage.getItem('user');

                if (storedToken && storedUser) {
                    const parsedUser = JSON.parse(storedUser) as UserResponse;
                    setToken(storedToken);
                    setUser(parsedUser);
                }
            } catch (error: unknown) {
                console.error('Failed to parse cached auth state:', error);
                logout();
            } finally {
                setGlobalLoading(false);
            }
        };
        initializeAuth();
    }, [logout]);

    const refreshNavigation = useCallback(async () => {
        setNavLoading(true);
        try {
            const response = await API.get<ApiResponse<any[]>>('/navigation/get-navigations');
            if (response.success && response.data) {
                const mapped = response.data.map(item => ({
                    folder: item.name,
                    icon: item.icon || 'SettingOutlined',
                    sequence: item.sequence,
                    pages: (item.pages || []).map((p: any) => ({
                        id: p.id,
                        name: p.name,
                        route_path: p.route_path,
                        sequence: p.sequence
                    }))
                }));
                setNavItems(mapped);
            }
        } catch (err) {
            console.error('Failed to load dynamic sidebar menu:', err);
        } finally {
            setNavLoading(false);
        }
    }, []);

    const fetchPermissions = useCallback(async (userId: number) => {
        try {
            const response = await API.get<ApiResponse<PermissionItem[]>>(`/permissions/get-user-permission/${userId}`);
            if (response.success && response.data) {
                setPermissions(response.data);
            }
        } catch (err) {
            console.error('Failed to load user permissions override matrix:', err);
        }
    }, []);

    useEffect(() => {
        if (user) {
            refreshNavigation();
            fetchPermissions(user.id);
        } else {
            setNavItems([]);
            setNavLoading(false);
            setPermissions([]);
        }
    }, [user, refreshNavigation, fetchPermissions]);

    const getPagePermissions = useCallback((routePath: string) => {
        const isAdmin = user?.group_name?.toLowerCase() === 'admin';
        if (isAdmin) {
            return { can_view: true, can_add: true, can_edit: true, can_delete: true };
        }

        let pageId: number | null = null;
        for (const folder of navItems) {
            const page = folder.pages?.find(p => p.route_path === routePath);
            if (page) {
                pageId = page.id;
                break;
            }
        }

        if (pageId !== null) {
            const perm = permissions.find(p => p.page_id === pageId);
            if (perm) {
                return {
                    can_view: perm.can_view,
                    can_add: perm.can_add,
                    can_edit: perm.can_edit,
                    can_delete: perm.can_delete,
                };
            }
        }

        const canView = navItems.some(folder =>
            folder.pages?.some(p => p.route_path === routePath)
        );

        return {
            can_view: canView,
            can_add: false,
            can_edit: false,
            can_delete: false,
        };
    }, [user, navItems, permissions]);

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                globalLoading,
                globalError,
                login,
                logout,
                navItems,
                navLoading,
                refreshNavigation,
                permissions,
                getPagePermissions
            }}
        >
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