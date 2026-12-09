<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ArrowUpRight } from '@lucide/vue';
import { demo } from '../demo.js';
import { drawFrame, slidesFor } from '../video.js';
import type { WrappedOptions } from '../types';
const year = new Date().getFullYear();
const cover=ref<HTMLCanvasElement|null>(null), detail=ref<HTMLCanvasElement|null>(null);
onMounted(()=>{
  const options:WrappedOptions={year,name:'',duration:60,theme:'aurora',resolution:1080,customTitle:'',customText:'',demo:true};
  const scenes=slidesFor(demo(year),options);
  if(cover.value)drawFrame(cover.value,scenes,options,2.2);
  if(detail.value)drawFrame(detail.value,scenes,options,scenes[4].start+2.4);
});
</script>
<template>
  <figure class="example-art">
    <div class="art-top"><span>GPT / WRAPPED</span><span>{{year}} <v-icon :icon="ArrowUpRight" size="15"/></span></div>
    <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div>
    <div class="art-frames">
      <div class="art-frame art-detail"><canvas ref="detail" width="360" height="640" aria-label="Exemplo: sequência de dias, com dados fictícios"></canvas></div>
      <div class="art-frame art-cover"><canvas ref="cover" width="360" height="640" aria-label="Exemplo: abertura do vídeo Wrapped"></canvas></div>
    </div>
    <figcaption class="art-caption"><span>Uma retrospectiva em movimento.</span><span>EXEMPLO · 9:16</span></figcaption>
  </figure>
</template>
