import { NextResponse, type NextRequest } from 'next/server'
import { chromium as playwright } from 'playwright-core'
import chromium from '@sparticuz/chromium'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const fechaDesde = searchParams.get('fechaDesde')
  const fechaHasta = searchParams.get('fechaHasta')
  const username = searchParams.get('username')
  const password = searchParams.get('password')

  if (!username || !password) {
    return NextResponse.json({ error: 'Credenciales requeridas', details: 'Debe proporcionar username y password' }, { status: 400 })
  }

  const targetUrl = 'https://arismining.prevsis.com/Login/LoginForm'

  let browser

  try {
    const isProduction = process.env.NODE_ENV === 'production'

    let browserConfig: any = {
      headless: true
    }

    if (isProduction) {
      browserConfig = {
        args: chromium.args,
        executablePath: await chromium.executablePath(),
        headless: true,
        chromiumSandbox: false
      }
    } else {
      browserConfig = {
        headless: true
      }
    }

    browser = await playwright.launch(browserConfig)

    const context = await browser.newContext({
      userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119 Safari/537.36',
      viewport: { width: 1366, height: 768 }
    })
    const page = await context.newPage()

    const response = await page.goto(targetUrl, {
      waitUntil: 'domcontentloaded',
      timeout: 60000
    })

    await page.waitForLoadState('networkidle').catch(() => {})

    const USERNAME = username
    const PASSWORD = password

    let redirectedUrl: string | null = null
    let success = false
    let postClickUrl: string | null = null
    let peopleToday: any[] = []

    try {
      const userLocator = page.locator('#usuario')
      const passLocator = page.locator('#password')

      const hasUser = (await userLocator.count()) > 0
      const hasPass = (await passLocator.count()) > 0

      if (hasUser && hasPass) {
        await userLocator.fill(USERNAME)
        await passLocator.fill(PASSWORD)

        const loginBtn = page.locator('#Login')

        if ((await loginBtn.count()) > 0) {
          await Promise.all([loginBtn.first().click({ timeout: 10000 }), page.waitForLoadState('networkidle').catch(() => {})])
        } else {
          const submit = page.locator('button[type="submit"], input[type="submit"], button:has-text("Ingresar"), a:has-text("Ingresar")')

          if ((await submit.count()) > 0) {
            await Promise.all([submit.first().click({ timeout: 10000 }), page.waitForLoadState('networkidle').catch(() => {})])
          } else {
            await passLocator.press('Enter')
            await page.waitForLoadState('networkidle').catch(() => {})
          }
        }

        // Esperar a que cargue lo suficiente
        await page.waitForTimeout(2000)

        redirectedUrl = page.url()

        // ===== VALIDACIÓN DE CREDENCIALES INCORRECTAS =====

        // 1. Si la URL es la misma del login → no ingresó
        const loginFailedByUrl = redirectedUrl === targetUrl

        // 2. Buscar mensajes de error típicos
        const loginErrorLocator = page.locator('text="Usuario o contraseña incorrectos", text="credenciales inválidas", text="Verifique sus datos"')
        const loginErrorVisible = (await loginErrorLocator.count()) > 0

        if (loginFailedByUrl || loginErrorVisible) {
          return NextResponse.json(
            {
              success: false,
              error: 'Credenciales incorrectas',
              details: 'El sistema rechazó el usuario o la contraseña proporcionados.'
            },
            { status: 401 }
          )
        }

        // Si llegó aquí → LOGIN EXITOSO
        success = true

        // ================================================

        const targetModuleUrl = 'https://arismining.prevsis.com/Acreditacion/Principal?Modulo=56&NmGrupo=Gesti%C3%B3n%20de%20Ingresos.'

        await page.goto(targetModuleUrl, {
          waitUntil: 'domcontentloaded',
          timeout: 60000
        })

        await page.waitForLoadState('networkidle').catch(() => {})
        await page.waitForTimeout(5000)

        const aprobacion = page.locator('#AprobacionIngresos')

        if ((await aprobacion.count()) > 0) {
          await Promise.all([aprobacion.first().click({ timeout: 10000 }), page.waitForLoadState('networkidle').catch(() => {})])
          await page.waitForTimeout(10000)
          postClickUrl = page.url()
        }
      }
    } catch {
      // Ignorar errores internos del login
    }

    // ====== FUNCIÓN VALIDACIÓN FECHAS ======
    function isInDateRange(dateText: string, desde?: string | null, hasta?: string | null) {
      if (!desde && !hasta) return true

      const datePart = dateText.split(' ')[0]
      const timePart = dateText.split(' ')[1] || '00:00'
      const fullDate = `${datePart}T${timePart}`
      const itemDate = new Date(fullDate)

      if (desde && itemDate < new Date(desde)) return false

      if (hasta && itemDate > new Date(hasta)) return false

      return true
    }

    // ====== FUNCIÓN PARA EXTRAER DATOS DE UNA PÁGINA ======
    async function extractCurrentPage() {
      await page.waitForSelector('#tblPersonas tbody tr', { timeout: 30000 })

      return page.evaluate(() => {
        function trimAll(text: string | null | undefined) {
          return (text ?? '').replace(/\s+/g, ' ').trim()
        }

        const table = document.querySelector('#tblPersonas')

        if (!table) return []

        const rows = Array.from(table.querySelectorAll('tbody tr'))

        return rows.map((tr: any) => {
          const cells = tr.querySelectorAll('td')

          return {
            documentNumber: trimAll(cells[0]?.textContent),
            name: trimAll(cells[1]?.textContent),
            date: trimAll(cells[2]?.textContent),
            level: trimAll(cells[3]?.textContent),
            contract: trimAll(cells[4]?.textContent),
            idDotacion: tr.getAttribute('data-id') ?? tr.getAttribute('data-iddotacion') ?? null
          }
        })
      })
    }

    // ====== PAGINACIÓN ======
    for (let pageNum = 1; pageNum <= 10; pageNum++) {
      const rows = await extractCurrentPage()
      const filteredRows = rows.filter((row) => isInDateRange(row.date, fechaDesde, fechaHasta))

      peopleToday.push(...filteredRows)

      const nextLabel = String(pageNum + 1)
      const nextBtn = page.locator(`#page-selection ul li a:has-text("${nextLabel}")`)

      if ((await nextBtn.count()) === 0) break

      await Promise.all([nextBtn.first().click({ timeout: 10000 }), page.waitForLoadState('networkidle').catch(() => {})])

      await page.waitForTimeout(500)
    }

    // ====== DETALLES POR PERSONA ======
    const detailedPeople: any[] = []
    const endpoint = 'https://arismining.prevsis.com/ControlAcceso/GetSolicitudIngreso'

    for (const person of peopleToday) {
      if (!person.idDotacion) {
        detailedPeople.push({ ...person, detalleIngreso: null })
        continue
      }

      try {
        const detailResponse = await context.request.post(endpoint, {
          headers: {
            'X-Requested-With': 'XMLHttpRequest',
            Accept: 'application/json, text/javascript, */*; q=0.01',
            Referer: page.url()
          },
          form: { IdDotacion: person.idDotacion }
        })

        const detailData = detailResponse.ok() ? await detailResponse.json() : null

        detailedPeople.push({ ...person, detalleIngreso: detailData })
      } catch {
        detailedPeople.push({ ...person, detalleIngreso: null })
      }
    }

    peopleToday = detailedPeople

    return NextResponse.json(
      {
        data: peopleToday,
        total: peopleToday.length,
        meta: {
          title: await page.title(),
          status: response?.status() ?? 0,
          page: postClickUrl ?? redirectedUrl ?? page.url()
        }
      },
      { status: 200 }
    )
  } catch (error) {
    return NextResponse.json({ error: 'Scraping error', details: error instanceof Error ? error.message : String(error) }, { status: 500 })
  } finally {
    await browser?.close().catch(() => {})
  }
}
