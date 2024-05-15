// require('dotenv').config();

//#region Login
function handleLogin(store, createWindow) {
    return async (event, data) => {
        try {
            const res = await fetch(`http://localhost:8000/api/login`, {
            // const res = await fetch(`${process.env.API_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (res.ok) {
                const responseData = await res.json();
                console.log(responseData);
                if (responseData) {
                    // If the login was successful, save the user's information and update the window
                    store.set('isLoggedIn', true);
                    store.set('user', responseData);
                    createWindow();
                } else {
                    // If the login was not successful, send an error message to the renderer process
                    event.reply('login-error', 'Login failed. Please try again.');
                }
            } else {
                if (res.status === 404) {
                    event.reply('login-error', 'User not found. Please try again');
                }
                event.reply('login-error', 'Invalid email or password.');
            }
        } catch (error) {
            console.log(error);
            event.reply('login-error', error.message);
        }
    }
}
//#endregion

//#region Logout
function handleLogout(store, createWindow) {
    return (event, ws) => {
        store.set('isLoggedIn', false);
        store.delete('user');
        ws.close();
        createWindow();
    }
}
//#endregion

module.exports = { handleLogin, handleLogout };