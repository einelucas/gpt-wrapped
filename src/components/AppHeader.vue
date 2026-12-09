<script setup lang="ts">
import { ShieldCheck, ExternalLink } from '@lucide/vue';
import { siGithub } from 'simple-icons';
const logo = import.meta.env.BASE_URL + 'openai-blossom-white.svg';
</script>
<template>
  <v-app-bar flat color="background" height="72" class="app-header">
    <div class="header-inner">
      <a href="./" class="brand" aria-label="GPT Wrapped, início">
        <span class="brand-logo"><img :src="logo" alt="Logo do GPT" width="64" height="64"></span>
        <span class="brand-name">GPT<span> Wrapped</span></span>
      </a>
      <v-spacer/>
      <v-chip :prepend-icon="ShieldCheck" color="primary" variant="tonal" size="small" class="privacy-chip">Histórico privado</v-chip>
      <v-btn href="https://github.com/einelucas/gpt-wrapped" target="_blank" rel="noopener noreferrer" variant="text" color="white" class="github-button" aria-label="Repositório no GitHub">
        <template #prepend><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path :d="siGithub.path"/></svg></template>
        <span>GitHub</span><v-icon :icon="ExternalLink" size="14" class="ml-2 github-external"/>
      </v-btn>
    </div>
  </v-app-bar>
</template>
