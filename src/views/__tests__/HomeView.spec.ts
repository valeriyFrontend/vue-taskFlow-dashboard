import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import HomePage from '@/pages/home/ui/HomePage.vue'

describe('HomePage', () => {
  it('renders TaskFlow dashboard heading', () => {
    setActivePinia(createPinia())
    const wrapper = mount(HomePage)
    expect(wrapper.text()).toContain('TaskFlow Dashboard')
  })
})
