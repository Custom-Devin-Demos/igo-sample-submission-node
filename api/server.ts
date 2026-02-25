import http from 'http';
import express from 'express';
import morgan from 'morgan';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import bodyparser from 'body-parser';
import mongoose from 'mongoose';
import jwtInCookie from 'jwt-in-cookie';
import apiRouter from './routes/api';
import UploadSubmissionRoutes from './routes/uploadSubmission';
import * as apiResponse from './util/apiResponse';

(process.env as any)['NODE_TLS_REJECT_UNAUTHORIZED'] = 0;

// DB connection
var MONGODB_URL = process.env.MONGODB_URL;
mongoose
    .connect(MONGODB_URL || '', { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
        //don't show the log when it is test
        if (process.env.NODE_ENV !== 'test') {
            console.log('Connected to %s', MONGODB_URL);
            console.log('App is running ... \n');
            console.log('Press CTRL + C to stop the process. \n');
        }
    })
    .catch((err) => {
        console.error('App starting error:', err.message);
        process.exit(1);
    });

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const hostname = '127.0.0.1';

var publicDir = path.join(__dirname, 'public');

var app = express();

app.use(cookieParser());
jwtInCookie.configure({ secret: process.env.JWT_SECRET });

// middleware
app.use(bodyparser.urlencoded({ limit: '50mb', extended: true, parameterLimit: 50000 }));
app.use(bodyparser.json({limit: '50mb'}));

app.use(express.json());

const corsConfig = {
    origin: true,
    credentials: true,
};

//To allow cross-origin requests
app.use(cors(corsConfig));

if (process.env.NODE_ENV !== 'test') {
    app.use(
        morgan(function (tokens, req, res) {
            return [
                tokens.method(req, res),
                tokens.url(req, res),
                tokens.status(req, res),
                tokens.res(req, res, 'content-length'),
                '-',
                tokens['response-time'](req, res),
                'ms',
                '-',
                (res as any).user ? (res as any).user.username : 'anonymous',
            ].join(' ');
        })
    );
}

app.use('/api/', apiRouter);
app.use('/api/', UploadSubmissionRoutes);
//app.use('/api/',ApplicationRoutes);

app.get('/', function (req, res) {
    res.sendFile(path.join(publicDir, 'index.html'));
});

app.get('/favicon.ico', function (req, res) {
    res.sendFile(path.join(publicDir, 'favicon.ico'));
});

app.use('*', function (req, res) {
    res.sendFile(path.join(publicDir, 'index.html'));
    // return apiResponse.notFoundResponse(res, 'Page not found');
});

const server = http.createServer(app);
server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});

export default server;
