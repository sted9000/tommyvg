// The playground games. Each one is loaded only when you open it, so the rest of the site stays fast.
export const GAMES = {
  playset: () => import('./playset.js'),
  swings: () => import('./swing.js'),
  slide: () => import('./slide.js'),
  tanbark: () => import('./tanbark.js')
}
