import React, {useState, useEffect} from 'react'
import {v4 as uuidv4} from 'uuid'

export default function CompanyManager({onSelect, selected}){
  const [companies, setCompanies] = useState([])
  const [form, setForm] = useState({name:'',address:'',phone:'',email:'',logo:''})

  useEffect(()=>{
    const saved = JSON.parse(localStorage.getItem('companies')||'[]')
    setCompanies(saved)
  },[])

  function saveCompany(e){
    e.preventDefault()
    const id = uuidv4()
    const item = {...form,id}
    const arr = [...companies,item]
    localStorage.setItem('companies', JSON.stringify(arr))
    setCompanies(arr)
    setForm({name:'',address:'',phone:'',email:'',logo:''})
  }

  function removeCompany(id){
    const arr = companies.filter(c=>c.id!==id)
    localStorage.setItem('companies', JSON.stringify(arr))
    setCompanies(arr)
    if(selected && selected.id===id){
      localStorage.removeItem('selectedCompany')
      if(onSelect) onSelect(null)
    }
  }

  function selectCompany(c){
    localStorage.setItem('selectedCompany', c.id)
    if(onSelect) onSelect(c)
  }

  function onLogo(e){
    const f = e.target.files[0]
    if(!f) return
    const reader = new FileReader()
    reader.onload = ()=>setForm({...form,logo:reader.result})
    reader.readAsDataURL(f)
  }

  return (
    <div className="company-manager">
      <h2>Companies</h2>
      <ul className="company-list">
        {companies.map(c=>(
          <li key={c.id} className={selected && selected.id===c.id? 'active':''}>
            <div className="company-row">
              <button className="select" onClick={()=>selectCompany(c)}>{c.name}</button>
              <button className="delete" onClick={()=>removeCompany(c.id)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>

      <form onSubmit={saveCompany} className="company-form">
        <h3>Add Company</h3>
        <input placeholder="Name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required />
        <input placeholder="Address" value={form.address} onChange={e=>setForm({...form,address:e.target.value})} />
        <input placeholder="Phone" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} />
        <input placeholder="Email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} />
        <input type="file" accept="image/*" onChange={onLogo} />
        {form.logo && <img src={form.logo} alt="logo" style={{height:60}}/>}
        <button type="submit">Save Company</button>
      </form>
    </div>
  )
}
