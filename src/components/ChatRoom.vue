<template>
  <div class="chat-container">
    <!-- Header -->
    <div class="chat-header">
      <div class="room-info">
        <h2>#{{ chatStore.currentRoom }}</h2>
        <span class="user-count">{{ chatStore.users.length }} users online</span>
      </div>
      <button @click="handleLeave" class="leave-btn">
        Leave Room
      </button>
    </div>

    <div class="chat-content">
      <!-- Users Sidebar -->
      <div class="users-sidebar">
        <h3>Online Users</h3>
        <div class="users-list">
          <div v-for="user in chatStore.users" :key="user.id" class="user-item"
            :class="{ 'current-user': user.username === chatStore.currentUser }">
            <span class="user-avatar">{{ user.username.charAt(0).toUpperCase() }}</span>
            <span class="username">{{ user.username }}</span>
            <span v-if="user.username === chatStore.currentUser" class="you-label">(you)</span>
          </div>
        </div>
      </div>

      <!-- Messages Area -->
      <div class="messages-container">
        <div class="messages" ref="messagesContainer">
          <div v-for="message in chatStore.sortedMessages" :key="message.id" class="message" :class="{
            'own-message': message.username === chatStore.currentUser,
            'system-message': message.username === 'System'
          }">
            <div v-if="message.username !== 'System'" class="message-header">
              <span class="message-author">{{ message.username }}</span>
              <span class="message-time">{{ formatTime(message.timestamp) }}</span>
            </div>
            <div class="message-content">{{ message.message }}</div>
          </div>
        </div>

        <!-- Typing Indicator -->
        <div v-if="chatStore.typingUsers.length > 0" class="typing-indicator">
          <span>{{ typingText }} {{ chatStore.typingUsers.length === 1 ? 'is' : 'are' }} typing...</span>
        </div>

        <!-- Message Input -->
        <div class="message-input-container">
          <form @submit.prevent="sendMessage" class="message-form">
            <input v-model="messageText" @input="handleTyping" @blur="handleStopTyping" type="text"
              placeholder="Type a message..." class="message-input" maxlength="500" />
            <button type="submit" :disabled="!messageText.trim()" class="send-btn">
              Send
            </button>
          </form>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onBeforeUnmount, useTemplateRef } from 'vue'
import { useChatStore } from '@/stores/chat'

const emit = defineEmits<{
  leave: []
}>()

const chatStore = useChatStore()
const messageText = ref('')
const messagesContainer = useTemplateRef('messagesContainer')
const typingTimer = ref<ReturnType<typeof setTimeout>>()

const typingText = computed(() => {
  const users = chatStore.typingUsers
  if (users.length === 1) {
    return users[0]
  } else if (users.length === 2) {
    return users.join(' and ')
  } else if (users.length > 2) {
    return `${users.slice(0, -1).join(', ')} and ${users[users.length - 1]}`
  }
  return ''
})

function sendMessage() {
  if (messageText.value.trim()) {
    chatStore.sendMessage(messageText.value)
    messageText.value = ''
    handleStopTyping()
  }
}

function handleTyping() {
  chatStore.sendTyping(true)

  // Clear existing timer
  if (typingTimer.value) {
    clearTimeout(typingTimer.value)
  }

  // Set new timer to stop typing after 2 seconds
  typingTimer.value = setTimeout(() => {
    handleStopTyping()
  }, 2000)
}

function handleStopTyping() {
  chatStore.sendTyping(false)
  if (typingTimer.value) {
    clearTimeout(typingTimer.value)
    typingTimer.value = undefined
  }
}

function handleLeave() {
  handleStopTyping()
  emit('leave')
}

function formatTime(timestamp: Date) {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit'
  })
}

function scrollToBottom() {
  nextTick(() => {
    if (messagesContainer.value) {
      messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight
    }
  })
}

// Watch for new messages and scroll to bottom
watch(() => chatStore.messages.length, () => {
  scrollToBottom()
})

// Cleanup on unmount
onBeforeUnmount(() => {
  handleStopTyping()
})
</script>

<style scoped>
.chat-container {
  display: flex;
  flex-direction: column;
  width: 1080px;
  height: 100vh;
  background: #f8f9fa;
}

.chat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e1e5e9;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.room-info h2 {
  margin: 0;
  color: #333;
  font-size: 1.5rem;
}

.user-count {
  color: #666;
  font-size: 0.9rem;
}

.leave-btn {
  padding: 0.5rem 1rem;
  background: #dc3545;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-weight: 500;
  transition: background-color 0.2s;
}

.leave-btn:hover {
  background: #c82333;
}

.chat-content {
  display: flex;
  flex: 1;
  overflow: hidden;
}

.users-sidebar {
  width: 200px;
  background: white;
  border-right: 1px solid #e1e5e9;
  padding: 1rem;
  overflow-y: auto;
}

.users-sidebar h3 {
  margin: 0 0 1rem 0;
  color: #333;
  font-size: 1rem;
  border-bottom: 1px solid #e1e5e9;
  padding-bottom: 0.5rem;
}

.users-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.user-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem;
  border-radius: 6px;
  transition: background-color 0.2s;
}

.user-item:hover {
  background: #f8f9fa;
}

.current-user {
  background: #e3f2fd;
  font-weight: 600;
}

.user-avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  background: #667eea;
  color: white;
  border-radius: 50%;
  font-weight: 600;
  font-size: 0.9rem;
}

.username {
  flex: 1;
  font-size: 0.9rem;
}

.you-label {
  font-size: 0.8rem;
  color: #666;
  font-style: italic;
}

.messages-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: white;
}

.messages {
  flex: 1;
  padding: 1rem;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.message {
  max-width: 70%;
  padding: 0.75rem;
  border-radius: 12px;
  word-wrap: break-word;
}

.message:not(.own-message):not(.system-message) {
  align-self: flex-start;
  background: #f1f3f4;
}

.own-message {
  align-self: flex-end;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.system-message {
  align-self: center;
  background: #fff3cd;
  color: #856404;
  font-style: italic;
  font-size: 0.9rem;
  max-width: 90%;
  text-align: center;
}

.message-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.25rem;
  font-size: 0.8rem;
}

.message-author {
  font-weight: 600;
  color: #667eea;
}

.own-message .message-author {
  color: rgba(255, 255, 255, 0.9);
}

.message-time {
  color: #666;
}

.own-message .message-time {
  color: rgba(255, 255, 255, 0.7);
}

.message-content {
  line-height: 1.4;
}

.typing-indicator {
  padding: 0.5rem 1rem;
  font-style: italic;
  color: #666;
  font-size: 0.9rem;
  border-top: 1px solid #f1f3f4;
}

.message-input-container {
  padding: 1rem;
  border-top: 1px solid #e1e5e9;
  background: #f8f9fa;
}

.message-form {
  display: flex;
  gap: 0.5rem;
}

.message-input {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #e1e5e9;
  border-radius: 20px;
  font-size: 1rem;
  outline: none;
  transition: border-color 0.2s;
}

.message-input:focus {
  border-color: #667eea;
}

.send-btn {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 20px;
  cursor: pointer;
  font-weight: 600;
  transition: transform 0.2s;
}

.send-btn:hover:not(:disabled) {
  transform: translateY(-1px);
}

.send-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .users-sidebar {
    display: none;
  }

  .message {
    max-width: 85%;
  }
}
</style>
