import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { socketService, type ChatMessage, type User } from '@/services/socketService'

export const useChatStore = defineStore('chat', () => {
  // State
  const messages = ref<ChatMessage[]>([])
  const users = ref<User[]>([])
  const currentUser = ref<string>('')
  const currentRoom = ref<string>('')
  const isConnected = ref<boolean>(false)
  const typingUsers = ref<string[]>([])

  // Getters
  const sortedMessages = computed(() => {
    return messages.value.sort((a, b) => 
      new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
    )
  })

  // Actions
  function connect() {
    socketService.connect()
    isConnected.value = true
    setupSocketListeners()
  }

  function disconnect() {
    socketService.disconnect()
    isConnected.value = false
    reset()
  }

  function joinRoom(username: string, room: string) {
    currentUser.value = username
    currentRoom.value = room
    socketService.joinRoom(username, room)
  }

  function sendMessage(message: string) {
    if (message.trim()) {
      socketService.sendMessage(message)
    }
  }

  function sendTyping(isTyping: boolean) {
    socketService.sendTyping(isTyping)
  }

  function setupSocketListeners() {
    socketService.onNewMessage((message: ChatMessage) => {
      messages.value.push(message)
    })

    socketService.onMessageHistory((messageHistory: ChatMessage[]) => {
      messages.value = messageHistory
    })

    socketService.onUserJoined((data) => {
      const systemMessage: ChatMessage = {
        id: `system-${Date.now()}`,
        username: 'System',
        message: `${data.username} joined the room`,
        timestamp: data.timestamp,
        room: currentRoom.value
      }
      messages.value.push(systemMessage)
    })

    socketService.onUserLeft((data) => {
      const systemMessage: ChatMessage = {
        id: `system-${Date.now()}`,
        username: 'System',
        message: `${data.username} left the room`,
        timestamp: data.timestamp,
        room: currentRoom.value
      }
      messages.value.push(systemMessage)
    })

    socketService.onRoomUsers((roomUsers: User[]) => {
      users.value = roomUsers
    })

    socketService.onUserTyping((data) => {
      if (data.isTyping) {
        if (!typingUsers.value.includes(data.username)) {
          typingUsers.value.push(data.username)
        }
      } else {
        typingUsers.value = typingUsers.value.filter(user => user !== data.username)
      }
    })
  }

  function reset() {
    messages.value = []
    users.value = []
    currentUser.value = ''
    currentRoom.value = ''
    typingUsers.value = []
  }

  return {
    // State
    messages,
    users,
    currentUser,
    currentRoom,
    isConnected,
    typingUsers,
    // Getters
    sortedMessages,
    // Actions
    connect,
    disconnect,
    joinRoom,
    sendMessage,
    sendTyping,
    reset
  }
})

