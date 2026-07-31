<template>
  <div class="login-container">
    <div class="login-card">
      <h2>Join Chat Room</h2>
      <form @submit.prevent="handleSubmit" class="login-form">
        <div class="form-group">
          <label for="username">Username:</label>
          <input id="username" v-model="username" type="text" placeholder="Enter your username" required
            maxlength="20" />
        </div>

        <div class="form-group">
          <label for="room">Room:</label>
          <input id="room" v-model="room" type="text" placeholder="Enter room name" required maxlength="20" />
        </div>

        <button type="submit" :disabled="!canSubmit" class="join-btn">
          Join Chat
        </button>
      </form>

      <div class="suggested-rooms">
        <p>Popular rooms:</p>
        <div class="room-buttons">
          <button v-for="suggestedRoom in suggestedRooms" :key="suggestedRoom" @click="room = suggestedRoom"
            class="room-btn">
            #{{ suggestedRoom }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import api from '@/libs/axios/index.ts';

const endpoints = {
  user: 'users'
}

const emit = defineEmits<{
  join: [username: string, room: string]
}>()

const username = ref('')
const room = ref('')

const suggestedRooms = ['general', 'tech', 'random', 'gaming']

const canSubmit = computed(() => {
  return username.value.trim().length > 0 && room.value.trim().length > 0
})

async function handleSubmit() {
  if (canSubmit.value) {
    const result = await api.post(endpoints.user, {
      username: username.value.trim(),
      room: room.value.trim()
    });
    console.log(result);

    if (result.status === 201) emit('join', username.value.trim(), room.value.trim())
  }
}
</script>

<style scoped>
.login-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-card {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
  width: 100%;
  max-width: 400px;
}

.login-card h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
  font-weight: 600;
}

.login-form {
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1rem;
}

.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  color: #555;
  font-weight: 500;
}

.form-group input {
  width: 100%;
  padding: 0.75rem;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 1rem;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.join-btn {
  width: 100%;
  padding: 0.75rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.join-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.join-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.suggested-rooms {
  text-align: center;
}

.suggested-rooms p {
  margin-bottom: 0.5rem;
  color: #666;
  font-size: 0.9rem;
}

.room-buttons {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: center;
}

.room-btn {
  padding: 0.5rem 1rem;
  background: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 20px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.2s;
}

.room-btn:hover {
  background: #e9ecef;
  border-color: #adb5bd;
}
</style>

