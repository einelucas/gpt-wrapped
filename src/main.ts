import { createApp, h } from 'vue';
import { createVuetify } from 'vuetify';
import {
  VApp, VAppBar, VAppBarTitle, VMain, VFooter, VContainer, VRow, VCol,
  VCard, VCardTitle, VCardText, VBtn, VIcon, VChip, VAlert, VProgressLinear,
  VFileInput, VTextField, VTextarea, VSelect, VSlider, VDivider, VItemGroup, VItem,
  VExpansionPanels, VExpansionPanel, VExpansionPanelTitle, VExpansionPanelText,
  VSpacer,
} from 'vuetify/components';
import { Ripple } from 'vuetify/directives';
import {
  ChevronDown, ChevronUp, ChevronLeft, ChevronRight, X, CircleX, Check,
  CircleCheck, CircleAlert, TriangleAlert, Info, Paperclip, Square,
  SquareCheck, SquareMinus, Circle, CircleDot, Plus, Minus, Upload,
  Trash2, ArrowLeft, ArrowRight, ArrowUp, ArrowDown, LoaderCircle,
  Search, ChevronsUpDown, Menu,
} from '@lucide/vue';
import 'vuetify/styles';
import '@fontsource-variable/manrope';
import './style.css';
import App from './App.vue';
import { prepareVideoAssets } from './video.js';

const vuetify = createVuetify({
  components: { VApp, VAppBar, VAppBarTitle, VMain, VFooter, VContainer, VRow, VCol,
    VCard, VCardTitle, VCardText, VBtn, VIcon, VChip, VAlert, VProgressLinear,
    VFileInput, VTextField, VTextarea, VSelect, VSlider, VDivider, VItemGroup, VItem,
    VExpansionPanels, VExpansionPanel, VExpansionPanelTitle, VExpansionPanelText, VSpacer },
  directives: { Ripple },
  theme: {
    defaultTheme: 'wrapped',
    themes: {
      wrapped: { dark: true, colors: {
        background:'#0D0D15', surface:'#171722', 'surface-variant':'#242435',
        primary:'#D9F96E', 'on-primary':'#15171B', secondary:'#ADA4F4',
        'on-surface':'#F6F5FF', 'on-background':'#F6F5FF',
        error:'#FF9DAF', info:'#ADA4F4', success:'#D9F96E',
      }},
    },
  },
  defaults: {
    VBtn: { rounded:'lg', elevation:0, variant:'flat', color:'primary' },
    VCard: { rounded:'lg', elevation:0, variant:'outlined' },
    VTextField: { variant:'outlined', density:'comfortable', color:'secondary', hideDetails:'auto' },
    VTextarea: { variant:'outlined', density:'comfortable', color:'secondary', hideDetails:'auto' },
    VSelect: { variant:'outlined', density:'comfortable', color:'secondary', hideDetails:'auto' },
    VFileInput: { variant:'outlined', density:'comfortable', color:'secondary', hideDetails:'auto' },
    VExpansionPanel: { elevation:0, rounded:'lg' },
  },
  icons: {
    defaultSet:'lucide',
    aliases:{
      collapse:ChevronUp, expand:ChevronDown, dropdown:ChevronDown, next:ChevronRight, prev:ChevronLeft,
      close:X, clear:X, delete:Trash2, cancel:CircleX, complete:Check, success:CircleCheck,
      error:CircleAlert, warning:TriangleAlert, info:Info, file:Paperclip, upload:Upload,
      checkboxOff:Square, checkboxOn:SquareCheck, checkboxIndeterminate:SquareMinus,
      radioOff:Circle, radioOn:CircleDot, plus:Plus, minus:Minus, loading:LoaderCircle,
      arrowleft:ArrowLeft, arrowright:ArrowRight, arrowup:ArrowUp, arrowdown:ArrowDown,
      unfold:ChevronsUpDown, menu:Menu, subgroup:ChevronDown, search:Search,
    },
    sets:{lucide:{component:props=>h(props.tag,{},[h(typeof props.icon==='object'||typeof props.icon==='function'?props.icon:Info,{size:20,'aria-hidden':true})])}},
  },
});
prepareVideoAssets().catch(console.warn).finally(()=>createApp(App).use(vuetify).mount('#app'));
