export interface ApiResponse<T = any> {
    success: boolean;
    message: string;
    data: T;
    meta: any | null;
    errors: any | null;
}
