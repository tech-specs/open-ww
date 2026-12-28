'use strict';
const select=document.getElementById('platform');
const name=navigator.userAgentData?.platform||navigator.platform||'';
function showPackages(){
  for(const item of document.querySelectorAll('[data-os]')){
    item.hidden=!!select.value && item.dataset.os!==select.value;
  }
}
select.value=/^Win/i.test(name)?'windows':/^Mac/i.test(name)&&navigator.maxTouchPoints<2?'mac':
  /^Linux/i.test(name)&&!navigator.userAgent.includes('Android')?'linux':'';
select.onchange=showPackages;
document.getElementById('hint').textContent='Check your processor before installing. This menu uses a local browser hint. You can change it at any time.';
showPackages();
