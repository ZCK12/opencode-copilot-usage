import plugin from "@opencode/plugin"
import ui from "@opencode/ui"

const REFRESH_SECONDS = 5 * 60
const ANCHOR = "copilot-usage-anchor"
const QUERY = "{reset: .quota_reset_date_utc} + (.quota_snapshots.premium_interactions | {used: .credits_used, total: .entitlement})"

type Usage = { used: number; total: number; reset: string }

const group = (value: number) => String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ",")

export default plugin.defineWindow((ctx) => {
  const Process = ctx.GetService("Process")
  const Popover = ctx.GetService("Popover")
  const changed = ctx.CreateSignal()

  let usage: Usage | null = null
  let error = ""
  let loading = false

  async function refresh() {
    if (loading) return
    loading = true
    changed.Fire()
    try {
      const result = await Process.RunAsync({
        program: "gh",
        args: ["api", "/copilot_internal/user", "--jq", QUERY],
        timeout: 30,
      })
      if (!result.ok) throw new Error(result.error || result.stderr.trim() || "gh did not respond")
      const next = JSON.parse(result.stdout) as Usage
      if (typeof next.used !== "number" || !(next.total > 0)) throw new Error("No AI credit allowance found")
      usage = next
      error = ""
    } catch (cause) {
      error = cause instanceof Error ? cause.message : String(cause)
    } finally {
      loading = false
      changed.Fire()
    }
  }

  function percent(current: Usage) {
    return Math.floor((current.used / current.total) * 100)
  }

  function tone(value: number) {
    if (value >= 90) return "danger"
    if (value >= 75) return "warning"
    return "success"
  }

  function resetText(current: Usage) {
    const days = Math.max(0, Math.ceil((Date.parse(current.reset) - Date.now()) / 86_400_000))
    return `Resets in ${days} ${days === 1 ? "day" : "days"} on ${current.reset.slice(0, 10)} UTC`
  }

  ctx.AddSlot({
    id: "indicator",
    at: "titlebar.end",
    render: (view) =>
      view.Memo("indicator", `${changed.Version()}:${view.dark}`, () => {
        const value = usage ? percent(usage) : 0
        const button = ui.row(
          {
            key: ANCHOR,
            h: 24,
            px: 8,
            gap: 6,
            align: "center",
            radius: 6,
            hover: "surface-hover",
            press: "surface-press",
            role: "button",
            focusable: true,
            label: usage ? `Copilot usage: ${value}%` : "Copilot usage",
            help: usage ? `Copilot: ${group(usage.used)} / ${group(usage.total)} AI credits` : error || "Loading Copilot usage",
            onPress: view.Handler(() => Popover.Toggle({ id: "details", anchorKey: ANCHOR, align: "end", gap: 6 })),
          },
          [
            ui.progressCircle({ percentage: Math.min(value, 100), progress: `status-${tone(value)}` }),
            ui.text(usage ? `${value}%` : error ? "!" : "…", { size: 12, color: "text-muted", tabular: true, noWrap: true }),
          ],
        )
        // The host replaces a slot root's key, so the popover anchor has to be a child.
        return ui.row({ align: "center" }, [button])
      }),
  })

  ctx.AddPopover({
    id: "details",
    title: "Copilot usage",
    render: (view) =>
      view.Memo("details", `${changed.Version()}:${view.dark}`, () =>
        ui.col({ w: 280, pad: 12, gap: 10, radius: 6, fill: "surface-1", shadow: "floating" }, [
          ...(usage
            ? [
                ui.text(`${group(usage.used)} / ${group(usage.total)} AI credits`, { color: "text-strong", tabular: true }),
                ui.progressBar({
                  w: "full",
                  value: Math.min(usage.used, usage.total),
                  max: usage.total,
                  tone: tone(percent(usage)),
                  label: "Copilot AI credits used",
                }),
                ui.text(resetText(usage), { size: 12, color: "text-weak" }),
              ]
            : []),
          ...(error ? [ui.text(`Could not refresh: ${error}`, { size: 12, color: "status-danger", wrap: true })] : []),
          ui.button({ text: "Refresh", size: "small", loading, onPress: view.Handler(() => void refresh()) }),
        ]),
      ),
  })

  ctx.AddCommand({
    id: "refresh",
    title: "Copilot: Refresh usage",
    run: () => void refresh(),
  })

  task.spawn(async () => {
    while (true) {
      await refresh()
      await task.wait(REFRESH_SECONDS)
    }
  })
})
