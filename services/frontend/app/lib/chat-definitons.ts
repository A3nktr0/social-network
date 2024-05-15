export class Message {
  msg_type: string;
  content: string;
  target: string;
  type_target: string;
  sender: string;
  sender_name: string;
  date: string;
  image: string;

  constructor(
    msg_type: string,
    content: string,
    target: string,
    type_target: string,
    sender: string,
    image: string,
    sender_name?: string,
  ) {
    this.msg_type = msg_type;
    this.content = content;
    this.type_target = type_target;
    this.target = target;
    this.sender = sender;
    sender_name != undefined
      ? this.sender_name = sender_name
      : this.sender_name = "";
    // let date = new Date()
    this.date = ""; //`${date.toLocaleDateString("fr")}-${date.toLocaleTimeString("fr")}`;
    this.image = image;
  }
}
export class Target {
  type_target?: string;
  target?: string;
  constructor(
    type_target?: string,
    target?: string,
  ) {
    this.type_target = type_target;
    this.target = target;
  }
}

export class ConnBtn {
  username: string;
  uuid: string;
  online: boolean;
  constructor(username: string, uuid: string, online: boolean) {
    this.username = username;
    this.uuid = uuid;
    this.online = online;
  }
}

export class ListUser {
  tab: Array<ConnBtn>;
  constructor() {
    this.tab = new Array();
  }
  new(username: string, uuid: string, online: boolean) {
    this.tab.push(new ConnBtn(username, uuid, online));
  }
}
export class ListMessage {
  tab: Array<Message>;
  constructor() {
    this.tab = new Array();
  }
  add(message: Message) {
    this.tab.push(message);
  }
  new(
    msg_type: string,
    content: string,
    target: string,
    type_target: string,
    sender: string,
    image: string,
  ) {
    this.tab.push(
      new Message(
        msg_type,
        content,
        target,
        type_target,
        sender,
        image,
      ),
    );
  }
}

export class Group {
  name: string;
  id: string;
  constructor(
    name: string,
    id: string,
  ) {
    this.name = name;
    this.id = id;
  }
}
