// A view is an article being opened. A read is staying this long and getting halfway through it.
export const readSeconds = 30
export const readHelp = `A read is someone who stayed at least ${readSeconds} seconds and got halfway. Your own visits and editors’ visits are not counted.`
export type ReadEvent = 'view' | 'read'
export type ReadTotals = { views: number; reads: number }

const count = (n: number, word: string) => `${n.toLocaleString('en-NG')} ${n === 1 ? word : `${word}s`}`
export const viewsLabel = (n: number) => count(n, 'view')
export const readsLabel = (n: number) => count(n, 'read')
