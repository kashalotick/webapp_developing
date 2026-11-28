export const useToken = () => {
    const tokenState: Ref<null | string> = useState('token', () => null);

    const getToken = () => {
        if (!tokenState.value) {
            tokenState.value = localStorage.getItem('token')
        }
        return tokenState.value;
    }
    const saveToken = (token: string) => {
        localStorage.setItem('token', token);
        tokenState.value = token;
    }
    const clearToken = () => {
        localStorage.removeItem('token');
        tokenState.value = null;
    }
    const isAuthorized = computed(() => !!tokenState.value);

    return {
        getToken,
        saveToken,
        clearToken,
        isAuthorized
    }
}