import { ref, watch } from 'vue';
import { defineStore } from 'pinia';

export type ThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'theme';

export const useThemeStore = defineStore('theme', () => {
  const savedTheme = localStorage.getItem(STORAGE_KEY) as ThemeMode | null;
  const theme = ref<ThemeMode>(savedTheme === 'dark' ? 'dark' : 'light');

  function applyTheme(mode: ThemeMode): void {
    document.documentElement.setAttribute('data-theme', mode);
  }

  applyTheme(theme.value);

  watch(theme, (newTheme) => {
    applyTheme(newTheme);
    localStorage.setItem(STORAGE_KEY, newTheme);
  });

  function toggleTheme(): void {
    theme.value = theme.value === 'light' ? 'dark' : 'light';
  }

  return {
    theme,
    toggleTheme,
  };
});
