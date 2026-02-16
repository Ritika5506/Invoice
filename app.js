function q(selector, root=document){return root.querySelector(selector)}
function qa(selector, root=document){return Array.from(root.querySelectorAll(selector))}

const itemsBody = q('#itemsBody');
const addItemBtn = q('#addItemBtn');
const generateBtn = q('#generateBtn');
const printBtn = q('#printBtn');
const invoicePreview = q('#invoicePreview');
const form = q('#invoiceForm');

let itemCount = 0;
function addItem(data={desc:'Item Description',hsn:'',qty:1,unit:'Nos',price:0,disc:0,tax:0}){
  itemCount++;
  const tr = document.createElement('tr');
  tr.innerHTML = `
    <td class="sr">${itemCount}</td>
    <td><input name="desc" value="${data.desc}"></td>
    <td><input name="hsn" value="${data.hsn}"></td>
    <td><input name="qty" type="number" min="0" value="${data.qty}"></td>
    <td><input name="unit" value="${data.unit}"></td>
    <td><input name="price" type="number" step="0.01" value="${data.price}"></td>
    <td><input name="disc" type="number" step="0.01" value="${data.disc}"></td>
    <td><input name="tax" type="number" step="0.01" value="${data.tax}"></td>
    <td class="lineAmount">0.00</td>
    <td><button class="remove">Remove</button></td>
  `;
  itemsBody.appendChild(tr);
  tr.querySelectorAll('input').forEach(inp=>inp.addEventListener('input', updateLineAmounts));
  tr.querySelector('.remove').addEventListener('click',()=>{tr.remove(); renumber(); computeTotals();});
  updateLineAmounts();
}

function renumber(){itemCount=0;qa('#itemsBody tr').forEach((tr)=>{itemCount++; tr.querySelector('.sr').textContent=itemCount})}

function updateLineAmounts(){
  qa('#itemsBody tr').forEach(tr=>{
    const qty = parseFloat(tr.querySelector('input[name="qty"]').value) || 0;
    const price = parseFloat(tr.querySelector('input[name="price"]').value) || 0;
    const discPerc = parseFloat(tr.querySelector('input[name="disc"]').value) || 0;
    const taxPerc = parseFloat(tr.querySelector('input[name="tax"]').value) || 0;
    const list = qty * price;
    const afterDisc = list * (1 - discPerc/100);
    const taxAmt = afterDisc * (taxPerc/100);
    const amount = afterDisc + taxAmt;
    tr.querySelector('.lineAmount').textContent = amount.toFixed(2);
  });
  computeTotals();
}

function computeTotals(){
  const rows = qa('#itemsBody tr');
  let subtotal = 0;
  rows.forEach(tr=>{subtotal += parseFloat(tr.querySelector('.lineAmount').textContent) || 0});
  const overallDisc = parseFloat(form.elements['overallDiscount'].value) || 0;
  const discountAmount = overallDisc;
  const total = Math.max(0, subtotal - discountAmount);
  renderTotals({subtotal,discountAmount,total});
}

function renderTotals({subtotal,discountAmount,total}){
  // Update preview totals if shown
  const subEl = invoicePreview.querySelector('.subtotal');
  if(subEl) subEl.textContent = subtotal.toFixed(2);
  const discEl = invoicePreview.querySelector('.discount');
  if(discEl) discEl.textContent = discountAmount.toFixed(2);
  const totalEl = invoicePreview.querySelector('.grandtotal');
  if(totalEl) totalEl.textContent = total.toFixed(2);
  const wordsEl = invoicePreview.querySelector('.amountWords');
  if(wordsEl) wordsEl.textContent = numberToWords(Math.round(total)) + ' Only';
}

addItemBtn.addEventListener('click', ()=>addItem());
form.elements['overallDiscount'].addEventListener('input', computeTotals);

function generateInvoice(){
  // Gather form data
  const fd = new FormData(form);
  const data = {};
  for(const [k,v] of fd.entries()) data[k]=v;
  const items = qa('#itemsBody tr').map(tr=>({
    desc:tr.querySelector('input[name="desc"]').value,
    hsn:tr.querySelector('input[name="hsn"]').value,
    qty:parseFloat(tr.querySelector('input[name="qty"]').value)||0,
    unit:tr.querySelector('input[name="unit"]').value,
    price:parseFloat(tr.querySelector('input[name="price"]').value)||0,
    disc:parseFloat(tr.querySelector('input[name="disc"]').value)||0,
    tax:parseFloat(tr.querySelector('input[name="tax"]').value)||0,
    amount:parseFloat(tr.querySelector('.lineAmount').textContent)||0
  }));

  // Build HTML preview
  const previewHtml = [];
  previewHtml.push(`<div class="inv-header"><div class="inv-company"><h2>${escapeHtml(data.companyName||'Add Company Name')}</h2><div>${escapeHtml(data.companyAddress||'')}</div><div>${escapeHtml(data.companyPhone||'')} ${escapeHtml(data.companyEmail||'')}</div></div><div class="inv-meta"><strong>BILL OF SUPPLY</strong><div>Invoice: ${escapeHtml(data.invoiceNo||'')}</div><div>Date: ${escapeHtml(data.invoiceDate||'')}</div><div>Due: ${escapeHtml(data.dueDate||'')}</div></div></div>`);

  previewHtml.push(`<table class="inv-table"><thead><tr><th>Sr.</th><th>Description</th><th>HSN/SAC</th><th>Qty</th><th>Unit</th><th>List Price</th><th>Disc</th><th>Tax</th><th>Amount</th></tr></thead><tbody>`);
  items.forEach((it,i)=>{
    previewHtml.push(`<tr><td>${i+1}</td><td>${escapeHtml(it.desc)}</td><td>${escapeHtml(it.hsn)}</td><td>${it.qty}</td><td>${escapeHtml(it.unit)}</td><td>${it.price.toFixed(2)}</td><td>${it.disc}%</td><td>${it.tax}%</td><td>${it.amount.toFixed(2)}</td></tr>`)
  });
  previewHtml.push(`</tbody></table>`);

  previewHtml.push(`<div class="totals"><div class="box"><table><tr><td>Subtotal</td><td class="subtotal">0.00</td></tr><tr><td>Discount</td><td class="discount">0.00</td></tr><tr><td><strong>Total</strong></td><td class="grandtotal">0.00</td></tr></table></div></div>`);

  previewHtml.push(`<div class="inv-footer"><div>Amount (in words): <span class="amountWords"></span></div><div>Bank: ${escapeHtml(data.bankName||'')}</div><div>Account: ${escapeHtml(data.bankAccount||'')}</div><div>Terms: ${escapeHtml(data.terms||'')}</div></div>`);

  invoicePreview.innerHTML = previewHtml.join('');
  computeTotals();
}

generateBtn.addEventListener('click', ()=>{generateInvoice();});
printBtn.addEventListener('click', ()=>{ window.print(); });

// Helpers
function escapeHtml(s){return (s||'').toString().replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}

// Simple number to words (supports up to crores)
function numberToWords(num){
  if(num===0) return 'Zero';
  const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen'];
  const b=['','', 'Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety'];
  function inHundreds(n){
    let str='';
    if(n>99){str += a[Math.floor(n/100)] + ' Hundred '; n = n % 100}
    if(n>19){str += b[Math.floor(n/10)] + ' ' + a[n%10] } else { str += a[n] }
    return str.trim();
  }
  const parts=[];
  const crore = Math.floor(num / 10000000); if(crore) {parts.push(inHundreds(crore)+' Crore'); num%=10000000}
  const lakh = Math.floor(num / 100000); if(lakh) {parts.push(inHundreds(lakh)+' Lakh'); num%=100000}
  const thousand = Math.floor(num/1000); if(thousand){parts.push(inHundreds(thousand)+' Thousand'); num%=1000}
  if(num) parts.push(inHundreds(num));
  return parts.join(' ').replace(/\s+/g,' ').trim();
}

// Initialize with one item
addItem({desc:'Item Description 1',hsn:'9983',qty:1,unit:'N.A.',price:10000,disc:10,tax:0});

// Recompute on load
computeTotals();
