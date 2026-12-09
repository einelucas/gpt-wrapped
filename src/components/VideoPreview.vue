<script setup lang="ts">
import { onMounted,onBeforeUnmount,ref } from 'vue';
import { Play, Pause, ChevronLeft, ChevronRight, Download, Film, X, Smartphone } from '@lucide/vue';
import type { Status } from '../types';
defineProps<{duration:number;time:number;playing:boolean;scene:number;sceneCount:number;busy:boolean;disabled:boolean;progress:number;status:Status;downloadUrl:string;downloadName:string}>();
const emit=defineEmits<{canvas:[HTMLCanvasElement|null];toggle:[];seek:[number];navigate:[number];export:[];cancel:[]}>();
const canvas=ref<HTMLCanvasElement|null>(null);
onMounted(()=>emit('canvas',canvas.value));onBeforeUnmount(()=>emit('canvas',null));
</script>
<template>
  <v-card class="panel preview-panel">
    <v-card-text class="panel-content">
      <div class="preview-header">
        <div class="panel-heading mb-0"><v-icon :icon="Film" size="22" color="primary"/><div><h2>Prévia do vídeo</h2><p class="muted">Cena {{scene+1}} de {{sceneCount}}</p></div></div>
        <v-chip size="small" variant="outlined" :prepend-icon="Smartphone">9:16</v-chip>
      </div>
      <div class="preview-stage"><div class="stage-label">FORMATO VERTICAL <span>9:16</span></div><div class="phone"><canvas ref="canvas" width="540" height="960" aria-label="Prévia do vídeo"></canvas></div><div class="stage-label stage-bottom"><span>GPT WRAPPED</span><span>{{duration}} SEGUNDOS</span></div></div>
      <div class="player">
        <v-btn :icon="playing?Pause:Play" color="primary" variant="tonal" density="comfortable" :aria-label="playing?'Pausar vídeo':'Reproduzir vídeo'" @click="emit('toggle')"/>
        <v-slider :model-value="time" @update:model-value="emit('seek',$event)" min="0" :max="duration" :step=".05" hide-details color="primary" aria-label="Posição do vídeo" class="player-slider"/>
        <span class="time-label">{{String(Math.floor(time)).padStart(2,'0')}} / {{duration}} s</span>
      </div>
      <div class="scene-controls">
        <v-btn :prepend-icon="ChevronLeft" variant="tonal" color="primary" :disabled="scene===0" @click="emit('navigate',-1)">Anterior</v-btn>
        <v-btn :append-icon="ChevronRight" variant="tonal" color="primary" :disabled="scene===sceneCount-1" @click="emit('navigate',1)">Próxima</v-btn>
      </div>
      <v-divider class="my-5"/>
      <v-btn v-if="!downloadUrl" block height="50" :prepend-icon="Download" :disabled="disabled" :loading="busy" @click="emit('export')">Gerar meu vídeo</v-btn>
      <v-alert v-if="status.text" :type="status.error?'error':'info'" variant="tonal" density="compact" role="status" class="mt-4">{{status.text}}</v-alert>
      <v-progress-linear v-if="busy" :model-value="progress" color="primary" rounded height="6" class="mt-3"/>
      <v-btn v-if="busy" block variant="outlined" color="primary" class="mt-3" :prepend-icon="X" @click="emit('cancel')">Cancelar geração</v-btn>
      <v-btn v-if="downloadUrl" block height="50" :href="downloadUrl" :download="downloadName" :prepend-icon="Download" color="primary" class="mt-3">Baixar vídeo</v-btn>
      <p class="muted text-caption mt-4">MP4 em navegadores compatíveis; WebM como alternativa. O vídeo é exportado sem áudio. Mantenha esta aba aberta durante a geração.</p>
    </v-card-text>
  </v-card>
</template>
