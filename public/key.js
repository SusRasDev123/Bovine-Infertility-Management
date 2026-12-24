(function(){var f=window.fetch.bind(window);window.fetch=function(u,o){o=o||{};if(String(u).indexOf('/api')<0)return f(u,o);
var k=localStorage.getItem('bfc_key')||prompt('Enter the team access key')||'';localStorage.setItem('bfc_key',k);
o.headers=Object.assign({},o.headers,{'x-key':encodeURIComponent(k)});
return f(u,o).then(function(r){if(r.status==401)localStorage.removeItem('bfc_key');return r})}})();

