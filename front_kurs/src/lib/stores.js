import { writable } from 'svelte/store';
import { browser } from '$app/environment';

function createAuthStore() {
  const { subscribe, set, update } = writable(null);

  // Инициализация только в браузере
  if (browser) {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { set(JSON.parse(stored)); } catch(e) { set(null); }
    }
  }

  return {
    subscribe,
    login: (userData) => {
      if (browser) {
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('access_token', userData.access);
        localStorage.setItem('refresh_token', userData.refresh);
      }
      set(userData);
    },
    logout: () => {
      if (browser) {
        localStorage.removeItem('user');
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
      }
      // Используем update для гарантированного сброса
      update(() => null);
    }
  };
}

export const user = createAuthStore();