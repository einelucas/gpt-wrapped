<script setup lang="ts">
import { computed } from 'vue';
import { format } from '../composables/useWrapped';
import type { Stats } from '../types';
const props=defineProps<{stats:Stats}>();
const metrics=computed(()=>[
  {value:props.stats.userMessages,label:'Mensagens enviadas'},
  {value:props.stats.assistantMessages,label:'Respostas em texto'},
  {value:props.stats.conversations,label:'Conversas'},
  {value:props.stats.activeDays,label:'Dias ativos'},
  {value:props.stats.streak,label:'Maior sequência (dias)'},
  {value:props.stats.estimatedHours,label:'Horas estimadas'},
]);
</script>
<template>
  <v-card class="panel stats-panel">
    <v-card-text class="panel-content">
      <h2>Seus números</h2>
      <p class="muted mb-4">O que encontramos no histórico de {{stats.year}}.</p>
      <dl class="metrics-grid">
        <div v-for="m in metrics" :key="m.label" class="metric-row"><dt>{{m.label}}</dt><dd>{{format(m.value)}}</dd></div>
      </dl>
      <p class="muted text-caption mt-4">Respostas textuais e mensagens únicas. As horas são uma estimativa, não representam tempo de tela.</p>
    </v-card-text>
  </v-card>
</template>
