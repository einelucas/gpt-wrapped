<script setup lang="ts">
import { ref } from 'vue';
import { UploadCloud, Sparkles, ShieldCheck, FileArchive, Clock3, ArrowDownToLine, CircleHelp, X } from '@lucide/vue';
import type { Status } from '../types';
defineProps<{busy:boolean;progress:number;status:Status}>();
const emit=defineEmits<{files:[File[]];demo:[];cancel:[]}>();
const dragging=ref(false),selection=ref<File[]>([]);
function select(value:File|File[]|null){const files=Array.isArray(value)?value:value?[value]:[];selection.value=[];if(files.length)emit('files',files);}
function drop(e:DragEvent){dragging.value=false;select([...(e.dataTransfer?.files||[])]);}
</script>
<template>
  <v-row align="center" class="welcome-row" no-gutters>
    <v-col cols="12" md="6" class="hero">
      <v-chip color="secondary" variant="tonal" :prepend-icon="Sparkles" size="small" class="eyebrow-chip">SEU ANO, SUAS CONVERSAS</v-chip>
      <h1>Toda conversa<br class="desktop-break"> conta uma <em>história.</em></h1>
      <p class="hero-description">Transforme o seu histórico do ChatGPT em um vídeo vertical personalizado, pronto para compartilhar. Sem conta, sem API e sem enviar suas conversas.</p>
      <div class="benefits">
        <v-chip variant="outlined" :prepend-icon="Clock3">60 segundos</v-chip>
        <v-chip variant="outlined" :prepend-icon="Sparkles">Estatísticas reais</v-chip>
        <v-chip variant="outlined" :prepend-icon="ShieldCheck">Processamento local</v-chip>
      </div>
    </v-col>
    <v-col cols="12" md="6" class="import-col">
      <v-card class="panel import-panel">
        <v-card-text class="panel-content">
          <div class="section-kicker"><span>01</span> IMPORTAR HISTÓRICO</div>
          <h2>Pronto para revisitar seu ano?</h2>
          <p class="muted mb-5">Selecione o ZIP da exportação do ChatGPT ou os arquivos JSON de conversas.</p>
          <v-card rounded="lg" variant="outlined" :class="['drop-zone',{'drop-active':dragging}]" @dragover.prevent="dragging=true" @dragleave.prevent="dragging=false" @drop.prevent="!busy&&drop($event)">
            <div class="drop-emblem"><v-icon :icon="UploadCloud" size="28"/></div>
            <strong>Arraste seus arquivos aqui</strong>
            <p class="muted text-caption mb-4">ZIP ou JSON · aceita vários arquivos JSON</p>
            <v-file-input id="history-file" :model-value="selection" @update:model-value="select" label="Selecionar arquivos" accept=".zip,.json,application/zip,application/json" multiple :disabled="busy" prepend-icon="" :prepend-inner-icon="FileArchive" variant="solo-filled" clearable hide-details class="history-input"/>
          </v-card>
          <v-alert v-if="status.text" :type="status.error?'error':'info'" variant="tonal" density="compact" class="mt-4" role="status">{{status.text}}</v-alert>
          <v-progress-linear v-if="busy" :model-value="progress" color="primary" height="6" rounded class="mt-3" aria-label="Progresso da importação"/>
          <v-btn v-if="busy" block variant="outlined" color="white" :prepend-icon="X" class="mt-3" @click="emit('cancel')">Cancelar importação</v-btn>
          <v-btn block :disabled="busy" variant="tonal" color="secondary" :prepend-icon="Sparkles" class="mt-4" height="48" @click="emit('demo')">Experimentar com dados fictícios</v-btn>
          <v-divider class="my-5"/>
          <v-expansion-panels variant="accordion" class="help-accordion">
            <v-expansion-panel>
              <v-expansion-panel-title class="px-0"><v-icon :icon="CircleHelp" size="19" class="mr-2"/>Como exportar meu histórico?</v-expansion-panel-title>
              <v-expansion-panel-text><ol class="help-list"><li>Abra o ChatGPT em Configurações.</li><li>Em Controles de dados, solicite a exportação.</li><li>Baixe o ZIP recebido por e-mail e importe aqui.</li></ol><p class="muted mt-3">Pode importar apenas <code>conversations*.json</code> se preferir. Não precisamos das imagens ou dos demais anexos.</p><v-btn href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer" color="secondary" variant="text" :prepend-icon="ArrowDownToLine" class="px-0 mt-2">Abrir ChatGPT</v-btn></v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>
