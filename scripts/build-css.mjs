// After tsc: join the upstream stylesheet with the fork's stylesheets, then inline the result into
// dist/styles.js. Scootch's component injects that string at runtime, so the CSS must travel with it.
// Upstream's src/scootch.css and src/styles.js are left untouched: a sync can replace them.
import fs from 'node:fs'
import path from 'node:path'

const read = (file) => fs.readFileSync(file, 'utf8')

const forkDir = 'src/fork'
const forkFiles = fs
  .readdirSync(forkDir)
  .filter((file) => file.endsWith('.css'))
  .sort()
  .map((file) => path.join(forkDir, file))
// The theme is the override layer: keep it after every other fork stylesheet, whatever
// else the fork adds. The rest stay in name order so the output is stable.
const themeFiles = forkFiles.filter((file) => path.basename(file) === 'theme.css')
const otherFiles = forkFiles.filter((file) => path.basename(file) !== 'theme.css')
const files = ['src/scootch.css', ...otherFiles, ...themeFiles]
const css = files.map(read).join('\n')

fs.writeFileSync('dist/scootch.css', css)

// dist/styles.js is compiled from src/styles.js: one CSS string, then the useStyles hook
const stylesFile = 'dist/styles.js'
const styles = read(stylesFile)
const line = /^export const CSS = .*$/m
if (!line.test(styles)) throw new Error('build-css: no CSS export in ' + stylesFile)
fs.writeFileSync(stylesFile, styles.replace(line, 'export const CSS = ' + JSON.stringify(css)))

// A silent miss here means a package with no fork styles: fail the build instead
const written = read(stylesFile)
if (read('dist/scootch.css') !== css || !written.includes(JSON.stringify(css))) {
  throw new Error('build-css: inlined CSS does not match dist/scootch.css')
}

console.log('build-css: ' + css.length + ' bytes from ' + files.length + ' files -> dist/scootch.css, dist/styles.js')
