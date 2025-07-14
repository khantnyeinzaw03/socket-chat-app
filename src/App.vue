<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import LoginForm from './components/LoginForm.vue'
import ChatRoom from './components/ChatRoom.vue'
import { useChatStore } from './stores/chat'

const chatStore = useChatStore()
const isInChat = ref(false)

function handleJoin(username: string, room: string) {
  chatStore.connect()
  chatStore.joinRoom(username, room)
  isInChat.value = true
}

function handleLeave() {
  chatStore.disconnect()
  isInChat.value = false
}

onBeforeUnmount(() => {
  if (chatStore.isConnected) {
    chatStore.disconnect()
  }
})
</script>

<template>
  <div id="app">
    <LoginForm v-if="!isInChat" @join="handleJoin" />
    <ChatRoom v-else @leave="handleLeave" />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: #f8f9fa;
}
</style>
