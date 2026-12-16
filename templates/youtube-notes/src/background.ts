const sidePanel = (chrome as any).sidePanel
const sidebarAction = (globalThis as any).browser?.sidebarAction

if (sidePanel?.setPanelBehavior) {
  void sidePanel.setPanelBehavior({openPanelOnActionClick: true})
} else if (sidebarAction?.toggle) {
  chrome.action.onClicked.addListener(() => {
    void sidebarAction.toggle()
  })
}
