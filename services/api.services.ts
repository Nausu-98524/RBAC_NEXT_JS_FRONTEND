const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api/v1';

class ApiClient {
    private getToken(): string | null {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('token');
        }
        return null;
    }

    private getHeaders(contentType: string | null = 'application/json'): HeadersInit {
        const headers: Record<string, string> = {};
        if (contentType) {
            headers['Content-Type'] = contentType;
        }
        const token = this.getToken();
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }
        return headers;
    }

    private async handleResponse<T>(response: Response): Promise<T> {
        if (response.status === 401) {
            if (typeof window !== 'undefined') {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
            throw new Error('Session expired. Please login again.');
        }

        if (!response.ok) {
            let errorMessage = 'An error occurred';
            try {
                const errorData = await response.json();
                errorMessage = errorData.detail || errorData.message || errorMessage;
            } catch {
                errorMessage = response.statusText || errorMessage;
            }
            throw new Error(errorMessage);
        }

        // For file download responses (e.g. CSV)
        const contentType = response.headers.get('content-type');
        if (contentType && contentType.includes('text/csv')) {
            return response as unknown as T;
        }

        try {
            return await response.json();
        } catch {
            return {} as T;
        }
    }

    public buildUrl(path: string, params?: Record<string, string | number | boolean | null | undefined>): string {
        const url = new URL(`${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`);
        if (params) {
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    url.searchParams.append(key, String(value));
                }
            });
        }
        return url.toString();
    }

    public async get<T>(path: string, params?: Record<string, string | number | boolean | null | undefined>): Promise<T> {
        const url = this.buildUrl(path, params);
        const response = await fetch(url, {
            method: 'GET',
            headers: this.getHeaders(null),
        });
        return this.handleResponse<T>(response);
    }

    public async post<T>(path: string, body?: any): Promise<T> {
        const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
        const response = await fetch(url, {
            method: 'POST',
            headers: this.getHeaders('application/json'),
            body: body ? JSON.stringify(body) : undefined,
        });
        return this.handleResponse<T>(response);
    }

    public async put<T>(path: string, body?: any): Promise<T> {
        const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
        const response = await fetch(url, {
            method: 'PUT',
            headers: this.getHeaders('application/json'),
            body: body ? JSON.stringify(body) : undefined,
        });
        return this.handleResponse<T>(response);
    }

    public async delete<T>(path: string): Promise<T> {
        const url = `${BASE_URL}${path.startsWith('/') ? path : `/${path}`}`;
        const response = await fetch(url, {
            method: 'DELETE',
            headers: this.getHeaders(null),
        });
        return this.handleResponse<T>(response);
    }

    public async downloadCsv(path: string, filename: string, params?: Record<string, string | number | boolean | null | undefined>): Promise<void> {
        const url = this.buildUrl(path, params);
        const token = this.getToken();
        const headers: Record<string, string> = {};
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const response = await fetch(url, {
            method: 'GET',
            headers,
        });

        if (!response.ok) {
            throw new Error(`CSV Export failed: ${response.statusText}`);
        }

        const blob = await response.blob();
        const downloadUrl = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        link.parentNode?.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
    }
}

export const API = new ApiClient();
