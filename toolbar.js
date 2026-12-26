const systemTheme = matchMedia("(prefers-color-scheme: dark)")
const root = document.documentElement
const schemes = ["system", "light", "dark"]
const faces = ["sans", "serif", "mono"]
const sizes = [87.5, 100, 112.5, 125, 137.5, 150, 175, 200]

function resolvedTheme(preference) {
  if (preference === "light" || preference === "dark") return preference
  return systemTheme.matches ? "dark" : "light"
}

function setTheme(preference) {
  const scheme = schemes.includes(preference) ? preference : "system"
  root.dataset.theme = scheme === "system" ? "auto" : scheme
  root.dataset.scheme = scheme
  const button = document.querySelector("#appearance")
  if (button) {
    const next = scheme === "system" ? "light" : scheme === "light" ? "dark" : "system"
    button.title = "Colour scheme · " + scheme + " · switch to " + next
    button.setAttribute("aria-label", button.title)
  }
}

let preference
try { preference = localStorage.getItem("udos-theme") } catch {}
if (!schemes.includes(preference)) preference = "system"
setTheme(preference)
systemTheme.addEventListener("change", () => {
  if (preference === "system") setTheme("system")
})
document.addEventListener("DOMContentLoaded", () => {
  const button = document.querySelector("#appearance")
  setTheme(preference)
  if (!button) return
  button.hidden = false
  button.addEventListener("click", () => {
    preference = preference === "system" ? "light" : preference === "light" ? "dark" : "system"
    setTheme(preference)
    try { localStorage.setItem("udos-theme", preference) } catch {}
  })
})

let face = "serif"
let size = 100
try {
  const storedFace = localStorage.getItem("udos-reading-face")
  const storedSize = Number(localStorage.getItem("udos-reading-size"))
  if (faces.includes(storedFace)) face = storedFace
  if (sizes.includes(storedSize)) size = storedSize
} catch {}
function applyReading() {
  root.dataset.reading = face
  root.dataset.size = String(size)
}
applyReading()
document.addEventListener("DOMContentLoaded", () => {
  const picker = document.querySelector("#face")
  const menu = document.querySelector("#faces")
  const smaller = document.querySelector("#smaller")
  const larger = document.querySelector("#larger")
  const scale = document.querySelector("#scale")
  if (!picker || !menu || !smaller || !larger || !scale) return
  function refresh() {
    applyReading()
    for (const option of menu.children) {
      const selected = option.dataset.face === face
      option.setAttribute("aria-pressed", String(selected))
      if (selected) {
        picker.title = "Reading font · " + option.textContent
        picker.setAttribute("aria-label", picker.title)
      }
    }
    smaller.disabled = size === sizes[0]
    larger.disabled = size === sizes[sizes.length - 1]
    scale.textContent = size + "%"
    scale.setAttribute("aria-label", size + "% · Reset text size")
  }
  function changeSize(value) {
    size = value
    refresh()
    try { localStorage.setItem("udos-reading-size", size) } catch {}
  }
  function showMenu(open) {
    menu.hidden = !open
    picker.setAttribute("aria-expanded", String(open))
  }
  picker.onclick = () => showMenu(menu.hidden)
  for (const option of menu.children) {
    option.onclick = () => {
      face = option.dataset.face
      showMenu(false)
      refresh()
      picker.focus()
      try { localStorage.setItem("udos-reading-face", face) } catch {}
    }
  }
  document.addEventListener("keydown", event => {
    if (!menu.hidden && event.key === "Escape") {
      showMenu(false)
      picker.focus()
    }
  })
  function dismiss(event) {
    if (!menu.contains(event.target) && !picker.contains(event.target)) showMenu(false)
  }
  document.addEventListener("click", dismiss)
  document.addEventListener("focusin", dismiss)
  smaller.onclick = () => changeSize(sizes[sizes.indexOf(size) - 1])
  larger.onclick = () => changeSize(sizes[sizes.indexOf(size) + 1])
  scale.onclick = () => changeSize(100)
  refresh()
  document.querySelector(".reading-tools").hidden = false
})
