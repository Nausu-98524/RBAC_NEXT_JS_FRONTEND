


export interface UserResponse {
    id: number;
    user_code: string;
    username: string;
    email: string;
    group_id: number;
    group_name: string | null;
    date_of_joining: string | null;
    mobile_no: string | null;
    address: string | null;
    pin_code: string | null;
    city: string | null;
    is_active: boolean;
    created_at: string;
    updated_at: string;
}

