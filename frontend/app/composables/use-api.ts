import type {
    AccessTokenRead,
    DriverCreate,
    DriverRead, DriverReadShort,
    DriverUpdate,
    RaceCreate,
    RaceRead, RaceReadShort,
    RaceUpdate, RatingDelta,
    UserPost
} from "~/types";

export interface ErrorSchema {
    code: string
    message: string
}

export interface ApiResponse<T> {
    raw: Response
    data?: T
    error?: ErrorSchema
}

const requestProcessing = ref(0);
const isRequestProcessing = computed(() => requestProcessing.value > 0);
export const useApi = () => {
    const baseURL = 'http://127.0.0.1:8000/api'
    const toApiUrl = (path: string) => `${baseURL}${path}`;

    const {saveToken, clearToken, getToken, isAuthorized} = useToken();

    const request = async <T>(
        method: string,
        path: string,
        options: {
            body?: any,
            query?: Record<string, string | number | boolean | undefined | null>
        } = {}
    ): Promise<ApiResponse<T>> => {
        try {
            const url = new URL(toApiUrl(path), window.location.origin);
            if (options.query) {
                Object.entries(options.query).forEach(([key, value]) => {
                    if (value !== undefined && value !== null && value !== '') {
                        url.searchParams.append(key, String(value));
                    }
                });
            }
            requestProcessing.value++
            const token = getToken();
            const response = await fetch(url.toString(), {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...(token && {Authorization: `Bearer ${token}`}),
                },
                body: options.body ? JSON.stringify(options.body) : undefined,
            });
            if (response.status === 401) {
                clearToken();
            }
            const text = await response.text();
            const data = text ? JSON.parse(text) : undefined;
            return {
                raw: response,
                data: data,
                error: response.ok ? undefined : data,
            };
        } finally {
            requestProcessing.value--
        }
    }


    // auth
    const login = async (data: UserPost) => {
        const response = await request<AccessTokenRead>('POST', '/auth/login', {body: data});
        if (response.raw.ok && response.data) {
            saveToken(response.data.token);
        }
        return response
    }
    const register = async (data: UserPost) => {
        const response = await request<AccessTokenRead>('POST', '/auth/register', {body: data});
        if (response.raw.ok && response.data) {
            saveToken(response.data.token);
        }
        return response
    }
    const me = async () => {
        const response = await request<undefined>('GET', '/auth/me');
    }


    // drivers
    const getDrivers = async (page: number) => {
        return await request<DriverRead[]>('GET', '/drivers', {
            query: {
                page: page,
            },
        })
    }

    const get = async (id: number) => {
        return await request<DriverRead>('GET', `/drivers/${id}`)
    }

    const getRacesForDriver = async (driverId: number, page: number) => {
        return await request<RaceRead[]>('GET', `/drivers/${driverId}/races`, {
            query: {
                page: page,
            },
        })
    }

    const getRacesUnregisteredForDriver = async (driverId: number) => {
        return await request<RaceReadShort[]>('GET', `/drivers/${driverId}/races/unregistered`, {})
    }

    const postDriver = async (data: DriverCreate) => {
        return await request<DriverRead>('POST', '/drivers', {body: data})
    }
    const patchDriver = async (id: number, data: DriverUpdate) => {
        return await request<DriverRead>('PATCH', `/drivers/${id}`, {body: data})
    }
    const deleteDriver = async (id: number) => {
        return await request<DriverRead>('DELETE', `/drivers/${id}`)
    }

    const addPoints = async (driverId: number, data: RatingDelta) => {
        return await request<DriverRead>('POST', `/drivers/${driverId}/rating/change`, {body: data})
    }


    // races
    const getRaces = async (page: number) => {
        return await request<RaceRead[]>('GET', '/races', {
            query: {
                page: page,
            },
        })
    }
    const postRace = async (data: RaceCreate) => {
        return await request<RaceRead>('POST', '/races', {body: data})
    }
    const getRace = async (id: number) => {
        return await request<RaceRead>('GET', `/races/${id}`)
    }
    const getDriversForRace = async (raceId: number, page: number) => {
        return await request<DriverRead[]>('GET', `/races/${raceId}/drivers`, {
            query: {
                page: page,
            },
        })
    }
    const getDriversUnregisteredForRace = async (raceId: number) => {
        return await request<DriverReadShort[]>('GET', `/races/${raceId}/drivers/unregistered`, {})
    }

    const patchRace = async (id: number, data: RaceUpdate) => {
        return await request<RaceRead>('PATCH', `/races/${id}`, {body: data})
    }
    const deleteRace = async (id: number) => {
        return await request<RaceRead>('DELETE', `/races/${id}`)
    }

    const registerForRace = async (raceId: number, driverId: number) => {
        return await request<RaceRead>('POST', `/races/${raceId}/drivers/${driverId}`)
    }
    const unregisterFromRace = async (raceId: number, driverId: number) => {
        return await request<RaceRead>('DELETE', `/races/${raceId}/drivers/${driverId}`)
    }

    return {
        isRequestProcessing,
        auth: {
            login,
            register,
            me,
        },
        drivers: {
            getAllByPage: getDrivers,
            get,
            getRacesForDriver,
            patch: patchDriver,
            delete: deleteDriver,
            post: postDriver,
            getRacesUnregisteredForDriver,
            addPoints,
        },
        races: {
            getAllByPage: getRaces,
            get: getRace,
            getDriversForRace,
            patch: patchRace,
            delete: deleteRace,
            registerForRace,
            unregisterFromRace,
            post: postRace,
            getDriversUnregisteredForRace,
        },
    }
}