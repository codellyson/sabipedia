<script setup lang="ts">
import type { RichDocument } from '~~/shared/rich-text'

const props = defineProps<{guideId:string;title:string;steps:string[];stepDocuments?:RichDocument[];stepMediaIds?:string[][];requirements:string[]}>()
const emit = defineEmits<{close:[];halfway:[]}>()
const current = ref(0)
const completed = ref<number[]>([])
const storageKey = computed(() => `wikihownaija:progress:${props.guideId}`)

onMounted(() => {
  try { completed.value = JSON.parse(localStorage.getItem(storageKey.value) || '[]') } catch {}
  current.value = Math.max(0, props.steps.findIndex((_, i) => !completed.value.includes(i)))
})
watch(completed, value => { try { localStorage.setItem(storageKey.value, JSON.stringify(value)) } catch {} }, {deep:true})
function next() {
  if (current.value + 1 >= props.steps.length / 2) emit('halfway')
  if (!completed.value.includes(current.value)) completed.value.push(current.value)
  if (current.value < props.steps.length - 1) current.value++
  else emit('close')
}
</script>

<template>
  <Teleport to="body">
    <section class="step-mode" role="dialog" aria-modal="true" :aria-label="`Step-by-step: ${title}`">
      <header class="step-mode-header">
        <button class="step-round" aria-label="Close step-by-step mode" @click="$emit('close')"><UIcon name="i-lucide-x"/></button>
        <div><strong>FOLLOW ALONG</strong><span>Step {{current + 1}} of {{steps.length}}</span></div>
        <span class="step-round step-count" aria-label="Completed steps">{{completed.length}}</span>
      </header>
      <div class="step-mode-progress" aria-hidden="true"><span v-for="(_,i) in steps" :key="i" :class="{done:completed.includes(i),current:i===current}" /></div>
      <main class="step-mode-body">
        <p class="step-mode-number">STEP {{current + 1}}</p>
        <div class="step-mode-instruction"><RichText :document="stepDocuments?.[current]" :text="steps[current]||''" /></div>
        <div v-if="stepMediaIds?.[current]?.length" class="step-mode-images"><img v-for="id in stepMediaIds[current]" :key="id" :src="`/api/media/${id}`" :alt="`Image showing step ${current+1}`"></div>
        <div v-if="requirements.length" class="step-materials"><strong>For this article</strong><span v-for="item in requirements.slice(0,4)" :key="item">{{item}}</span></div>
      </main>
      <footer class="step-mode-actions">
        <button class="secondary" :disabled="current===0" @click="current--"><UIcon name="i-lucide-arrow-left" class="button-icon"/>Back</button>
        <button class="step-next" @click="next">{{current===steps.length-1?'Finish article':'Done · next step'}}<UIcon name="i-lucide-arrow-right" class="button-icon"/></button>
      </footer>
    </section>
  </Teleport>
</template>
