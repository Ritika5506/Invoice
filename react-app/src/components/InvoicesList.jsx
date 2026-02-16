import React from 'react'

export default function InvoicesList({invoices=[], onOpen, onDelete}){
  return (
    <div className="invoices-list">
      <h3>Previous Invoices</h3>
      {invoices.length===0 && <div style={{color:'#666'}}>No invoices yet</div>}
      <ul style={{listStyle:'none',padding:0}}>
        {invoices.map(inv=> (
          <li key={inv.id} style={{padding:8,borderBottom:'1px solid #eee',display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <div>
              <div style={{fontWeight:600}}>{inv.form.invoiceNo || inv.id}</div>
              <div style={{fontSize:12,color:'#666'}}>{new Date(inv.created).toLocaleString()}</div>
            </div>
            <div style={{display:'flex',gap:6}}>
              <button onClick={()=>onOpen(inv)}>Open</button>
              <button onClick={()=>onDelete(inv.id)} style={{background:'#fff',border:'1px solid #f00',color:'#f00'}}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
