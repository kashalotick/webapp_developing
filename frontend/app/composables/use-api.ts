import type {AccessTokenRead, UserPost} from "~/types";

export interface ErrorSchema {
    code: string
    message: string
}

interface ApiResponse<T> {
    raw: Response
    data?: T
    error?: ErrorSchema
}
export const useApi = () => {
    const baseURL = 'http://127.0.0.1:8000/api'
    const toApiUrl = (path: string) => `${baseURL}${path}`;

    const {saveToken, clearToken, getToken, isAuthorized} = useToken();


    const request = async <T>(method: string, path: string, body?: any): Promise<ApiResponse<T>> => {
        const token = getToken();
        const response = await fetch(toApiUrl(path), {
            method,
            headers: {
                'Content-Type': 'application/json',
                ...(token && { Authorization: `Bearer ${token}` }),
            },
            body: body ? JSON.stringify(body) : undefined
        });
        if (response.status === 401) {
            clearToken();
        }
        const data = await response.json();
        return {
            raw: response,
            data: !!data ? data : undefined,
            error: response.ok ? undefined : data,
        };
    }


    const login = async (data: UserPost) => {
        const response = await request<AccessTokenRead>('POST', '/auth/login', data);
        if (response.raw.ok && response.data) {
            saveToken(response.data.token);
        }
        return response
    }
    const register = async (data: UserPost) => {
        const response = await request<AccessTokenRead>('POST', '/auth/register', data);
        if (response.raw.ok && response.data) {
            saveToken(response.data.token);
        }
        return response
    }
    const me = async () => {
        const response = await request<undefined>('GET', '/auth/me');
    }


    return {
        auth: {
            login,
            register,
            me,
        }
    }
}