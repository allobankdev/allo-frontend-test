import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import RocketFilterBar from '../RocketFilterBar.vue'

function mountFilterBar (overrides: Partial<InstanceType<typeof RocketFilterBar>['$props']> = {}) {
  const vuetify = createVuetify({ components, directives })
  return mount(RocketFilterBar, {
    props: {
      filters: {
        search: '',
        family: 'all',
        status: 'all',
        reusableOnly: false,
      },
      families: ['Falcon', 'Starship'],
      filteredCount: 13,
      totalCount: 13,
      hasActiveFilters: false,
      ...overrides,
    },
    global: {
      plugins: [vuetify],
    },
  })
}

describe('RocketFilterBar', () => {
  it('shows count summary and emits add-rocket when Add Rocket button is clicked', async () => {
    const wrapper = mountFilterBar()

    expect(wrapper.find('[data-testid="results-summary"]').text()).toBe('Showing 13 of 13 rockets')
    expect(wrapper.find('[data-testid="reset-filters-button"]').exists()).toBe(false)

    await wrapper.find('[data-testid="add-rocket-button"]').trigger('click')
    expect(wrapper.emitted('add-rocket')).toHaveLength(1)
  })

  it('emits filter updates on search input and shows reset when filters are active', async () => {
    const wrapper = mountFilterBar({
      filteredCount: 3,
      hasActiveFilters: true,
    })

    expect(wrapper.find('[data-testid="results-summary"]').text()).toBe('Showing 3 of 13 rockets')

    const input = wrapper.find('[data-testid="filter-search"] input')
    await input.setValue('Starship')
    expect(wrapper.emitted('update:filters')?.[0]).toEqual([{ search: 'Starship' }])

    await wrapper.find('[data-testid="reset-filters-button"]').trigger('click')
    expect(wrapper.emitted('reset')).toHaveLength(1)
  })
})
