import { onBeforeUnmount } from 'vue'

export function useAbortController () {
  let controller: AbortController | null = null

  function nextSignal (): AbortSignal {
    controller?.abort()
    controller = new AbortController()

    return controller.signal
  }

  onBeforeUnmount(() => {
    controller?.abort()
  })

  return { nextSignal }
}
