const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.port || 3000;

app.get('/', (req, res) => {
  res.send('RoomSync Server is running!!!');
});

app.listen(port, () => {
  console.log(`RoomSync server listening on port ${port}`);
});

