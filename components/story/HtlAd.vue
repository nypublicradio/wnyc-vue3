<script setup lang="ts">
const props = defineProps({
  slotClass: {
    type: String,
    default: "",
  },
  layout: {
    type: String,
    default: "",
  },
  fineprint: {
    type: String,
    default: "WNYC is funded by sponsors and member donations",
  },
  fineprintClass: {
    type: String,
    default: "",
  },
})

const sensitiveContent = useSensitiveContent()
</script>

<template>
  <div>
    <div :class="`ad-wrapper ${sensitiveContent ? '' : layout}`">
      <div v-if="!sensitiveContent" :class="props.slotClass"></div>
    </div>
    <p
      v-if="props.fineprint && !sensitiveContent"
      :class="`type-fineprint text-center ${props.fineprintClass || ''}`"
      class="mt-3"
    >
      {{ props.fineprint }}
    </p>
  </div>
</template>
<style lang="scss">
.ad-wrapper {
  max-width: 100%;
  overflow: hidden;
  display: flex;
  justify-content: center;
  iframe {
    max-width: 100%;
  }
}

.ad-wrapper.leaderboard .htl-ad-gpt {
  min-width: 320px;
  min-height: 50px;
  margin: 40px auto;
}

.ad-wrapper.wide {
  min-width: 300px;
  min-height: 250px;
  @include media(">sm") {
    min-width: 728px;
    min-height: 90px;
  }
}

.ad-wrapper.rectangle {
  min-width: 300px;
  min-height: 250px;
}
</style>
