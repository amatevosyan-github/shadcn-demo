<script setup lang="ts">
import type { CheckboxRootEmits, CheckboxRootProps } from "reka-ui"
import type { HTMLAttributes } from "vue"
import { reactiveOmit } from "@vueuse/core"
import { Check } from "lucide-vue-next"
import { CheckboxIndicator, CheckboxRoot, useForwardPropsEmits } from "reka-ui"
import { cn } from "@/lib/utils"

const props = withDefaults(
  defineProps<CheckboxRootProps & { class?: HTMLAttributes["class"]; readonly?: boolean }>(),
  {
    readonly: false
  }
)
const emits = defineEmits<CheckboxRootEmits>()

const delegatedProps = reactiveOmit(props, "class", "readonly")

const forwarded = useForwardPropsEmits(delegatedProps, emits)
</script>

<template>
  <CheckboxRoot
    data-slot="checkbox"
    v-bind="forwarded"
    :data-readonly="props.readonly || undefined"
    :tabindex="props.readonly ? -1 : undefined"
    :aria-hidden="props.readonly ? 'true' : undefined"
    :class="
      cn(
        'overflow-hidden peer border-input data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground data-[state=checked]:border-primary focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive size-4 shrink-0 rounded-[4px] border shadow-xs transition-shadow outline-none focus-visible:ring-[3px] disabled:cursor-not-allowed disabled:opacity-50',
        props.readonly ? 'pointer-events-none select-none focus-visible:ring-0 focus-visible:border-transparent' : '',
        props.class
      )"
  >

  <Transition name="fade-slide">
    <CheckboxIndicator :key="Number(props.modelValue)"
      data-slot="checkbox-indicator"
      class="grid place-content-center text-current transition-none"
    >
      <slot>
        
        <Check class="size-3.5" />
      </slot>
    </CheckboxIndicator>
  </Transition>
   
  </CheckboxRoot>
</template>
<style>
/* Empty State Fade Animation */
.fade-slide-enter-active {
  transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.fade-slide-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 1, 1);
}

.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(20px);
}

.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>