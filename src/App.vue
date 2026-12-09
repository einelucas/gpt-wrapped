<script setup lang="ts">
import { ArrowLeft, ShieldCheck } from '@lucide/vue';
import AppHeader from './components/AppHeader.vue';
import ImportPanel from './components/ImportPanel.vue';
import StudioSettings from './components/StudioSettings.vue';
import StatsPanel from './components/StatsPanel.vue';
import VideoPreview from './components/VideoPreview.vue';
import { useWrapped } from './composables/useWrapped';
const w=useWrapped();
const {settings,stats,availableYears,inStudio,slides,sceneIndex,time,playing,importing,importProgress,importStatus,exporting,exportProgress,exportStatus,downloadURL,downloadName,imageBusy}=w;
</script>
<template>
  <v-app>
    <AppHeader/>
    <v-main class="app-main">
      <v-container class="page-container">
        <ImportPanel v-if="!inStudio" :busy="importing" :progress="importProgress" :status="importStatus" @files="w.importFiles" @demo="w.openDemo" @cancel="w.cancelImport"/>
        <section v-else-if="stats" aria-label="Estúdio Wrapped">
          <div class="studio-heading">
            <div><div class="section-kicker">ESTÚDIO / {{settings.year}}</div><h1>Seu Wrapped.</h1><p class="muted">Ajuste os detalhes e confira seu vídeo.</p></div>
            <v-btn variant="outlined" color="primary" :disabled="exporting" :prepend-icon="ArrowLeft" @click="w.reset">Importar outro histórico</v-btn>
          </div>
          <div class="studio-grid">
            <StudioSettings class="studio-settings" :settings="settings" :years="availableYears" :busy="exporting" @change="Object.assign(settings,$event)" @image="w.setImage"/>
            <VideoPreview class="studio-preview" :duration="settings.duration" :time="time" :playing="playing" :scene="sceneIndex" :scene-count="slides.length" :busy="exporting" :disabled="exporting||imageBusy" :progress="exportProgress" :status="exportStatus" :download-url="downloadURL" :download-name="downloadName" @canvas="w.setCanvas" @toggle="w.togglePlay" @seek="w.seek" @navigate="w.navigateScene" @export="w.renderVideo" @cancel="w.cancelExport"/>
            <StatsPanel class="studio-stats" :stats="stats"/>
          </div>
        </section>
      </v-container>
    </v-main>
    <v-footer color="background" class="app-footer">
      <div class="footer-inner"><span>GPT Wrapped · Projeto independente, inspirado no Spotify Wrapped. Não afiliado à OpenAI ou ao Spotify.</span><span class="footer-privacy"><v-icon :icon="ShieldCheck" size="16"/> Sem coleta de dados pelo aplicativo.</span></div>
    </v-footer>
  </v-app>
</template>
