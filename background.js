// Browsers without a side panel get the same settings in a tab
if (chrome.sidePanel) chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
else chrome.action.onClicked.addListener(() => chrome.tabs.create({ url: 'panel.html' }));
