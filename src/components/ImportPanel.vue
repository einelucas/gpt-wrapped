<script setup lang="ts">
import { ref } from 'vue';
import { ArrowUpRight, ArrowRight, Upload, Play, LockKeyhole, CircleHelp, X } from '@lucide/vue';
import ExampleArtwork from './ExampleArtwork.vue';
import type { Status } from '../types';
defineProps<{busy:boolean;progress:number;status:Status}>();
const emit=defineEmits<{files:[File[]];demo:[];cancel:[]}>();
const dragging=ref(false),fileInput=ref<HTMLInputElement|null>(null);
const year=new Date().getFullYear();
function select(value:File[]){if(value.length)emit('files',value);}
function picked(event:Event){const input=event.target as HTMLInputElement;select(Array.from(input.files||[]));input.value='';}
function drop(e:DragEvent){dragging.value=false;select([...(e.dataTransfer?.files||[])]);}
</script>
<template>
  <section class="landing">
    <div class="landing-grid">
      <div class="hero">
        <div class="edition"><span class="edition-dot"/> Retrospectiva {{year}} <span class="edition-line"/></div>
        <h1>Seu ano,<br>em <em>conversas.</em></h1>
        <p class="hero-description">Reveja as perguntas, ideias e descobertas que fizeram parte do seu ano no ChatGPT. Transforme seu histórico em um vídeo para guardar ou compartilhar.</p>
        <div :class="['upload-area',{'drop-active':dragging}]" @dragover.prevent="!busy&&(dragging=true)" @dragleave.prevent="dragging=false" @drop.prevent="!busy&&drop($event)">
          <input ref="fileInput" id="history-file" type="file" accept=".zip,.json,application/zip,application/json" multiple hidden @change="picked">
          <v-btn :disabled="busy" :prepend-icon="Upload" size="large" class="upload-action" @click="fileInput?.click()">Selecionar arquivos</v-btn>
          <div class="upload-hint"><strong>Seu histórico do ChatGPT</strong><span>ZIP ou JSON · ou arraste aqui</span></div>
        </div>
        <v-alert v-if="status.text" :type="status.error?'error':'info'" variant="tonal" density="compact" class="mt-3" role="status">{{status.text}}</v-alert>
        <v-progress-linear v-if="busy" :model-value="progress" color="primary" height="5" rounded class="mt-3" aria-label="Progresso da importação"/>
        <v-btn v-if="busy" variant="text" :prepend-icon="X" class="mt-2" @click="emit('cancel')">Cancelar importação</v-btn>
        <div class="hero-actions">
          <v-btn :disabled="busy" variant="text" color="primary" :prepend-icon="Play" :append-icon="ArrowRight" class="demo-action" @click="emit('demo')">Experimentar com dados fictícios</v-btn>
        </div>
        <div class="privacy-note"><v-icon :icon="LockKeyhole" size="17"/><span><strong>Não coletamos nenhuma informação sua.</strong> Seu histórico e suas personalizações são processados localmente no navegador, sem envio ao servidor.</span></div>
      </div>
      <ExampleArtwork/>
    </div>
    <section class="getting-started" aria-label="Como funciona">
      <div class="guide-heading"><div class="section-kicker">O PROCESSO</div><h2>Do histórico ao vídeo.</h2></div>
      <div class="guide-steps">
        <div class="guide-step"><span>01 /</span><strong>Exporte</strong><p>Baixe seus dados nas configurações do ChatGPT.</p></div>
        <div class="guide-step"><span>02 /</span><strong>Personalize</strong><p>Escolha o ano, a paleta e seus melhores momentos.</p></div>
        <div class="guide-step"><span>03 /</span><strong>Compartilhe</strong><p>Gere um vídeo vertical com suas próprias estatísticas.</p></div>
      </div>
    </section>
    <v-expansion-panels variant="accordion" class="help-accordion">
      <v-expansion-panel>
        <v-expansion-panel-title class="px-0"><v-icon :icon="CircleHelp" size="19" class="mr-2"/>Como exportar meu histórico?</v-expansion-panel-title>
        <v-expansion-panel-text><ol class="help-list"><li>Abra o ChatGPT em Configurações.</li><li>Em Controles de dados, solicite a exportação.</li><li>Baixe o ZIP recebido por e-mail e importe aqui.</li></ol><p class="muted mt-3">Pode importar apenas <code>conversations*.json</code> se preferir. Não precisamos das imagens ou dos demais anexos.</p><v-btn href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" color="primary" variant="text" :append-icon="ArrowUpRight" class="px-0 mt-2">Abrir ChatGPT</v-btn></v-expansion-panel-text>
      </v-expansion-panel>
    </v-expansion-panels>
  </section>
</template>
