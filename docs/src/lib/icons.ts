import octicon from '@iconify-json/octicon/icons.json'
import simpleIcons from '@iconify-json/simple-icons/icons.json'
import spinners from '@iconify-json/svg-spinners/icons.json'
import tabler from '@iconify-json/tabler/icons.json'
import uil from '@iconify-json/uil/icons.json'
import { addCollection } from '@iconify/react'

/**
 * Icons are fetched at runtime by default, which leaves the server-rendered
 * markup empty. Registering the collections at build time lets the UI library
 * emit real <svg> elements without hydrating any React island.
 */
for (const collection of [tabler, uil, simpleIcons, octicon, spinners]) {
  addCollection(collection)
}
