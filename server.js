const express = require("express")
const fs = require("fs")
const dgram = require("dgram")
const app = express()
const PORT = 3000

app.use(express.json())
app.use(express.static("."))

function sendWOL(mac) {
  const macBytes = mac.split(/[:-]/).map(x => parseInt(x, 16))
  const packet = Buffer.alloc(102)
  for (let i = 0; i < 6; i++) packet[i] = 0xFF
  for (let i = 6; i < 102; i += 6) macBytes.forEach((b, j) => packet[i + j] = b)
  const socket = dgram.createSocket("udp4")
  socket.bind(() => {
    socket.setBroadcast(true)
    socket.send(packet, 0, packet.length, 9, "255.255.255.255", () => socket.close())
  })
}

function sendUDP(message) {
  const msg = Buffer.from(message, "ascii")
  const socket = dgram.createSocket("udp4")
  socket.bind(() => {
    socket.setBroadcast(true)
    socket.send(msg, 0, msg.length, 41234, "255.255.255.255", () => {
      console.log("UDP enviado: " + message)
      socket.close()
    })
  })
}

function loadMacs() {
  const linhas = fs.readFileSync("macs.txt", "utf-8").split("\n")
  return linhas
    .filter(l => l.includes("#"))
    .map(l => {
      const [mac, id] = l.split("#")
      return { id: id.trim(), mac: mac.trim() }
    })
}

app.get("/pcs", (req, res) => {
  res.json(loadMacs())
})

app.post("/ligar", (req, res) => {
  const selecionados = req.body.ids
  const pcs = loadMacs()
  pcs.forEach(pc => {
    if (!selecionados || selecionados.includes(pc.id)) sendWOL(pc.mac)
  })
  res.send("OK")
})

// Desligar individual: manda o numero do PC ex: "01"
// Desligar todos: manda "all"
app.post("/desligar", (req, res) => {
  sendUDP("DESLIGAR_PC")
  res.send("OK")
})

app.listen(PORT, () => {
  console.log("Painel rodando em http://localhost:" + PORT)
})