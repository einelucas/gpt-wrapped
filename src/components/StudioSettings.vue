<script setup lang="ts">
import { computed } from 'vue';
import { CalendarDays, MessageCircle, MessagesSquare, Timer, Flame, Bot, Palette, ImagePlus, UserRound, Settings2, Sparkles, CircleCheck, Trash2 } from '@lucide/vue';
import { format } from '../composables/useWrapped';
import type { Stats, WrappedOptions } from '../types';
const props=defineProps<{settings:WrappedOptions;years:number[];stats:Stats;busy:boolean}>();
const emit=defineEmits<{change:[Partial<WrappedOptions>];image:[File|null]}>();
const themes=[{name:'Aurora',value:'aurora',colors:'linear-gradient(110deg,#7762ff,#ddfb65)'},{name:'Oceano',value:'ocean',colors:'linear-gradient(110deg,#126a87,#baffea)'},{name:'Pôr do sol',value:'sunset',colors:'linear-gradient(110deg,#cb4c77,#ffc18b)'}];
const metrics=computed(()=>[
  {value:props.stats.userMessages,label:'Mensagens enviadas',icon:MessageCircle},
  {value:props.stats.assistantMessages,label:'Respostas em texto',icon:Bot},
  {value:props.stats.conversations,label:'Conversas',icon:MessagesSquare},
  {value:props.stats.activeDays,label:'Dias ativos',icon:CalendarDays},
  {value:props.stats.streak,label:'Maior sequência (dias)',icon:Flame},
  {value:props.stats.estimatedHours,label:'Horas estimadas',icon:Timer},
]);
function changeImage(value:File|File[]|null){emit('image',Array.isArray(value)?value[0]||null:value);}
</script>
<template>
  <v-card class="panel settings-panel">
    <v-card-text class="panel-content">
      <div class="panel-heading"><v-icon :icon="Settings2" color="secondary" size="22"/><div><h2>Personalização</h2><p class="muted">Deixe a retrospectiva com a sua cara.</p></div></div>
      <v-alert v-if="settings.demo" variant="tonal" type="info" density="compact" class="mb-5">Demonstração · todos os números são fictícios.</v-alert>
      <v-row dense>
        <v-col cols="12" sm="6"><v-text-field id="name" :model-value="settings.name" @update:model-value="emit('change',{name:$event||''})" label="Seu nome" placeholder="Ex.: Alex" :prepend-inner-icon="UserRound" maxlength="42" :disabled="busy"/></v-col>
        <v-col cols="12" sm="6"><v-select id="year" :model-value="settings.year" @update:model-value="emit('change',{year:$event})" :items="years" label="Ano da retrospectiva" :prepend-inner-icon="CalendarDays" :disabled="busy"/></v-col>
        <v-col cols="12" sm="6"><v-select id="duration" :model-value="settings.duration" @update:model-value="emit('change',{duration:$event})" :items="[30,45,60,75,90].map(n=>({title:n+' segundos',value:n}))" label="Duração" :prepend-inner-icon="Timer" :disabled="busy"/></v-col>
        <v-col cols="12" sm="6"><v-select id="resolution" :model-value="settings.resolution" @update:model-value="emit('change',{resolution:$event})" :items="[{title:'Full HD · 1080 × 1920',value:1080},{title:'HD · 720 × 1280',value:720}]" label="Qualidade" :disabled="busy"/></v-col>
      </v-row>
      <div class="field-heading mt-6 mb-3"><v-icon :icon="Palette" size="18"/>Paleta do vídeo</div>
      <v-item-group :model-value="settings.theme" @update:model-value="emit('change',{theme:String($event)})" mandatory :disabled="busy">
        <div class="theme-grid">
          <v-item v-for="theme in themes" :key="theme.value" :value="theme.value" v-slot="{isSelected,toggle}">
            <v-card tag="button" type="button" :aria-pressed="isSelected" :disabled="busy" :class="['theme-card',{'selected':isSelected}]" rounded="lg" @click="toggle">
              <div class="theme-swatch" :style="{background:theme.colors}"><v-icon v-if="isSelected" :icon="CircleCheck" class="theme-check" size="19"/></div>
              <span>{{theme.name}}</span>
            </v-card>
          </v-item>
        </div>
      </v-item-group>
      <v-divider class="my-5"/>
      <v-expansion-panels variant="accordion">
        <v-expansion-panel :disabled="busy">
          <v-expansion-panel-title class="px-0"><v-icon :icon="Sparkles" size="19" color="secondary" class="mr-2"/>Adicionar um destaque pessoal</v-expansion-panel-title>
          <v-expansion-panel-text>
            <p class="muted mb-4">Inclua uma conquista, um projeto ou um mascote.</p>
            <v-text-field id="customTitle" :model-value="settings.customTitle" @update:model-value="emit('change',{customTitle:$event||''})" label="Título" maxlength="35" class="mb-3" :disabled="busy"/>
            <v-textarea id="customText" :model-value="settings.customText" @update:model-value="emit('change',{customText:$event||''})" label="Mensagem" maxlength="110" rows="2" auto-grow class="mb-3" :disabled="busy"/>
            <v-file-input id="customImage" label="Imagem opcional" accept="image/png,image/jpeg,image/webp" prepend-icon="" :prepend-inner-icon="ImagePlus" clearable :disabled="busy" @update:model-value="changeImage"/>
            <p class="muted text-caption mt-2">PNG, JPEG ou WebP · até 10 MB.</p>
          </v-expansion-panel-text>
        </v-expansion-panel>
      </v-expansion-panels>
      <v-divider class="my-5"/>
      <h2 class="mb-4">Seus números</h2>
      <div class="metrics-grid">
        <v-card v-for="m in metrics" :key="m.label" rounded="lg" class="metric-card">
          <v-icon :icon="m.icon" size="19" color="secondary"/>
          <strong>{{format(m.value)}}</strong><span>{{m.label}}</span>
        </v-card>
      </div>
      <p class="muted text-caption mt-4">Respostas textuais, mensagens únicas e horários no fuso do dispositivo. As horas são uma estimativa; não representam tempo de tela.</p>
    </v-card-text>
  </v-card>
</template>
