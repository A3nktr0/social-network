// require('dotenv').config();
const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('node:path');
const Store = require('electron-store');
const store = new Store();
const { setupWebSocket } = require('./websocket');
const { handleLogin, handleLogout } = require('./auth');
const { Message } = require('./models');

//#region App window setup
// Handle creating/removing shortcuts on Windows when installing/uninstalling.
if (require('electron-squirrel-startup')) {
  app.quit();
}

let mainWindow;
let ws;
const createWindow = async () => {

  if (mainWindow) {
    mainWindow.close();
  }

  // Create the browser window.
  mainWindow = new BrowserWindow({
    width: 1000,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
    },
  });
  await check()
  // and load the index.html of the app.
  // mainWindow.loadFile(path.join(__dirname, 'index.html'));
  if (store.get('isLoggedIn')) {
    mainWindow.loadFile(path.join(__dirname, 'index.html'));
    mainWindow.webContents.on('did-finish-load', () => {
      const user = store.get('user').uuid;
      ws = setupWebSocket(user, mainWindow);
    })

  } else {
    mainWindow.loadFile(path.join(__dirname, 'login.html'));
  }


  // Open the DevTools.
  // mainWindow.webContents.openDevTools();
};

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.whenReady().then(() => {
  createWindow();
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  app.on('activate', () => {

    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
//#endregion

// In this file you can include the rest of your app's specific main process
// code. You can also put them in separate files and import them here.

//#region IPC events
//Authentication IPC
ipcMain.on('openSignupWindow', () =>
  shell.openExternal('http://localhost:8000/register') // Not working on WSL with xdg-open
);
ipcMain.on('login', (event, data) => handleLogin(store, createWindow)(event, data));
ipcMain.on('logout', (event) => handleLogout(store, createWindow)(event, ws));

//Websocket IPC
ipcMain.on('chat', (event, data) => {
  const message = new Message('chat', data.message, data.user, 'user', store.get('user').uuid, store.get('user').name);
  const notification = new Message('notification', data.message, data.user, 'user', store.get('user').uuid, store.get('user').name);
  ws.send(JSON.stringify(notification));
  ws.send(JSON.stringify(message));
})
ipcMain.on('getChat', (event, data) => {
  const message = new Message('history', "", data.user, 'user', store.get('user').uuid, "");
  ws.send(JSON.stringify(message));
})
ipcMain.on('typing', (event, data) => {
  const message = new Message('typing', "", data.user, 'user', store.get('user').uuid, "");
  ws.send(JSON.stringify(message));
})

//Network IPC
//#endregion

//#region Check session
const check = async () => {
  if (!store.get('user')) {
    store.set('isLoggedIn', false);
    return;
  } else {

    const user = store.get('user').uuid;
    try {
      const response = await fetch(`http://localhost:8000/api/check-session`, {
      // const response = await fetch(`${process.env.API_URL}/check-session`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 'user': user }),
      });
      const data = await response.json();
      store.set('isLoggedIn', !data.is_expired)
    } catch (error) {
      store.set('isLoggedIn', false);
    }
  }
}
//#endregion