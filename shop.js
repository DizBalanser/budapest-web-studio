const $ = id => document.getElementById(id);
const booking = document.body.classList.contains('barber');
const dialog = $('checkout');
const form = $('selection');
const rows = [...document.querySelectorAll('.product')];
const money = n => new Intl.NumberFormat('hu-HU', {useGrouping:'always'}).format(n) + ' Ft';
let service = 0;
const quantities = rows.map(() => 0);
function refresh() {
  let total = 0;
  const summary = [];
  rows.forEach((row,i) => {
    const n = booking ? Number(service === i) : quantities[i];
    if (!booking) {
      row.querySelector('output').value = n;
      row.querySelector('.minus').disabled = !n;
      row.querySelector('.plus').disabled = n >= 9;
    }
    if (n) {
      total += Number(row.dataset.price)*n;
      summary.push((booking ? '' : n+' × ')+row.querySelector('h3').textContent);
    }
  });
  $('items').textContent = summary.join(' · ');
  $('total').textContent = money(total);
  if (!booking) {
    $('basket').hidden = !total || dialog.open;
    $('basket').textContent = 'Review order ('+quantities.reduce((a,b)=>a+b,0)+')  ·  '+money(total)+' →';
  }
}
function openReview() {
  form.hidden = false;
  $('finish').hidden = true;
  $('title').textContent = booking ? 'Choose a time' : 'Your pickup';
  dialog.showModal();
  refresh();
}
if (booking) {
  const format = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Budapest', weekday:'short',day:'numeric',month:'short'});
  for (let i=1;i<=7;i++) {
    const label = format.format(new Date(Date.now()+i*86400000));
    $('date').add(new Option(label,label));
  }
  rows.forEach((row,i)=>row.querySelector('button').onclick=()=>{service=i;openReview()});
} else {
  rows.forEach((row,i)=> {
    for (const [selector,delta] of [['.minus',-1],['.plus',1]]) {
      row.querySelector(selector).onclick=()=>{quantities[i]+=delta;refresh()};
    }
  });
  $('basket').onclick = openReview;
}
$('close').onclick = () => dialog.close();
dialog.onclose = refresh;
$('edit').onclick = () => dialog.close();
form.onsubmit = e => {
  e.preventDefault();
  $('title').textContent = 'Demo complete';
  $('summary').textContent = booking ? $('date').value+' · '+$('slot').value+' · Budapest' : $('slot').value;
  form.hidden = true;
  $('finish').hidden = false;
  $('done').focus();
};
$('done').onclick = () => dialog.close();
dialog.addEventListener('close',()=> {
  if (!$('finish').hidden) {
    quantities.fill(0);
    form.reset();
    refresh();
  }
});
refresh();
