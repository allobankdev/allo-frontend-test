import { computed, ref, toValue, watch } from 'vue'
import type { MaybeRefOrGetter } from 'vue'
import placeholderImage from '@/assets/rocket-placeholder.svg'

/**
 * Fallback gambar dipakai di kartu list dan panel detail.
 * State error di-reset saat URL sumber berubah.
 */
export function useImageFallback (source: MaybeRefOrGetter<string | null>) {
  const imageFailed = ref(false)

  watch(() => toValue(source), () => {
    imageFailed.value = false
  })

  const displayImage = computed(() => {
    const url = toValue(source)
    return imageFailed.value || !url ? placeholderImage : url
  })

  function markImageFailed (): void {
    imageFailed.value = true
  }

  return { displayImage, markImageFailed }
}
