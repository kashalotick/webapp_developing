async function login() {
    const response = await fetch('/login', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            login: document.querySelector('input#login').value,
            password: document.querySelector('input#password').value
        })
    });

    if (response.ok) {
        const data = await response.json();
        saveToken(data.token)
        window.location.href = '/';
    }
}

async function register() {
    const response = await fetch('/register', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            login: document.querySelector('input#login').value,
            password: document.querySelector('input#password').value
        })
    })
    if (response.ok) {
        const data = await response.json();
        saveToken(data.token)
        window.location.href = '/';
    } else if (response.status === 401) {
        clearToken();
    }
}

function ensureAuth(callback) {
    if (getToken()) {
        callback();
    } else {
        window.location.href = '/login';
    }
}

function isAuthorized() {
    return !!getToken();
}
function saveToken(token) {
    localStorage.setItem('token', token);
}
function getToken() {
    return localStorage.getItem('token');
}
function clearToken() {
    return localStorage.removeItem('token');
}

function bearerHeaders() {
    return {
        'Authorization': `Bearer ${getToken()}`
    }
}

async function me() {
    const response = await fetch('/me', {
        headers: bearerHeaders()
    });
    if (response.status === 401) {
        clearToken();
    } else {

    }
    const data = await response.json();
    console.log(data);
}
