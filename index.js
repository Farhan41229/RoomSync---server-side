const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
require('dotenv').config();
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
const user = process.env.DB_USER;
const pass = process.env.DB_PASS;
// console.log(user, pass);

const uri = `mongodb+srv://${user}:${pass}@cluster0.ud14df5.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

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
    const UsersCollection = client.db('RoomSyncDB').collection('users');

    // Adding a USER
    app.post('/users', async (req, res) => {
      const newUser = req.body;
      console.log('Data in the server', newUser);
      const result = await UsersCollection.insertOne(newUser);
      res.send(result);
    });
    // Getting all Users
    app.get('/users', async (req, res) => {
      const cursor = UsersCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // Getting a Specific User by their email address
    app.get('/users/:email', async (req, res) => {
      const email = req.params.email; // Extract email from the URL
      console.log(email);

      const query = { email: email }; // MongoDB query to find user by email
      const result = await UsersCollection.findOne(query); // Fetch the user from the collection

      if (result) {
        res.send(result); // If user is found, send back the user data
      } else {
        res.status(404).send({ message: 'User not found' }); // If no user is found
      }
    });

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

    // Get a specific listing
    app.get('/listings/:id', async (req, res) => {
      const id = req.params.id;
      console.log(id);
      const query = { _id: new ObjectId(id) };
      const result = await ListingsCollection.findOne(query);
      res.send(result);
    });

    // Update a Listing
    app.put('/listings/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const UpdatedListing = req.body;
      const options = { upsert: true };
      const updatedDoc = {
        $set: UpdatedListing,
      };
      const result = await ListingsCollection.updateOne(
        query,
        updatedDoc,
        options
      );
      res.send(result);
    });

    // Delete a listing
    app.delete('/listings/:id', async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await ListingsCollection.deleteOne(query);
      res.send(result);
    });

    // Get top 6 most expensive listings
    app.get('/listingstop6', async (req, res) => {
      try {
        const top6Listings = await ListingsCollection.aggregate([
          {
            $addFields: {
              rentAmount: { $toDouble: '$rentAmount' }, // Convert rentAmount to number
            },
          },
          {
            $sort: { rentAmount: -1 }, // Sort by rentAmount in descending order
          },
          {
            $limit: 6, // Limit to top 6 listings
          },
        ]).toArray();

        res.send(top6Listings); // Send the top 6 listings
      } catch (error) {
        res
          .status(500)
          .send({ message: 'Error fetching top 6 listings', error });
      }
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
