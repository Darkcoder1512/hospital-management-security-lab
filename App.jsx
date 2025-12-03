import React, { useState, useEffect } from 'react'

const API = 'http://127.0.0.1:8000'

function Login({ onLogin }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')

  const submit = async (e) => {
    e.preventDefault()
    const res = await fetch(`${API}/api/auth/token/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
    const data = await res.json()
    if (data.access) {
      onLogin(data.access)
    } else {
      alert('Login failed')
    }
  }

  return (
    <form onSubmit={submit}>
      <h2>Admin Login</h2>
      <input placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button type="submit">Login</button>
    </form>
  )
}

function Table({ title, items, fields, onCreate, onUpdate, onDelete }) {
  const [form, setForm] = useState({})
  return (
    <div>
      <h3>{title}</h3>
      <table border="1" cellPadding="6">
        <thead>
          <tr>
            {fields.map(f => <th key={f}>{f}</th>)}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map(item => (
            <tr key={item.id}>
              {fields.map(f => <td key={f}>{item[f]}</td>)}
              <td>
                <button onClick={() => onDelete(item.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div>
        <h4>Create</h4>
        {fields.map(f => (
          <input key={f} placeholder={f} value={form[f] || ''} onChange={(e) => setForm({ ...form, [f]: e.target.value })} />
        ))}
        <button onClick={() => { onCreate(form); setForm({}) }}>Create</button>
      </div>
    </div>
  )
}

export default function App() {
  const [token, setToken] = useState(null)
  const [patients, setPatients] = useState([])
  const [doctors, setDoctors] = useState([])
  const [nurses, setNurses] = useState([])

  useEffect(() => {
    const fetchAll = async () => {
      const headers = token ? { Authorization: `Bearer ${token}` } : {}
      const [p, d, n] = await Promise.all([
        fetch(`${API}/api/patients/`, { headers }),
        fetch(`${API}/api/doctors/`, { headers }),
        fetch(`${API}/api/nurses/`, { headers })
      ])
      setPatients(await p.json())
      setDoctors(await d.json())
      setNurses(await n.json())
    }
    fetchAll().catch(() => {})
  }, [token])

  const authHeaders = token ? { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` } : { 'Content-Type': 'application/json' }

  const createItem = async (type, data) => {
    await fetch(`${API}/api/${type}/`, { method: 'POST', headers: authHeaders, body: JSON.stringify(data) })
    const res = await fetch(`${API}/api/${type}/`, { headers: authHeaders })
    const items = await res.json()
    if (type === 'patients') setPatients(items)
    if (type === 'doctors') setDoctors(items)
    if (type === 'nurses') setNurses(items)
  }
  const deleteItem = async (type, id) => {
    await fetch(`${API}/api/${type}/${id}/`, { method: 'DELETE', headers: authHeaders })
    const res = await fetch(`${API}/api/${type}/`, { headers: authHeaders })
    const items = await res.json()
    if (type === 'patients') setPatients(items)
    if (type === 'doctors') setDoctors(items)
    if (type === 'nurses') setNurses(items)
  }

  if (!token) return <Login onLogin={setToken} />

  return (
    <div>
      <h1>Hospital Management (Secure Demo)</h1>
      <button onClick={() => setToken(null)}>Logout</button>
      <Table title="Patients" items={patients} fields={["first_name","last_name","dob","notes"]}
             onCreate={(d) => createItem('patients', d)} onDelete={(id) => deleteItem('patients', id)} />
      <Table title="Doctors" items={doctors} fields={["first_name","last_name","specialty"]}
             onCreate={(d) => createItem('doctors', d)} onDelete={(id) => deleteItem('doctors', id)} />
      <Table title="Nurses" items={nurses} fields={["first_name","last_name","shift"]}
             onCreate={(d) => createItem('nurses', d)} onDelete={(id) => deleteItem('nurses', id)} />
    </div>
  )
}
