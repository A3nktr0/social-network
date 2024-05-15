class User {
    constructor(username, uuid, online) {
        this.username = username;
        this.uuid = uuid;
        this.online = online;
    }
}

class Message {
    constructor(msg_type, content, target, type_target, sender, sender_name) {
        this.msg_type = msg_type;
        this.content = content;
        this.target = target;
        this.type_target = type_target;
        this.sender = sender;
        this.sender_name = sender_name ;
        this.date = "";
        this.image = "";
    }
}

module.exports = {
    User,
    Message
};
