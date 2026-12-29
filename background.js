// Browsers without a side panel get the same settings in a tab
if (chrome.sidePanel) chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
else chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: 'panel.html' }));

chrome.commands.onCommand.addListener(async (name) => {
  if (name !== 'toggle') return;
  const { off } = await chrome.storage.local.get('off');
  chrome.storage.local.set({ off: !off });
});
