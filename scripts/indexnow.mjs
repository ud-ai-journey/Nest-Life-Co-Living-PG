// Tells Bing and other IndexNow search engines that pages changed.
// Run after a deploy goes live:  npm run indexnow
const HOST = 'www.nestlifecoliving.com';
const KEY = '45bff99fabd1b0cd891b191c3825a810';
const paths = [
  '/', '/gowlidoddi', '/financial-district',
  '/pg-in-financial-district-hyderabad', '/pg-in-gowlidoddi-hyderabad',
  '/pg-near-q-city-wipro-circle-gachibowli-hyderabad', '/pg-near-waverock-amazon-microsoft-hyderabad',
  '/coliving-for-working-professionals-hyderabad', '/pg-with-food-in-hyderabad',
  '/pg-under-15000-hyderabad', '/coliving-vs-pg-hyderabad', '/pg-rent-hyderabad-it-corridor',
];
const urls = paths.map((p) => `https://${HOST}${p}`);
const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }),
});
console.log('IndexNow:', res.status, res.statusText, '(200/202 = accepted)');
