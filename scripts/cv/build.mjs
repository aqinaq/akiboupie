// Prints cv.html to PDF with the installed Google Chrome.
//   node scripts/cv/build.mjs                      -> public/Akbope_Bakytkeldy_CV.pdf (website copy)
//   CV_PHONE="+7 ..." node scripts/cv/build.mjs    -> also tmp/cv/Akbope_Bakytkeldy_CV.pdf (for applications)
// The phone number and the full language list are only in the application copy; tmp/ is not committed.
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import process from 'node:process'

const chrome = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const root = new URL('../../', import.meta.url)
function print(out, params = {}) {
  const page = new URL('cv.html', import.meta.url)
  page.search = new URLSearchParams(params)
  execFileSync(chrome, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', `--print-to-pdf=${fileURLToPath(new URL(out, root))}`, page.href], { stdio: 'ignore', timeout: 40000 })
  console.log(out)
}
print('public/Akbope_Bakytkeldy_CV.pdf')
if (process.env.CV_PHONE) print('tmp/cv/Akbope_Bakytkeldy_CV.pdf', { phone: process.env.CV_PHONE })
