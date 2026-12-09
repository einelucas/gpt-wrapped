<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { ArrowUpRight } from '@lucide/vue';
const logo = import.meta.env.BASE_URL + 'openai-blossom-white.svg';
import { demo } from '../demo.js';
import { drawFrame, slidesFor } from '../video.js';
import type { WrappedOptions } from '../types';
const year = new Date().getFullYear();
const cover=ref<HTMLCanvasElement|null>(null), detail=ref<HTMLCanvasElement|null>(null);
onMounted(()=>{
  const options:WrappedOptions={year,name:'',duration:60,theme:'aurora',resolution:1080,customTitle:'',customText:'',demo:true};
  const scenes=slidesFor(demo(year),options);
  if(cover.value)drawFrame(cover.value,scenes,options,2.2);
  if(detail.value)drawFrame(detail.value,scenes,options,scenes[1].start+2.4);
});
</script>
<template>
  <figure class="example-art">
    <div class="art-grid" aria-hidden="true"></div>
    <div class="art-top">
      <div class="art-lockup" aria-label="GPT Wrapped">
        <div class="art-brand-line"><span class="art-brand-symbol"><img :src="logo" alt=""></span><span>GPT</span></div>
        <div class="art-wordmark">Wrapped<span>.</span></div>
      </div>
      <div class="art-edition"><v-icon :icon="ArrowUpRight" size="20"/><span>EDIÇÃO<br><strong>{{year}}</strong></span></div>
    </div>
    <div class="art-ribbon" aria-hidden="true"></div>
    <div class="art-frames">
      <div class="art-frame art-detail">
        <div class="device-screen"><canvas ref="detail" width="360" height="640" aria-label="Exemplo: mensagens enviadas, com dados fictícios"></canvas><div class="device-camera" aria-hidden="true"></div><div class="device-home" aria-hidden="true"></div></div>
      </div>
      <div class="art-frame art-cover">
        <div class="device-screen"><canvas ref="cover" width="360" height="640" aria-label="Exemplo: abertura do vídeo Wrapped"></canvas><div class="device-camera" aria-hidden="true"></div><div class="device-home" aria-hidden="true"></div></div>
      </div>
    </div>
    <figcaption class="art-caption"><span>O seu ano em movimento.</span><span>PRÉVIA FICTÍCIA · 9:16</span></figcaption>
  </figure>
</template>
