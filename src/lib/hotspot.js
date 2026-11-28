// Makes a part of a drawing work like a button (mouse, touch and keyboard).
// Use it as v-bind="hotspot('What it does', action)". The look comes from src/styles/scene.css.
export const hotspot = (label, action) => ({
  class: 'hotspot',
  role: 'button',
  tabindex: 0,
  'aria-label': label,
  onClick: action,
  onKeydown: (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      action()
    }
  }
})
