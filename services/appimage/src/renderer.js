import { emojis } from './emojis.js';
const logoutButton = document.getElementById('logout-button');
const userList = document.getElementById('users-list');
const chat = document.getElementById('chat');
let target = null;

//#region Logout
logoutButton.addEventListener('click', () => {
    window.Electron.logout();
});
//#endregion

//#region IPC events
window.Electron.on('status', (listUser) => {
    if (navigator.onLine) {
        userList.innerHTML = '';
        listUser.forEach(user => {
            const userElement = createUserElement(user);
            userList.appendChild(userElement);
        });
    }
});

window.Electron.on('chat', (data) => {
    if (navigator.onLine) {
        if (target && data.sender_name === target.username || data.target === target.uuid) {
            const chatMessages = document.getElementById('chat-messages');
            const message = createChatMessage(data, target);
            chatMessages.appendChild(message);
            message.scrollIntoView();
        }
    }
});

window.Electron.on('history', (data) => {
    const chatMessages = document.getElementById('chat-messages');
    chatMessages.innerHTML = '';
    data.tab_message.forEach(messageData => {
        const message = createChatMessage(messageData);
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    });
});

window.Electron.on('typing', (data) => {
    if (navigator.onLine) {
        if (target && data.sender_name === target.username) {
            const typingIndicator = document.getElementById('typing-indicator');
            typingIndicator.textContent = `${data.sender_name} is typing...`;
            setTimeout(() => {
                typingIndicator.textContent = '';
            }, 2000);
        }
    }
})

window.Electron.on('notification', (data) => {
    if (navigator.onLine) {
        const user = document.getElementById(data.sender_name);
        const existingNotification = document.getElementById(`notification-${data.sender_name}`);

        if (!existingNotification) {
            const notification = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
            notification.id = `notification-${data.sender_name}`
            notification.classList.add('notifications');
            notification.setAttribute('width', '10');
            notification.setAttribute('height', '10');
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', '5');
            circle.setAttribute('cy', '5');
            circle.setAttribute('r', '5');
            circle.setAttribute('fill', 'red');
            notification.appendChild(circle);
            user.appendChild(notification);
        }
    }
});
//#endregion


/**
 * Creates a user element with the provided user data.
 *
 * @param {Object} user - The user object containing user data.
 * @returns {HTMLElement} - The created user element.
 */
function createUserElement(user) {
    const userElement = document.createElement('div');
    userElement.classList.add('user');
    userElement.id = user.username;

    const statusIndicator = createStatusIndicator(user.online);
    userElement.appendChild(statusIndicator);

    const usernameText = document.createElement('span');
    usernameText.textContent = user.username;
    usernameText.classList.add('username');
    userElement.appendChild(usernameText);

    userElement.addEventListener('click', () => {
        handleUserClick(user);
    });

    return userElement;
}

/**
 * Creates a status indicator SVG element.
 * @param {boolean} isOnline - Indicates whether the status is online or offline.
 * @returns {SVGElement} - The created SVG element.
 */
function createStatusIndicator(isOnline) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '10');
    svg.setAttribute('height', '10');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '5');
    circle.setAttribute('cy', '5');
    circle.setAttribute('r', '5');
    circle.setAttribute('fill', isOnline ? 'purple' : 'gray');
    svg.appendChild(circle);

    return svg;
}

/**
 * Handles the user click event.
 * 
 * @param {Object} user - The user object.
 */
function handleUserClick(user) {
    target = user

    removeNotification(user.username)

    chat.innerHTML = '';
    const title = document.createElement('h5');
    title.classList.add('title');
    title.textContent = `${user.username}`;
    chat.appendChild(title);
    const messages = document.createElement('div');
    messages.id = 'chat-messages';
    chat.appendChild(messages);
    const typingIndicator = document.createElement('div');
    typingIndicator.id = 'typing-indicator';
    chat.appendChild(typingIndicator);

    const form = createChatForm(user);
    chat.appendChild(form);
    createInput(user);

    window.Electron.getChat(user.uuid);
}

/**
 * Creates a chat message element based on the provided data.
 * @param {Object} data - The data object containing the message details.
 * @param {string} data.sender - The UUID of the message sender.
 * @param {string} data.sender_name - The name of the message sender.
 * @param {string} data.date - The date of the message.
 * @param {string} data.content - The content of the message.
 * @returns {HTMLElement} - The created chat message element.
 */
function createChatMessage(data) {
    const message = document.createElement('div');
    message.classList.add('message');
    if (data.sender !== target.uuid) {
        message.classList.add('you');
    }
    const info = document.createElement('div');
    info.classList.add('info');
    const sender = document.createElement('span');
    sender.textContent = data.sender_name;
    sender.classList.add('sender');
    info.appendChild(sender);
    const date = document.createElement('span');
    date.textContent = data.date;
    date.classList.add('date');
    info.appendChild(date);
    message.appendChild(info);
    const content = document.createElement('p');
    content.textContent = data.content;
    content.classList.add('content');
    message.appendChild(content);
    return message;
}


/**
 * Creates a chat form element.
 * 
 * @param {Object} user - The user object.
 * @param {string} user.username - The username of the user.
 * @param {string} user.uuid - The UUID of the user.
 * @returns {HTMLFormElement} The created chat form element.
 */
function createChatForm(user) {
    const form = document.createElement('form');
    form.id = 'chat-form';

    const inputdiv = document.createElement('div');
    inputdiv.id = 'input-div';

    form.appendChild(inputdiv);


    //#region Form event listeners


    //#endregion
    return form;
}

function createInput(user) {
    const form = document.getElementById('chat-form');
    const inputdiv = document.getElementById('input-div');
    if (!user) return
    inputdiv.innerHTML = '';
    const emojiButton = document.createElement('div');
    emojiButton.textContent = '😀';
    emojiButton.id = 'emoji-btn';
    inputdiv.appendChild(emojiButton);

    const input = document.createElement('input');
    input.id = 'message-input';
    input.type = 'text';
    inputdiv.appendChild(input);

    const sendButton = document.createElement('input');
    sendButton.type = 'submit';
    sendButton.value = 'Send';
    sendButton.id = 'input-btn';
    inputdiv.appendChild(sendButton);

    const emojiDiv = document.createElement('div');
    emojiDiv.id = 'emoji-div';
    emojiDiv.style.display = 'none';

    emojiDiv.innerHTML = `
        ${emojis.map(emoji => `<span class="emoji">${emoji}</span>`).join('')}
        `

    form.appendChild(emojiDiv);

    //#region Input event listeners
    emojiButton.addEventListener('click', () => {
        const emojiDiv = document.getElementById('emoji-div');
        emojiDiv.style.display = emojiDiv.style.display === 'none' ? 'block' : 'none';
    });

    input.addEventListener('focus', () => {
        removeNotification(user.username)
    })

    input.addEventListener('input', () => {
        window.Electron.sendTyping(user.uuid);
    });

    emojiDiv.addEventListener('click', (event) => {
        if (event.target.tagName === 'SPAN') {
            input.value += event.target.textContent;
        }
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();
        const message = input.value;
        window.Electron.sendChat(user.uuid, message);
        input.value = '';
    });
    //#endregion
}

function offlineMessage() {
    if (!target) return
    const inputdiv = document.getElementById('input-div');
    inputdiv.innerHTML = '';
    const offlineMessage = document.createElement('div');
    offlineMessage.textContent = 'You are offline. Check your network connection to send messages.';
    offlineMessage.style.color = '#888';
    inputdiv.appendChild(offlineMessage);
}



/**
 * Removes a notification element from the DOM.
 * 
 * @param {string} target - The target identifier of the notification element.
 */
function removeNotification(target) {
    const notification = document.getElementById(`notification-${target}`);
    if (notification) {
        notification.remove();
    }
}

//#region Search functionality
const searchInput = document.getElementById('search-input');
searchInput.addEventListener('input', (event) => {
    const query = event.target.value.toLowerCase();
    searchMessages(query);
});

function searchMessages(query) {
    const messages = document.getElementsByClassName('message');
    for (const message of messages) {
        const content = message.querySelector('.content').textContent;
        if (content.toLowerCase().includes(query.toLowerCase())) {
            message.style.display = 'block';
        } else {
            message.style.display = 'none';
        }
    }
}
//#endregion

//#region Network status
const updateOnlineStatus = () => {
    const status = document.getElementById('NW');
    let state = navigator.onLine
    status.innerHTML = state ? 'online' : 'offline'
    status.style.color = state ? '#731393' : '#888'

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '10');
    svg.setAttribute('height', '10');
    svg.setAttribute('style', 'margin-left: 5px');
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '5');
    circle.setAttribute('cy', '5');
    circle.setAttribute('r', '5');
    circle.setAttribute('fill', state ? '#95ff00' : '#ff0059');
    svg.appendChild(circle);
    status.appendChild(svg);

    state ? createInput(target) : offlineMessage();
}

window.addEventListener('online', updateOnlineStatus)
window.addEventListener('offline', updateOnlineStatus)
updateOnlineStatus()
//#endregion