import React, {useState, useEffect} from 'react'
import CompanyManager from './components/CompanyManager'
import InvoiceEditor from './components/InvoiceEditor'
import Preview from './components/Preview'
import InvoicesList from './components/InvoicesList'

export default function App(){
  const [company, setCompany] = useState(null)
  const [invoiceData, setInvoiceData] = useState(null)
  const [invoices, setInvoices] = useState([])

  useEffect(()=>{
    // load last selected company
    const last = localStorage.getItem('selectedCompany')
    if(last){
      const saved = JSON.parse(localStorage.getItem('companies')||'[]')
      const found = saved.find(c=>c.id===last)
      if(found) setCompany(found)
    }
  },[])

  useEffect(()=>{
    if(!company) { setInvoices([]); return }
    const key = `invoices_${company.id}`
    const arr = JSON.parse(localStorage.getItem(key)||'[]')
    setInvoices(arr)
  },[company])

  function saveInvoice(inv){
    if(!company) return alert('Select or login as a company first')
    const key = `invoices_${company.id}`
    const stored = JSON.parse(localStorage.getItem(key)||'[]')
    const id = `INV-${Date.now()}`
    const item = {id, created:new Date().toISOString(), ...inv}
    const next = [item, ...stored]
    localStorage.setItem(key, JSON.stringify(next))
    setInvoices(next)
    alert('Invoice saved locally')
  }

  function loadInvoice(inv){
    setInvoiceData(inv)
  }

  function deleteInvoice(id){
    if(!company) return
    const key = `invoices_${company.id}`
    const stored = JSON.parse(localStorage.getItem(key)||'[]')
    const next = stored.filter(i=>i.id!==id)
    localStorage.setItem(key, JSON.stringify(next))
    setInvoices(next)
  }

  return (
    <div className="app-root">
      <aside className="left">
        <h1>Invoice Builder</h1>
        <CompanyManager onSelect={setCompany} selected={company} />
        <InvoiceEditor company={company} onGenerate={setInvoiceData} onSave={saveInvoice} />
      </aside>
      <main className="right">
        <div style={{display:'flex',gap:12,alignItems:'flex-start'}}>
          <div style={{flex:1}}>
            <Preview invoice={invoiceData} company={company} />
          </div>
          <div style={{width:320}}>
            <InvoicesList invoices={invoices} onOpen={loadInvoice} onDelete={deleteInvoice} />
          </div>
        </div>
      </main>
    </div>
  )
}
