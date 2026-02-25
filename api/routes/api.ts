import express from 'express';
import uploadRouter from './upload';
import submissionRouter from './submission';
import promoteRouter from './promote';
import dmpRouter from './dmp';
import { authenticate } from '../middlewares/jwt';
var app = express();

// routes to be separated into
// submit, promote, download, user, dmp?

app.use('/upload/', authenticate, uploadRouter);
app.use('/submission/', authenticate, submissionRouter);
app.use('/promote/', authenticate, promoteRouter);
// app.use('/dmp/', authenticate, dmpRouter);
// app.use('/upload/',  uploadRouter);
// app.use('/submission/',  submissionRouter);
// app.use('/promote/',  promoteRouter);
app.use('/dmp/',  dmpRouter);

export default app;
