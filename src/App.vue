<script setup lang="ts">
import { ArrowLeft, ShieldCheck } from '@lucide/vue';
import AppHeader from './components/AppHeader.vue';
import ImportPanel from './components/ImportPanel.vue';
import StudioSettings from './components/StudioSettings.vue';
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
            <div><div class="section-kicker"><span>02</span> SEU WRAPPED</div><h1>Seu Wrapped<span class="accent">.</span></h1><p class="muted">Escolha o que aparece e confira antes de compartilhar.</p></div>
            <v-btn variant="tonal" color="secondary" :disabled="exporting" :prepend-icon="ArrowLeft" @click="w.reset">Importar outro histórico</v-btn>
          </div>
          <v-row align="start">
            <v-col cols="12" md="7"><StudioSettings :settings="settings" :years="availableYears" :stats="stats" :busy="exporting" @change="Object.assign(settings,$event)" @image="w.setImage"/></v-col>
            <v-col cols="12" md="5"><VideoPreview :duration="settings.duration" :time="time" :playing="playing" :scene="sceneIndex" :scene-count="slides.length" :busy="exporting" :disabled="exporting||imageBusy" :progress="exportProgress" :status="exportStatus" :download-url="downloadURL" :download-name="downloadName" @canvas="w.setCanvas" @toggle="w.togglePlay" @seek="w.seek" @navigate="w.navigateScene" @export="w.renderVideo" @cancel="w.cancelExport"/></v-col>
          </v-row>
        </section>
      </v-container>
    </v-main>
    <v-footer color="background" class="app-footer">
      <div class="footer-inner"><span>GPT Wrapped · Projeto independente, inspirado no Spotify Wrapped. Não afiliado à OpenAI ou ao Spotify.</span><span class="footer-privacy"><v-icon :icon="ShieldCheck" size="16"/> Seus dados ficam no seu dispositivo.</span></div>
    </v-footer>
  </v-app>
</template>
