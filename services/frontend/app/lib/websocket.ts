// WebSocketHandler.ts
export const useWebSocketHandler = (userUuid: string | null) => {
  // ... WebSocket logic here ...

  return { socket, updateUserList, updateGroupList, updateMessageList, setTyping, setTarget };
};