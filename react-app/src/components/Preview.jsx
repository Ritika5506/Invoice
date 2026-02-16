import React, {useEffect, useRef, useState} from 'react'
import QRCode from 'qrcode'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'
import axios from 'axios'

export default function Preview({invoice, company}){
  const ref = useRef()
  const [qrData, setQrData] = useState('')

  useEffect(()=>{
    if(!invoice) return
    const payload = {invoiceNo:invoice.form.invoiceNo,amount:invoice.totals?invoice.totals.total:calcTotal(invoice.items)}
    QRCode.toDataURL(JSON.stringify(payload)).then(setQrData)
  },[invoice])

  function calcTotal(items){
    let sum=0
    items.forEach(it=>{
      const list = (Number(it.qty)||0)*(Number(it.price)||0)
      const afterDisc = list*(1-(Number(it.disc)||0)/100)
      const tax = afterDisc*(Number(it.tax)||0)/100
      sum += afterDisc+tax
    })
    return Math.max(0,sum)
  }

  async function exportPDF(){
    if(!ref.current) return
    const canvas = await html2canvas(ref.current,{scale:2,useCORS:true})
    const imgData = canvas.toDataURL('image/png')
    const pdf = new jsPDF('p','pt','a4')
    const imgProps = pdf.getImageProperties(imgData)
    const pdfWidth = pdf.internal.pageSize.getWidth()
    const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width
    pdf.addImage(imgData,'PNG',0,0,pdfWidth,pdfHeight)
    pdf.save(`${invoice.form.invoiceNo||'invoice'}.pdf`)
  }

  async function sendSMS(){
    if(!invoice) return alert('Generate invoice first')
    const customerNumber = prompt('Customer mobile number (with country code, e.g. +91xxxxxxxxxx)')
    if(!customerNumber) return
    const amt = invoice.totals? Number(invoice.totals.total) : calcTotal(invoice.items)
    const message = `Bill from ${company?company.name:'Company'} for amount ${Number(amt).toFixed(2)}`
    try{
      await axios.post('http://localhost:3000/send-sms',{to:customerNumber,body:message})
      alert('SMS queued/sent (server response returned)')
    }catch(err){
      alert('SMS send failed. Run the local server and set Twilio creds. See README.')
    }
  }

  if(!invoice) return <div className="preview-empty">Generate invoice to preview here</div>

  const items = invoice.items || []
  const totals = invoice.totals || {subtotal:calcTotal(items),discountAmount:0,total:calcTotal(items)}

  return (
    <div>
      <div className="preview-actions">
        <button onClick={()=>window.print()}>Print</button>
        <button onClick={exportPDF}>Export PDF</button>
        <button onClick={sendSMS}>Send SMS</button>
      </div>

      <div className="invoice-preview" ref={ref}>
        <div className="inv-box">
          <div className="inv-header">
            <div className="company">
              {company && company.logo && <img src={company.logo} alt="logo" className="logo" />}
              <div className="company-info">
                <h2>{company?company.name:'Company Name'}</h2>
                <div>{company?company.address:''}</div>
                <div>{company?company.phone:''} {company?company.email:''}</div>
              </div>
            </div>
            <div className="meta">
              <h3>BILL OF SUPPLY</h3>
              <div><strong>Invoice:</strong> {invoice.form.invoiceNo}</div>
              <div><strong>Date:</strong> {invoice.form.invoiceDate}</div>
              <div><strong>Due:</strong> {invoice.form.dueDate}</div>
              <div><strong>Project:</strong> {invoice.form.projectName}</div>
            </div>
          </div>

          <div className="bill-to">
            <div><strong>Billing To:</strong></div>
            <div>{invoice.form.billName}</div>
            <div>{invoice.form.billAddress}</div>
          </div>

          <table className="inv-table">
            <thead><tr><th>Sr</th><th>Description</th><th>HSN</th><th>Qty</th><th>Unit</th><th>Price</th><th>Disc</th><th>Tax</th><th>Amount</th></tr></thead>
            <tbody>
              {items.map((it,i)=>{
                const list=(Number(it.qty)||0)*(Number(it.price)||0)
                const afterDisc=list*(1-(Number(it.disc)||0)/100)
                const tax=afterDisc*(Number(it.tax)||0)/100
                const amount=afterDisc+tax
                return <tr key={i}><td>{i+1}</td><td>{it.desc}</td><td>{it.hsn}</td><td>{it.qty}</td><td>{it.unit}</td><td>{(Number(it.price)||0).toFixed(2)}</td><td>{(Number(it.disc)||0)}%</td><td>{(Number(it.tax)||0)}%</td><td>{amount.toFixed(2)}</td></tr>
              })}
            </tbody>
          </table>

          <div className="totals-box">
            <div className="left-note">
              <div><strong>Project Description:</strong></div>
              <div>{invoice.form.projectDesc}</div>
              <div style={{marginTop:8}}><strong>Terms:</strong></div>
              <div>{invoice.form.terms}</div>
            </div>
            <div className="right-totals">
              <table>
                <tbody>
                  <tr><td>Subtotal</td><td style={{textAlign:'right'}}>{totals.subtotal.toFixed(2)}</td></tr>
                  <tr><td>Discount</td><td style={{textAlign:'right'}}>{totals.discountAmount.toFixed(2)}</td></tr>
                  <tr><td><strong>Grand Total</strong></td><td style={{textAlign:'right'}}><strong>{totals.total.toFixed(2)}</strong></td></tr>
                </tbody>
              </table>
              <div className="amount-words">{numberToWords(Math.round(totals.total))} Only</div>
            </div>
          </div>

          <div className="inv-footer">
            <div className="bank">
              <div><strong>Bank:</strong> {invoice.form.bankName}</div>
              <div><strong>Account:</strong> {invoice.form.bankAccount}</div>
            </div>
            <div className="qr">{qrData && <img src={qrData} alt="qr"/>}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

function numberToWords(num){
  if(num===0) return 'Zero'
  const a=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve','Thirteen','Fourteen','Fifteen','Sixteen','Seventeen','Eighteen','Nineteen']
  const b=['','', 'Twenty','Thirty','Forty','Fifty','Sixty','Seventy','Eighty','Ninety']
  function inHundreds(n){
    let str=''
    if(n>99){str+=a[Math.floor(n/100)]+' Hundred '; n=n%100}
    if(n>19){str+=b[Math.floor(n/10)]+' '+a[n%10]} else {str+=a[n]}
    return str.trim()
  }
  const parts=[]
  const crore=Math.floor(num/10000000); if(crore) {parts.push(inHundreds(crore)+' Crore'); num%=10000000}
  const lakh=Math.floor(num/100000); if(lakh) {parts.push(inHundreds(lakh)+' Lakh'); num%=100000}
  const thousand=Math.floor(num/1000); if(thousand){parts.push(inHundreds(thousand)+' Thousand'); num%=1000}
  if(num) parts.push(inHundreds(num))
  return parts.join(' ').replace(/\s+/g,' ').trim()
}
