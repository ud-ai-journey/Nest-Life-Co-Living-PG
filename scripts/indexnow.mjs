// Tells Bing and other IndexNow search engines that pages changed.
// Run after a deploy goes live:  npm run indexnow
const HOST = 'www.nestlifecoliving.com';
const KEY = '45bff99fabd1b0cd891b191c3825a810';
const urls = ['/', '/gowlidoddi', '/financial-district'].map((p) => `https://${HOST}${p}`);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log('IndexNow:', res.status, res.statusText, '(200/202 = accepted)');
