const express = require('express');
const config = require('./config');
const errorHandler = require('./middlewares/errorHandler');
const app = express();
const cors = require('cors');
const routes = require('./routes/');
const mongoose = require('mongoose');
const path = require('path');
const http = require('http');
const logger = require('./logger');
const server = http.createServer(app);
const socketService = require('./socket/sockets');
const DB_URL = config.DB_URL;
const APP_PORT = config.APP_PORT;
global.__basedir = __dirname;
console.log('DB_URL');
console.log(DB_URL);
console.log('APP_PORT');
console.log(APP_PORT);
// Database connection
mongoose.connect(DB_URL, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useFindAndModify: false,
    useCreateIndex: true,
    poolSize: 100,
});
const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
    console.log('DB connected...');
    logger.info('mongodb is connected....');
});

global.appRoot = path.resolve(__dirname);
app.use(express.urlencoded({limit: '100mb', extended: false}));
app.use(cors());
app.use(express.json({limit: '100mb'}));
app.use('/api', routes);

app.use(express.static('resources/video_image'))

app.use('/uploads', express.static('resources/video_image'));

app.use(errorHandler);

// Socket 
var io = require('socket.io')(server,{
  cors: {
    origin: "*",
  },
});
global.io = io;
app.set(io);
io.on('connection', function() {
  socketService.newConnection();
  socketService.newAllConnection();
  newConnection();
});

function newConnection(){
  io.emit('Welcome', "Hello gigie ");
}

server.listen(APP_PORT, () => console.log('app listing on:',APP_PORT));

