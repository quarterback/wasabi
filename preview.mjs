import http from 'node:http'
import app from './worker/index.js'
http.createServer(async(req,res)=>{let response=await app.fetch(new Request('http://localhost'+req.url));res.writeHead(response.status,Object.fromEntries(response.headers));res.end(await response.text())}).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||5173,'0.0.0.0')
