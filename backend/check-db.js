// Quick script to check if DrugRequest collection exists and has data
const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

async function checkDatabase() {
  try {
    if (!process.env.MONGO_URL) {
      console.error("ERROR: MONGO_URL is not defined in .env file");
      process.exit(1);
    }

    console.log("Connecting to MongoDB...");
    await mongoose.connect(process.env.MONGO_URL, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });

    console.log("Connected to MongoDB!");

    // Check if DrugRequest collection exists
    const collections = await mongoose.connection.db.listCollections().toArray();
    const collectionNames = collections.map(c => c.name);
    
    console.log("\n=== Database Collections ===");
    collectionNames.forEach(name => console.log(`- ${name}`));

    // Check DrugRequest collection
    if (collectionNames.includes('drugrequests')) {
      console.log("\n✓ DrugRequest collection exists");
      
      const DrugRequest = mongoose.connection.db.collection('drugrequests');
      const count = await DrugRequest.countDocuments();
      console.log(`  Total drug requests: ${count}`);
      
      if (count > 0) {
        const samples = await DrugRequest.find({}).limit(3).toArray();
        console.log("\nSample drug requests:");
        samples.forEach((req, i) => {
          console.log(`  ${i + 1}. ID: ${req._id}`);
          console.log(`     Drug: ${req.drug}`);
          console.log(`     Requested By: ${req.requestedBy}`);
          console.log(`     Quantity: ${req.quantity}`);
          console.log(`     Status: ${req.status}`);
          console.log(`     Created: ${req.createdAt}`);
        });
      } else {
        console.log("  No drug requests found in database");
      }
    } else {
      console.log("\n✗ DrugRequest collection does not exist yet");
      console.log("  It will be created when the first request is made");
    }

    // Check other collections
    if (collectionNames.includes('drugs')) {
      const Drug = mongoose.connection.db.collection('drugs');
      const drugCount = await Drug.countDocuments();
      console.log(`\n✓ Drugs collection: ${drugCount} drugs`);
    }

    if (collectionNames.includes('users')) {
      const User = mongoose.connection.db.collection('users');
      const userCount = await User.countDocuments();
      console.log(`✓ Users collection: ${userCount} users`);
    }

    await mongoose.connection.close();
    console.log("\nDatabase check complete!");
    process.exit(0);
  } catch (error) {
    console.error("Error:", error);
    process.exit(1);
  }
}

checkDatabase();

