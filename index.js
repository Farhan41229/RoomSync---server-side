const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.port || 3000;

// middlewares

app.use(cors());
app.use(express.json());

// Credentials
// Pass : WOhfsyUeAP7v9IIh
// User: RoomSync-Admin

const uri =
  'mongodb+srv://RoomSync-Admin:WOhfsyUeAP7v9IIh@cluster0.ud14df5.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0';

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});
async function run() {
  try {
    // Connect the client to the server	(optional starting in v4.7)
    await client.connect();

    // Creating the Collection
    const ListingsCollection = client.db('RoomSyncDB').collection('Listings');

    // Adding a Listing
    app.post('/listings', async (req, res) => {
      const newListing = req.body;
      console.log('Data in the server', newListing);
      const result = await ListingsCollection.insertOne(newListing);
      res.send(result);
    });

    // Getting all the listings
    app.get('/listings', async (req, res) => {
      const cursor = ListingsCollection.find();
      const result = await cursor.toArray();
    //   console.log(result);
      res.send(result);
    });

    // Send a ping to confirm a successful connection
    await client.db('admin').command({ ping: 1 });
    console.log(
      'Pinged your deployment. You successfully connected to MongoDB!'
    );
  } finally {
  }
}
run().catch(console.dir);

app.get('/', (req, res) => {
  res.send('RoomSync Server is running!!!');
});

app.listen(port, () => {
  console.log(`RoomSync server listening on port ${port}`);
});
