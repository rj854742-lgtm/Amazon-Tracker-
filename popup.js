document.getElementById('scrape').onclick = async () => {
  const [tab] = await chrome.tabs.query({active:true,currentWindow:true});
  await chrome.scripting.executeScript({
    target:{tabId:tab.id},
    files:['scrape.js']
  });
  chrome.tabs.sendMessage(tab.id,{action:'scrapeNow'});
};
