import { expect, test, type Page, type WebSocketRoute } from '@playwright/test'
import type { Snapshot } from '../src/types'

const stopped: Snapshot = {
  status: 'stopped', running: false, dry_run: false, account: null, session_minutes: 0,
  games: [], games_count: 0, cards_remaining_known: null, session_drops: 0,
  auth_pending: false, auth_request: null, last_error: null,
}

async function openWithSocket(page: Page) {
  const sockets: WebSocketRoute[] = []
  await page.routeWebSocket('/api/ws', (socket) => {
    sockets.push(socket)
    socket.send(JSON.stringify({ type: 'init', snapshot: stopped }))
  })
  await page.goto('/')
  await expect(page.getByRole('button', { name: 'Iniciar' })).toBeEnabled()
  return {
    sockets,
    send(event: object) {
      sockets.at(-1)!.send(JSON.stringify(event))
    },
  }
}

test('first setup saves with backend defaults and preserves masked secrets', async ({ page }) => {
  await page.goto('/')
  await page.getByRole('button', { name: 'Configurações' }).click()
  const username = page.getByLabel('Usuário Steam')
  const save = page.getByRole('button', { name: 'Salvar no .env' })
  await expect(username).toHaveValue('')
  await username.fill('playwright-demo')
  await page.getByLabel('Senha', { exact: true }).fill('fixture-password')
  await page.getByLabel('Steam API Key').fill('fixture-key')
  await save.click()
  await expect(page.getByText('Salvo em .env.')).toBeVisible()
  await expect(page.getByLabel('Máx. jogos simultâneos')).not.toHaveValue('')
  await expect(page.getByLabel('Usar biblioteca da conta')).toBeChecked()
  await expect(page.getByLabel('Senha', { exact: true })).toHaveValue('')
  await expect(page.getByRole('button', { name: 'Alterar Steam API Key' })).toBeVisible()
  await page.getByRole('button', { name: 'Alterar Steam API Key' }).click()
  await page.getByRole('button', { name: 'Manter o valor salvo' }).click()
  await expect(save).toBeDisabled()
  await username.fill('playwright-renamed')
  await page.getByRole('button', { name: 'Logs' }).click()
  await page.getByRole('button', { name: 'Configurações' }).click()
  await expect(username).toHaveValue('playwright-renamed')
  await save.click()
  await expect(save).toBeDisabled()
  await expect(page.getByText('Salvo em .env.')).toBeVisible()
  await page.reload()
  await page.getByRole('button', { name: 'Configurações' }).click()
  await expect(username).toHaveValue('playwright-renamed')
  await expect(page.getByRole('button', { name: 'Alterar Steam API Key' })).toBeVisible()
})

test('settings can retry loading and show server validation next to the field', async ({ page }) => {
  let failLoad = true
  await page.route('**/api/settings', async (route) => {
    if (route.request().method() === 'PUT') {
      await route.fulfill({
        status: 422,
        json: { detail: [{ field: 'username', message: 'Fixture validation error' }] },
      })
    } else if (failLoad) {
      await route.fulfill({ status: 503, json: { detail: 'Servidor indisponível' } })
    } else {
      await route.continue()
    }
  })
  await page.goto('/')
  await page.getByRole('button', { name: 'Configurações' }).click()
  await expect(page.getByRole('alert')).toContainText('Servidor indisponível')
  failLoad = false
  await page.getByRole('button', { name: 'Tentar novamente' }).click()
  const username = page.getByLabel('Usuário Steam')
  await username.fill('other-fixture')
  await page.getByRole('button', { name: 'Salvar no .env' }).click()
  await expect(username).toHaveAttribute('aria-invalid', 'true')
  await expect(username).toHaveAccessibleDescription('Fixture validation error')
  await username.fill('fixed-fixture')
  await expect(username).not.toHaveAttribute('aria-invalid')
})

test('dashboard handles dry-run, live games, graceful stop and force stop', async ({ page }) => {
  const live = await openWithSocket(page)
  const running: Snapshot = {
    ...stopped, running: true, status: 'running', dry_run: true, account: 'Demo',
    games: [{ app_id: 570, name: 'Fixture Game', cards_remaining: null, drops: 1, idle_minutes: 119.7 }],
    games_count: 1, session_minutes: 59.7, session_drops: 1,
  }
  await page.route('**/api/bot/start', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ dry_run: true })
    await route.fulfill({ json: { started: true } })
    live.send({ type: 'snapshot', snapshot: running })
  })
  let stops = 0
  await page.route('**/api/bot/stop', async (route) => {
    stops++
    await route.fulfill({ json: { stopping: true } })
    live.send({ type: 'snapshot', snapshot: stops === 1 ? { ...running, status: 'stopping' } : stopped })
  })
  await page.getByRole('checkbox', { name: /Dry run/ }).check()
  await page.getByRole('button', { name: 'Iniciar' }).click()
  await expect(page.getByText('Rodando', { exact: true })).toBeVisible()
  const row = page.getByRole('row', { name: /Fixture Game/ })
  await expect(row).toContainText('?')
  await expect(row).toContainText('2h 0min')
  await expect(page.getByText('1h 0min')).toBeVisible()
  page.once('dialog', (dialog) => dialog.dismiss())
  await page.getByRole('button', { name: 'Parar', exact: true }).click()
  expect(stops).toBe(0)
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Parar', exact: true }).click()
  page.once('dialog', (dialog) => dialog.accept())
  await page.getByRole('button', { name: 'Forçar parada' }).click()
  await expect(page.getByRole('button', { name: 'Iniciar' })).toBeEnabled()
  expect(stops).toBe(2)
})

test('maintenance rejects non-decimal IDs and sends unique app IDs', async ({ page }) => {
  await openWithSocket(page)
  await page.route('**/api/stop-app-ids', async (route) => {
    expect(route.request().postDataJSON()).toEqual({ app_ids: [570, 730] })
    await route.fulfill({ json: { status: 2 } })
  })
  await page.getByText('Manutenção: parar idles do steam-utility').click()
  const ids = page.getByRole('textbox', { name: 'App IDs' })
  const stop = page.getByRole('button', { name: 'Parar processos' })
  await ids.fill('0x23a, 7.3e2')
  await expect(stop).toBeDisabled()
  await ids.fill('570, 730; 570')
  await stop.click()
  await expect(page.getByText('2 processo(s) encerrado(s).')).toBeVisible()
})

test('logs filter, search, copy and clear, then reconnect without a reload', async ({ page, context }) => {
  const live = await openWithSocket(page)
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  live.send({ type: 'log', level: 'INFO', line: 'Started fixture' })
  live.send({ type: 'error', message: 'Fixture stopped' })
  await expect(page.getByLabel('Novos erros')).toBeVisible()
  await page.getByRole('button', { name: /Logs/ }).click()
  await page.getByRole('button', { name: 'ERROR' }).click()
  await expect(page.getByRole('log')).not.toContainText('Started fixture')
  await page.getByRole('searchbox').fill('absent')
  await expect(page.getByText('Nenhuma linha corresponde ao filtro.')).toBeVisible()
  await page.getByRole('searchbox').fill('FIXTURE')
  await page.getByRole('button', { name: 'Copiar' }).click()
  await expect(page.getByRole('button', { name: 'Copiado' })).toBeVisible()
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe('Fixture stopped')
  await page.getByRole('button', { name: 'Limpar tela' }).click()
  await expect(page.getByText('Sem logs ainda.', { exact: false })).toBeVisible()
  await live.sockets[0].close()
  await expect(page.getByRole('alert')).toContainText('tentando reconectar')
  await expect.poll(() => live.sockets.length).toBe(2)
  await expect(page.getByRole('alert')).toHaveCount(0)
})

test('reports show the finished session and download its text', async ({ page }) => {
  const live = await openWithSocket(page)
  await page.getByRole('button', { name: 'Relatório' }).click()
  await expect(page.getByText('Nenhum relatório ainda.', { exact: false })).toBeVisible()
  live.send({ type: 'finished', report: 'Fixture session\nTotal drops: 1' })
  await expect(page.locator('pre')).toContainText('Total drops: 1')
  const downloading = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Baixar .txt' }).click()
  const download = await downloading
  expect(download.suggestedFilename()).toMatch(/^idle_report_.*\.txt$/)
  const stream = await download.createReadStream()
  const chunks = []
  for await (const chunk of stream) chunks.push(chunk)
  expect(Buffer.concat(chunks).toString()).toBe('Fixture session\nTotal drops: 1')
})

test('Steam Guard keeps a retry that comes before the previous HTTP response', async ({ page }) => {
  const live = await openWithSocket(page)
  const dialog = page.getByRole('dialog', { name: 'Steam Guard' })
  const input = dialog.getByLabel('Código Steam Guard')
  await page.route('**/api/auth-code', async (route) => {
    const { code } = route.request().postDataJSON()
    if (code === 'ABCDE') {
      live.send({ type: 'auth_request', is_2fa: true, code_mismatch: true })
      await expect(dialog).toContainText('Código incorreto')
    } else {
      expect(code).toBe('')
    }
    await route.fulfill({ json: { delivered: true } })
  })
  live.send({ type: 'auth_request', is_2fa: true, code_mismatch: false })
  await expect(input).toBeFocused()
  await page.getByRole('button', { name: 'Iniciar' }).evaluate((button) => button.focus())
  await expect(input).toBeFocused()
  await input.fill('abcde')
  await dialog.getByRole('button', { name: 'Confirmar' }).click()
  await expect(input).toHaveValue('')
  await expect(dialog).toContainText('Código incorreto')
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialog).toHaveCount(0)
})

test('Steam Guard dismisses a stale prompt after another tab answers', async ({ page, context }) => {
  const otherPage = await context.newPage()
  const first = await openWithSocket(page)
  const second = await openWithSocket(otherPage)
  const request = { type: 'auth_request', is_2fa: true, code_mismatch: false }
  const dialog = page.getByRole('dialog', { name: 'Steam Guard' })
  const otherDialog = otherPage.getByRole('dialog', { name: 'Steam Guard' })

  let pending = true
  await context.route('**/api/auth-code', async (route) => {
    const { code } = route.request().postDataJSON()
    if (!pending) {
      expect(code).toBe('')
      await route.fulfill({ status: 409, json: { detail: 'No pending Steam Guard request' } })
    } else if (code === '') {
      await route.fulfill({ status: 503, json: { detail: 'Fixture service unavailable' } })
    } else {
      expect(code).toBe('ABCDE')
      pending = false
      await route.fulfill({ json: { delivered: true } })
    }
  })

  first.send(request)
  second.send(request)
  await dialog.getByRole('button', { name: 'Cancelar' }).click()
  await expect(dialog.getByRole('alert')).toHaveText('Fixture service unavailable')

  await otherDialog.getByLabel('Código Steam Guard').fill('abcde')
  await otherDialog.getByRole('button', { name: 'Confirmar' }).click()
  await expect(otherDialog).toBeHidden()

  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await page.getByRole('button', { name: 'Logs' }).click()
  await expect(page.getByRole('log')).toBeVisible()
})

test('mobile navigation stays out of the tab order when closed', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await openWithSocket(page)
  const menu = page.getByRole('button', { name: 'Abrir menu' })
  await page.keyboard.press('Tab')
  await expect(menu).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('button', { name: 'Dashboard' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('button', { name: 'Configurações' }).click()
  await expect(menu).toHaveAttribute('aria-expanded', 'false')
  await expect(page.getByLabel('Usuário Steam')).toBeVisible()
  expect(await page.locator('main').evaluate((main) => main.scrollWidth <= main.clientWidth)).toBe(true)
})
