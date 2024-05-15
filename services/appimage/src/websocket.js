// require('dotenv').config();
const { User } = require('./models');

const WebSocket = require('ws');

/**
 * Sets up a WebSocket connection and handles incoming messages.
 * @param {string} uuid - The UUID of the user.
 * @param {Electron.BrowserWindow} mainWindow - The main window of the application.
 * @returns {WebSocket} The WebSocket instance.
 */
function setupWebSocket(uuid, mainWindow) {
    // const ws = new WebSocket(process.env.WS_URL);
    const ws = new WebSocket('ws://localhost:8000/api/ws');

    ws.on('open', () => {
        console.log('Connected to WebSocket server');
        ws.send(uuid)
    })

    ws.on('message', async (data) => {
        try {
            const message = JSON.parse(data);

            switch (message.msg_type) {
                case 'status':
                    let listUser = []
                    message.status.forEach(element => {
                        if (element.uuid != uuid) {
                            listUser.push(new User(element.username, element.uuid, element.online))
                        }
                    })
                    mainWindow.webContents.send('status', listUser);
                    break;
                case 'chat':
                    mainWindow.webContents.send('chat', message);
                    break;
                case 'history':
                    mainWindow.webContents.send('history', message);
                    break;
                case 'notification':
                    mainWindow.webContents.send('notification', message);
                    break;
                case 'typing':
                    mainWindow.webContents.send('typing', message);
                    break;
                default:
                    console.log('Unknown message type from WebSocket server:', message);
                    break;
            }
        } catch (error) {
            console.error('Error parsing message from WebSocket server:', error);
        }
    })
    return ws
}

module.exports = {
    setupWebSocket,
}

