import test from 'node:test'
import assert from 'node:assert/strict'
import { bosses, items } from '../src/data/index.ts'
import { getItemSourceCategory, getItemSourceFacets, normalizeSourceFacet } from '../src/lib/itemSources.ts'
import type { Item } from '../src/types/item.ts'

function makeItem(sources: string[]): Item {
  return {
    id: 999001,
    name: 'Test Item',
    type: 'material',
    rarity: 'white',
    tooltip: 'test',
    sources,
  }
}

test('normalizeSourceFacet trims spacing and normalizes separators', () => {
  assert.equal(normalizeSourceFacet('  Sold   by-  Traveling Merchant  '), 'Sold by: Traveling Merchant')
  assert.equal(normalizeSourceFacet('Found in :  Surface Chest'), 'Found in: Surface Chest')
})

test('getItemSourceFacets normalizes entries and drops blanks', () => {
  const facets = getItemSourceFacets(makeItem(['  Sold by- NPC  ', '   ', 'Dropped by : Eye of Cthulhu']))
  assert.deepEqual(facets, ['Sold by: NPC', 'Dropped by: Eye of Cthulhu'])
})

test('getItemSourceCategory uses deterministic precedence', () => {
  assert.equal(getItemSourceCategory(makeItem(['Crafted at Iron Anvil', 'Dropped by boss'])), 'crafted')
  assert.equal(getItemSourceCategory(makeItem(['Sold by Merchant', 'Event reward'])), 'vendor')
  assert.equal(getItemSourceCategory(makeItem(['Event: Pumpkin Moon'])), 'event')
  assert.equal(getItemSourceCategory(makeItem(['Dropped by Skeletron'])), 'drop')
  assert.equal(getItemSourceCategory(makeItem(['World generation'])), 'exploration')
})

test('Kraken appears as a Duke Fishron drop in the catalog and boss guide', () => {
  const kraken = items.find((item) => item.name === 'Kraken')
  assert.ok(kraken)
  assert.equal(getItemSourceCategory(kraken), 'drop')
  assert.ok(kraken.enemyDrops?.includes('Duke Fishron'))
  assert.ok(getItemSourceFacets(kraken).includes('Duke Fishron (14.29% drop)'))
  assert.ok(bosses.find((boss) => boss.name === 'Duke Fishron')?.drops.includes('Kraken'))
})
