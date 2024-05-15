// See the Electron documentation for details on how to use preload scripts:
// https://www.electronjs.org/docs/latest/tutorial/process-model#preload-scripts

/**
 * This file serves as the preload script for the Electron renderer process.
 * It provides a bridge between the renderer process and the main process,
 * allowing secure communication and access to Electron APIs.
 */
const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('Electron', {

    openSignupWindow: () => {
        ipcRenderer.send('openSignupWindow');
    },

    login: (email, password) => {
        ipcRenderer.send('login', {email, password});
    },
    logout: () => {
        ipcRenderer.send('logout');
    },
    on: (channel, func) => {
        ipcRenderer.on(channel, (event, ...args) => func(...args));
    },
    sendChat: (user, message) => {
        ipcRenderer.send('chat', {user, message});
    },
    getChat: (user) => {
        ipcRenderer.send('getChat', {user});
    },
    sendTyping: (user) => {
        ipcRenderer.send('typing', {user});
    }
})


