/*
  Simple Express server to forward SMS requests to Twilio.
  Usage:
    1) Run `npm install express twilio body-parser` in the project root or globally.
    2) Set environment variables: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_FROM
    3) Start: `node server/sendSmsServer.js`
    4) POST to http://localhost:3000/send-sms with JSON { to: "+91...", body: "Message text" }
*/

const express = require('express')
const bodyParser = require('body-parser')
const app = express()
const port = process.env.PORT || 3000

app.use(bodyParser.json())

app.post('/send-sms', async (req,res)=>{
  const {to, body} = req.body
  if(!to || !body) return res.status(400).json({error:'to and body required'})
  const sid = process.env.TWILIO_ACCOUNT_SID
  const token = process.env.TWILIO_AUTH_TOKEN
  const from = process.env.TWILIO_FROM
  if(!sid || !token || !from) return res.status(500).json({error:'Twilio creds not set in environment'})
  try{
    const client = require('twilio')(sid, token)
    const msg = await client.messages.create({to,from,body})
    res.json({sid:msg.sid, status:msg.status})
  }catch(err){
    console.error(err)
    res.status(500).json({error:err.message})
  }
})

app.listen(port, ()=>console.log('SMS server listening on',port))
