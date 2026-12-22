type SidebarAction = {toggle: () => Promise<void>}

const firefoxSidebar = (
  globalThis as {browser?: {sidebarAction?: SidebarAction}}
).browser?.sidebarAction

chrome.action.onClicked.addListener((tab) => {
  if (chrome.sidePanel) {
    void chrome.sidePanel.open({windowId: tab.windowId})
  } else {
    void firefoxSidebar?.toggle()
  }
})
