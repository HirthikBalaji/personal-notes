document.addEventListener("nav", () => {
  const leftSidebar = document.querySelector(".sidebar.left") as HTMLElement | null
  const rightSidebar = document.querySelector(".sidebar.right") as HTMLElement | null

  // Load saved states
  const leftCollapsed = localStorage.getItem("sidebar-left-collapsed") === "true"
  const rightCollapsed = localStorage.getItem("sidebar-right-collapsed") === "true"

  if (leftCollapsed && leftSidebar) {
    document.body.classList.add("sidebar-left-collapsed")
  } else {
    document.body.classList.remove("sidebar-left-collapsed")
  }
  
  if (rightCollapsed && rightSidebar) {
    document.body.classList.add("sidebar-right-collapsed")
  } else {
    document.body.classList.remove("sidebar-right-collapsed")
  }

  // Handle Left Toggle
  let leftToggle = document.getElementById("sidebar-toggle-left")
  if (leftSidebar) {
    if (!leftToggle) {
      leftToggle = document.createElement("div")
      leftToggle.id = "sidebar-toggle-left"
      leftToggle.className = "sidebar-toggle"
      leftToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>`
      document.body.appendChild(leftToggle)

      leftToggle.addEventListener("click", () => {
        const collapsed = document.body.classList.toggle("sidebar-left-collapsed")
        localStorage.setItem("sidebar-left-collapsed", String(collapsed))
      })
    }
    leftToggle.style.display = ""
  } else if (leftToggle) {
    leftToggle.style.display = "none"
  }

  // Handle Right Toggle
  let rightToggle = document.getElementById("sidebar-toggle-right")
  if (rightSidebar) {
    if (!rightToggle) {
      rightToggle = document.createElement("div")
      rightToggle.id = "sidebar-toggle-right"
      rightToggle.className = "sidebar-toggle"
      rightToggle.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>`
      document.body.appendChild(rightToggle)

      rightToggle.addEventListener("click", () => {
        const collapsed = document.body.classList.toggle("sidebar-right-collapsed")
        localStorage.setItem("sidebar-right-collapsed", String(collapsed))
      })
    }
    rightToggle.style.display = ""
  } else if (rightToggle) {
    rightToggle.style.display = "none"
  }
})
