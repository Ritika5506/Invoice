import React, {useState, useEffect} from 'react'

export default function InvoiceEditor({company,onGenerate,onSave}){
  const [form, setForm] = useState({
    invoiceNo:'INV-001',
    invoiceDate:'',
    dueDate:'',
    billName:'',
    billAddress:'',
    projectName:'',
    projectDesc:'',
    overallDiscount:0,
    bankName:'',
    bankAccount:'',
    terms:''
  })
  const [items, setItems] = useState([{desc:'Item 1',hsn:'',qty:1,unit:'Nos',price:0,disc:0,tax:0}])

  function addItem(){setItems([...items,{desc:'',hsn:'',qty:1,unit:'Nos',price:0,disc:0,tax:0}])}
  function updateItem(i,field,val){
    const arr=[...items]
    arr[i] = {...arr[i], [field]: val}
    setItems(arr)
  }
  function removeItem(i){setItems(items.filter((_,idx)=>idx!==i))}

  function computeTotals(itemsList, overallDiscount){
    let subtotal=0
    itemsList.forEach(it=>{
      const list = (Number(it.qty)||0)*(Number(it.price)||0)
      const afterDisc = list*(1-(Number(it.disc)||0)/100)
      const tax = afterDisc*(Number(it.tax)||0)/100
      subtotal += afterDisc+tax
    })
    const discountAmount = Number(overallDiscount)||0
    const total = Math.max(0, subtotal - discountAmount)
    return {subtotal,discountAmount,total}
  }

  function generate(e){
    if(e) e.preventDefault()
    const totals = computeTotals(items, form.overallDiscount)
    const payload = {company,form,items,totals}
    if(onGenerate) onGenerate(payload)
    return payload
  }

  // live preview: generate when form or items change (debounced)
  useEffect(()=>{
    const t = setTimeout(()=>generate(), 250)
    return ()=>clearTimeout(t)
  },[form, items, company])

  return (
    <form className="invoice-editor" onSubmit={generate}>
      <h3>Invoice</h3>
      <div className="row">
        <input placeholder="Invoice No" value={form.invoiceNo} onChange={e=>setForm({...form,invoiceNo:e.target.value})} />
        <input type="date" value={form.invoiceDate} onChange={e=>setForm({...form,invoiceDate:e.target.value})} />
        <input type="date" value={form.dueDate} onChange={e=>setForm({...form,dueDate:e.target.value})} />
      </div>

      <h4>Billing</h4>
      <input placeholder="Bill To (Name)" value={form.billName} onChange={e=>setForm({...form,billName:e.target.value})} />
      <input placeholder="Billing Address" value={form.billAddress} onChange={e=>setForm({...form,billAddress:e.target.value})} />

      <h4>Project / Invoice Info</h4>
      <input placeholder="Project Name" value={form.projectName} onChange={e=>setForm({...form,projectName:e.target.value})} />
      <input placeholder="Project Description" value={form.projectDesc} onChange={e=>setForm({...form,projectDesc:e.target.value})} />

      <h4>Items</h4>
      <div className="items-header">
        <div>Description</div>
        <div>HSN</div>
        <div>Qty</div>
        <div>Unit</div>
        <div>Price</div>
        <div>Disc%</div>
        <div>Tax%</div>
        <div>Amount</div>
        <div>Action</div>
      </div>
      {items.map((it,i)=> {
        const qty = Number(it.qty)||0
        const price = Number(it.price)||0
        const afterDisc = qty*price*(1-(Number(it.disc)||0)/100)
        const tax = afterDisc*(Number(it.tax)||0)/100
        const lineAmount = afterDisc + tax
        return (
        <div className="item-row" key={i}>
          <input placeholder="Description" value={it.desc} onChange={e=>updateItem(i,'desc',e.target.value)} />
          <input placeholder="HSN" value={it.hsn} onChange={e=>updateItem(i,'hsn',e.target.value)} />
          <input type="number" min="0" value={it.qty} onChange={e=>updateItem(i,'qty',e.target.value)} />
          <input placeholder="Unit" value={it.unit} onChange={e=>updateItem(i,'unit',e.target.value)} />
          <input type="number" step="0.01" value={it.price} onChange={e=>updateItem(i,'price',e.target.value)} />
          <input type="number" step="0.01" value={it.disc} onChange={e=>updateItem(i,'disc',e.target.value)} />
          <input type="number" step="0.01" value={it.tax} onChange={e=>updateItem(i,'tax',e.target.value)} />
          <div className="line-amount">{lineAmount.toFixed(2)}</div>
          <button type="button" onClick={()=>removeItem(i)}>Remove</button>
        </div>)
      })}
      <button type="button" onClick={addItem}>Add Item</button>

      <h4>Totals & Bank</h4>
      <div className="row">
        <input type="number" placeholder="Overall Discount" value={form.overallDiscount} onChange={e=>setForm({...form,overallDiscount:e.target.value})} />
      </div>
      <div className="row">
        <input placeholder="Bank Name" value={form.bankName} onChange={e=>setForm({...form,bankName:e.target.value})} />
        <input placeholder="Account Number" value={form.bankAccount} onChange={e=>setForm({...form,bankAccount:e.target.value})} />
      </div>

      <h4>Terms</h4>
      <textarea value={form.terms} onChange={e=>setForm({...form,terms:e.target.value})}></textarea>

      <div className="editor-actions" style={{display:'flex',gap:8}}>
        <button type="submit">Generate Preview</button>
        <button type="button" onClick={()=>{
          const payload = generate()
          if(onSave) onSave(payload)
        }}>Save Invoice</button>
      </div>
    </form>
  )
}
